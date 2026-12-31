import {HOUSE_BARGE_ID,HOUSE_BARGE_CX,HOUSE_BARGE_CZ,HOUSE_DECK_Y,HOUSE_FLOOR_Y,HOUSE_TUG_Y,houseBargePose} from '../houseBarge.js'
// Region C (middle lake, x -11000 to 8000): north shore railway and section gangs,
// south shore colonization roads and lonely bays, Sandy Island and open-lake islands.
// Step 2: three villages (Cinder Switch, Harrow Cove, Pinebar Point).

export default [
 {id:'cinder-switch',size:'village',kind:'Railway siding',on:'road',
  name:'Cinder Switch',x:-3150,z:-13870,yaw:2.63,r:48,
  text:'A ruler-flat siding of black cinders off the north road, smelling of hot iron, boiled cabbage and fresh-hewed cedar ties.',
  buildings:[
   {id:'station',type:'station',x:0,z:-17,a:0,name:'Cinder Switch Station',paint:0x7c382e,seed:11,open:true},
   {id:'depot',type:'depot',x:12,z:8,a:-1.57,name:'Freight & Ties',paint:0x5b4a3a,seed:12},
   {id:'bunkhouse',type:'bunkhouse',x:-13,z:-15,a:1.57,name:'Section Bunkhouse',paint:0x634d39,seed:13,open:true},
   {id:'cookhouse',type:'cookhouse',x:-12,z:-3,a:1.57,name:'Mrs. Doyle’s Mess',paint:0x785f46,seed:14,open:true},
   {id:'store',type:'store',x:-12,z:8,a:1.57,name:'Tremblay & Sons',paint:0x6d523c,seed:15,open:true},
   {id:'smithy',type:'smithy',x:12,z:-3,a:-1.57,name:'Rail & Tire Forge',paint:0x4b423c,seed:16,open:true},
   {id:'foreman',type:'cabin',x:12,z:-13,a:-1.57,name:'Foreman’s House',paint:0x6b4736,seed:17},
   {id:'clerkhouse',type:'cabin',x:13,z:-24,a:-.4,name:'Telegraph Cottage',paint:0x5d6658,seed:18},
   {id:'scalerhouse',type:'cabin',x:-21,z:-24,a:.4,name:'Scaler’s Shack',paint:0x5a4c3f,seed:19},
   {id:'privy',type:'privy',x:-23,z:-12,a:1.57,seed:20}
  ],
  props:[
   {id:'boiler',type:'stones',custom:'cinder-boiler',x:-6.2,z:16.5,a:.35},
   {id:'semaphore',type:'flag',custom:'cinder-semaphore',x:4.8,z:15.5,a:0},
   {id:'entrance',type:'sign',x:-4.6,z:20.8,a:.12,text:'CINDER SWITCH\nPOP. 12 & ONE INSPECTOR'},
   {id:'yard-fire',type:'fire',x:3.8,z:10.5,a:0},{type:'kettle',x:4.6,z:11.1,a:0},
   {id:'yard-bench',type:'bench',x:-4.2,z:-1.5,a:1.57},
   {type:'lantern',x:-3.2,z:17.8,a:0},{type:'lantern',x:3.2,z:17.8,a:0},{type:'lantern',x:-3.5,z:8,a:0},{type:'lantern',x:3.5,z:8,a:0},{type:'lantern',x:-3.5,z:-3,a:0},{type:'lantern',x:3.5,z:-3,a:0},{type:'lantern',x:-3.8,z:-11.5,a:0},{type:'lantern',x:3.8,z:-11.5,a:0},
   {id:'siding-crates',type:'crates',x:-4.2,z:12,a:.2},{id:'east-crates',type:'crates',x:6.2,z:1.5,a:.15},
   {id:'west-barrels',type:'barrels',x:-4.5,z:6.5,a:.2},{type:'barrels',x:5.2,z:-6.5,a:.3},{type:'barrels',x:-5.2,z:-7.5,a:.1},
   {id:'east-wood',type:'woodpile',x:6.0,z:12.5,a:.15},{id:'north-wood',type:'woodpile',x:-7.5,z:19.5,a:.2},{type:'woodpile',x:7.2,z:-9.5,a:1.57},
   {id:'sawhorse',type:'sawhorse',x:4.8,z:-1.5,a:.25},{id:'well',type:'well',x:-3.8,z:3.5,a:0},
   {type:'garden',x:-9.5,z:18.5,a:.2},{id:'siding-cart',type:'cart',x:5.2,z:4.5,a:-.45},
   {type:'trough',x:6.2,z:20,a:0},{type:'hitch',x:6.2,z:18.5,a:0},
   {type:'washing',x:-16,z:-21,a:.2}
  ],
  paths:[[0,-13,0,24,2.4],[-6,16,6,16,1.6],[-12,8,12,8,1.8],[-12,-3,12,-3,1.8],[-12,-13,12,-13,1.6]],
  beasts:[{kind:'dog',x:-2.5,z:14,n:1},{kind:'hen',x:-17,z:-3,n:5},{kind:'horse',x:8.5,z:18.5,n:2},{kind:'goat',x:-9.5,z:16,n:2}],
  finds:[
   {id:'oilcan',x:8,z:-3,y:.8,label:'Open the greaser’s box',text:'A tin of heavy axle oil and three tarnished coins left for the relief crew that never stopped.',give:{oil:1,gold:3}},
   {id:'timetable',x:4.8,z:14.2,y:.9,label:'Read the chalked train times',text:'Every entry beside "4:15 Eastbound" has been rubbed out and replaced with "Eventually". Two silver coins sit in the chalk ledge.',give:{gold:2}}
  ],
  people:[
   {id:'hugh',name:'Hugh Callaghan',sex:'m',age:56,trade:'stationmaster',looks:'bald crown, green eyeshade, ink-spotted sleeve guards',temper:'dry',
    day:[[6,'boiler','tends cabbages'],[12,'boiler','waters cabbages'],[19,'semaphore','tends lamp'],[22,'clerkhouse']],home:'clerkhouse',
    lines:{
     hello:['If you’re here for the 4:15, sit down. It’s been Tuesday’s 4:15 since Thursday.','Don’t lean on the boiler, the goats think you’ve brought turnips.','Mind the inspector in the corner. He’s been waiting for a train since the frost went out.'],
     again:['Still no smoke from the west cut. Good day for my cabbages, poor day for timetables.','If Mireille gives you a parcel, don’t shake it. She hates when people shake the ink.'],
     evening:['Lamp’s up on the semaphore. Now let’s see if some bright spark drops the arm again before midnight.'],
     rain:['Best weather for cabbages. Boiler iron holds the heat half the night.'],
     winter:['Rails sing before you see the headlight. In January you can hear a freight two miles past Cache Bay.'],
     known:['Your boots are cleaner than last time. Must have walked the ties instead of the ditch.'],
     trouble:['Someone dropped my west signal three nights straight. Nearly pitched Enrico’s handcar into the alders.','Phipps says it’s a regulation breach. I say it’s a local with a wrench and a grudge.'],
     about:['That boiler rolled off a flatcar in ’94. Took two teams to shift it ten feet, so I filled it with manure and planted Brunswick cabbages.','The company sent three letters asking for it back. I sent them a head of slaw.']}},
   {id:'mireille',name:'Mireille Beauchamp',sex:'f',age:24,trade:'telegraphist',looks:'dark bob pinned with a brass pencil, ink on her left thumb',temper:'brisk',
    day:[[7,'station','keys'],[13,'cookhouse','eats'],[14,'station','keys'],[21,'clerkhouse']],home:'clerkhouse',
    lines:{
     hello:['Shh, lower your voice, câlisse! Salt is tapping three lines behind and he’s already cross as a wet hornet!','Sending a wire? Ten words flat, and me, I don’t spell anybody’s middle name twice, pas question!','Heading east toward Rookhaven? Stop at my window before you go, s’il vous plaît!'],
     again:['Wire’s been dead quiet ten minutes, ostie. Usually means a moose leaned on a pole near Sturgeon River!','Hugh’s cabbages are doing better than the eastbound freight this week, c’est pas dur.'],
     evening:['Last press sheet just tapped through. Rain in Ottawa, two cows standing on the track at Mattawa.'],
     rain:['Wet glass insulators make my key buzz like a wasp in a jar, viarge. Leaves my thumb numb!'],
     winter:['My ink freezes solid right on the nib when it makes cold if Tommy forgets the stove before seven!'],
     known:['Good, you walk fast. Half the folk on this road stroll like they’re pricing timber.'],
     trouble:['A caboose clerk tossed a Rookhaven payroll pouch onto our platform by mistake, tabarnac! No train stops till Friday!','Phipps refuses to sign a handcar pass because the wax seal sits on the wrong corner, ostie de têtu!'],
     about:['My father kept a telegraph key at Callander. Taught me Morse before I could tie my own boots.','Men always dictate slower to a woman, as if the wire ran uphill.']}},
   {id:'enrico',name:'Enrico Bellini',sex:'m',age:41,trade:'section foreman',looks:'thick black moustache, grey wool vest, brass watch on a leather thong',temper:'steady',
    day:[[6,'semaphore','hammers rail'],[12,'yard-fire','warms stew'],[14,'siding-cart','packs spikes'],[19,'yard-fire','tends fire'],[21,'foreman']],home:'foreman',
    lines:{
     hello:['Step clear of the frog, friend. My boys just packed that ballast by hand.','You got strong shoulders? Half my section is down at the washout west of Cache Bay.','Keep your boots off the switch rods. Grease takes a week to wash out of wool.'],
     again:['Cousin Marco at Section Fourteen swears the east grade’s solid. He says that every spring till a culvert goes.','Still short two good steel billets for the east stringer.'],
     evening:['Fourteen miles of rail walked, six loose spikes driven, one porcupine escorted off the bridge. Honest day.'],
     rain:['Water finds every soft tie I missed in May. I’ll be out with a shovel at dawn.'],
     winter:['Frost heaves the outer rail an inch and a half. We shim it with birch wedges and pray for thaw.'],
     known:['You’re back. Did you see my cousin Marco? Tell him his mother’s boots are still in my porch.'],
     trouble:['The east culvert stringer’s splitting under every flatcar. I’ve got men, I’m short seasoned timber and bar.','Flatcar crews throw ties off moving cars like they’re feeding hogs. Breaks half the ditches.'],
     about:['Came up from Montreal in ’87 with a pick and one wool coat. The coat’s gone, the pick’s on its fourth handle.','Six men can lift a thirty-foot rail if nobody sneezes.']}},
   {id:'bridie',name:'Bridie Doyle',sex:'f',age:48,craft:'cookhouse matron',looks:'red forearms, flour in her eyebrows, tin ladle tucked in her apron string',temper:'blunt',
    day:[[5,'cookhouse','bakes'],[11,'cookhouse','serves'],[16,'well','draws water'],[17,'cookhouse','serves'],[22,'cookhouse']],home:'cookhouse',
    trade:{sells:{peasoup:3,bannock:2,stew:3},buys:{meat:4,fish:3,berries:2}},
    lines:{
     hello:['Wipe your boots on the scraper. I’ve scrubbed this floor twice since six and cinders aren’t spice.','Pea soup’s hot, bannock’s fresh, and if you ask for salt pork twice in one day you can eat it outside.','Sit on the bench, not the table. That’s for bread, not trousers.'],
     again:['Back for another bowl? At least you finish yours. Tommy leaves half his crusts for the hens.','Bring me fresh lake fish or blueberries and I’ll pay better than Alcide.'],
     evening:['Thirty-two bowls washed, twelve loaves set to rise, and one hound chased out of the larder.'],
     rain:['Rain brings every wet navvy to my stove like cats to a dairy step.'],
     winter:['If the well rope freezes one more time I’m melting snow in Hugh’s cabbage boiler.'],
     known:['I kept a warm corner of bannock back for you. Don’t tell Paolo or he’ll sulk.'],
     trouble:['Tommy spills half the bucket between the well and the door. One of these days I’m chaining him to the pump.','Enrico’s boys eat like they’re paving the whole province with their teeth.'],
     about:['I cooked for forty lumberjacks on the Mattawa before I came here. Railway men are cleaner, mostly because they’re scared of my ladle.','A cookhouse runs on dry wood and fear. I’m never short of either.']}},
   {id:'onni',name:'Onni Korhonen',sex:'m',age:34,trade:'tie-hewer',looks:'wide shoulders, pale eyes, pine pitch glazed over both knuckles',temper:'quiet',
    day:[[6,'sawhorse','saws ties'],[12,'east-wood','splits cedar'],[14,'sawhorse','splits cedar'],[20,'bunkhouse']],home:'bunkhouse',
    lines:{
     hello:['Stand on the far side of the log. Chips fly straight off a sharp broadaxe.','Good cedar smells clean when the bark peels. Spruce just complains.','No hurry. A tie cut crooked rocks the whole train.'],
     again:['Twenty-four ties before noon. My cousins at Ties and Tallow claim thirty, then hide the thin ones underneath.','My stone needs oil before the frost sets in.'],
     evening:['Axe is wiped, handle’s oiled. Quietest hour in the yard.'],
     rain:['Wet bark slips right off the sapwood. Best day for peeling, worst for boots.'],
     winter:['Cedar splits like glass at twenty below. You tap it once and it listens.'],
     known:['You step light. Better than the inspector, who walks like he’s counting pebbles.'],
     trouble:['The buyer’s linen tape shrunk three inches in the wash. Every tie ran short till I checked it by thumb.','Somebody keeps whistling behind my elbow while I’m scoring a face. One slip and I’m short a toe.'],
     about:['Eight feet long, seven inches thick, flat on two faces. Do that four hundred times and you earn a winter’s flour.','My brother stayed in Sudbury. Too much smoke, not enough lake.']}},
   {id:'alcide',name:'Alcide Tremblay',sex:'m',age:53,craft:'storekeeper',looks:'wire spectacles perched low, grey cardigan missing its middle button, pencil behind each ear',temper:'shrewd',
    day:[[7,'store','opens'],[12,'store','keeps'],[18,'store','tallies'],[21,'store']],home:'store',
    trade:{sells:{food:2,cloth:4,oil:3,tools:6,peg:1,sugar:3},buys:{furs:6,maple:5,wood:2,grain:3}},
    lines:{
     hello:['Cash on the counter, credit in the ledger, and no tobacco on tick till Friday’s pay car.','Looking for oil, pins or dry cloth? Everything on the high shelf stayed dry through the spring blow.','Don’t mind the pencil behind my ear. The left one’s for buying, the right one’s for selling.'],
     again:['Freight rates went up six cents a barrel last Monday. Six cents! Ben voyons donc!','Got maple or furs from the bush? I beat Brinecourt prices by a copper on clean stock.'],
     evening:['Shutters go up at nine. After that you’re buying by lantern and paying for the wick.'],
     rain:['Sells more oilcloth than sun ever did. I keep a fresh bolt right by the door.'],
     winter:['Everybody wants wool socks in January after swearing in October they’d knit their own.'],
     known:['Ah, a customer who counts their change once instead of three times. Step right in.'],
     trouble:['Half the washout gang owes me for lard and tea, and the paymaster’s box is sitting two counties east.','The station goats ate four labels off my tin cans. Tonight somebody’s getting peaches or beans by lottery.'],
     about:['My sons run the counter in Sturgeon Falls. I took the siding because a man can hear himself add out here.','Two pencils, one ledger, zero guesses. That’s how you stay open ten winters.']}},
   {id:'gideon',name:'Gideon McCrae',sex:'m',age:64,trade:'retired brakeman',looks:'missing his left ring finger, wool cap pulled crooked, dented Ingersoll watch on a chain',temper:'mischievous',
    day:[[7,'yard-bench','whittles'],[11,'west-barrels','tends barrels'],[15,'yard-bench','whittles'],[18,'west-barrels','tends fire'],[21,'bunkhouse']],home:'bunkhouse',
    lines:{
     hello:['See this watch? Lost three seconds in ’91, gained four in a Mattawa drift. Still beats the 4:15.','You look like you’ve got wind in your lungs. Fancy a five-dollar foot-and-road wager?','Don’t stare at the finger. A coupling pin in ’84 took it and gave me a pension instead. Fair swap.'],
     again:['Still think you’ve got quick boots? My tin kettle’s half full and waiting for a taker.','Young brakemen ride in cushioned cabooses now. In my day you danced on icy boxcars in the dark.'],
     evening:['Used to swing a red lantern from the rear deck at this hour. Now I swing a mug. Easier on the elbows.'],
     rain:['Wet rails make a freight slide half a mile past the water tank. Fun to watch when you’re retired.'],
     winter:['My knuckles know a cold snap two days before the barometer does.'],
     known:['There’s the runner! Still got both soles on your boots?'],
     trouble:['Nobody here takes my Pike Rapids kettle bet now. Paolo tried twice and landed in a ditch both times.','Walter Phipps says wagering on company property is irregular. Which makes it twice as sweet.'],
     about:['Thirty-two years on the Grand Trunk and the CPR. Saw four moose try to race a cowcatcher. None of them learned a thing.','A good brakeman only needs three things: wool mitts, short prayers and long legs.']}},
   {id:'fergus',name:'Fergus Baird',sex:'m',age:44,craft:'blacksmith',looks:'leather apron scorched at the hem, soot in his beard, squinting with his left eye',temper:'gruff',
    day:[[6,'smithy','fires'],[12,'cookhouse','eats'],[13,'smithy','hammers'],[20,'smithy']],home:'smithy',
    trade:{sells:{bar:5,wedge:4,tools:6,ammo:2},buys:{ore:4,wood:2}},
    lines:{
     hello:['Leave the door shut if there’s a draft. Keeps my coal even.','If you borrowed my flat tongs yesterday, put them back on the nail and I won’t ask your name.','Iron ore or hardwood? Drop it by the bin, I’ll weigh it when this shoe cools.'],
     again:['That goat’s been chewing my bellows strap again. Next time I’m forging her a brass muzzle.','Need a splitting wedge or steel bar? Mine don’t chip on frozen maple.'],
     evening:['Fire’s banked under three shovels of slack. Only time the anvil shuts up.'],
     rain:['Steam off the roof smells like wet soot and old pennies. Better than blackflies.'],
     winter:['Cold iron snaps if you hit it hasty. Warm it slow, same as a stubborn foreman.'],
     known:['You didn’t touch my tongs. That puts you ahead of half the siding.'],
     trouble:['Coal from the last barge pops like green cedar. Burned two holes in my good sleeve before dinner.','Enrico wants steel stringer plates by Friday and the ore cart’s still stuck south of the river.'],
     about:['My sister-in-law Agnes runs the forge across the lake at Harrow Cove. Better with a ploughshare than half the men I apprenticed with.','A good weld doesn’t brag. It just holds when the sled hits rock.']}},
   {id:'walter',name:'Walter Phipps',sex:'m',age:59,trade:'railway inspector',looks:'neat bowler hat greyed with cinder dust, brass-ferruled umbrella, ledger clasped to his ribs',temper:'fussy',
    day:[[8,'north-wood','writes ledger'],[12,'semaphore','writes ledger'],[15,'north-wood','reads ledger'],[19,'yard-bench','writes ledger'],[20,'bunkhouse']],home:'bunkhouse',
    lines:{
     hello:['Good morning. Kindly step off the gravel curb, I have just measured its slope to the quarter inch.','I am catching the next eastbound passenger. Unless, of course, I note another variance in the switch bolts.','Are you aware there are cabbages growing inside Company Boiler No. 412? I have opened a file.'],
     again:['Three weeks I have been delayed here by irregularities. Purely in the line of duty, you understand.','Mrs. Doyle’s pea soup is entirely non-standard, though I admit I took a second bowl to verify the seasoning.'],
     evening:['The lantern wick on the semaphore is trimmed a sixteenth too high. I shall note it in ink.'],
     rain:['I have an umbrella. The station platform has three puddles exceeding regulation depth.'],
     winter:['No sensible railway operates in snow deeper than a clerk’s gaiters.'],
     known:['Ah. You again. Kindly confirm whether you saw any unmarked parcels on the east grade.'],
     trouble:['The signal dropped twice after dark without orders. I refuse to board a train while switches are whimsical.','Callaghan laughs at my ledger. He won’t laugh when Winnipeg reads section four.'],
     about:['Twenty-seven years auditing branch lines from Kingston to North Bay. Every siding thinks it is an exception.','In truth, the bunkhouse mattress here is firmer than the hotel in Corvenne. Do not quote me.']}},
   {id:'paolo',name:'Paolo Marchetti',sex:'m',age:27,trade:'track-walker',looks:'dusty corduroy trousers, tin lantern on his hip, red kerchief knotted loose',temper:'cheerful',
    day:[[6,'siding-crates','packs ties'],[12,'siding-cart','sorts spikes'],[14,'east-crates','packs crates'],[18,'east-wood','packs wood'],[22,'bunkhouse']],home:'bunkhouse',
    lines:{
     hello:['Six miles out, six miles back, tap every third spike. Keeps the knees honest!','If you pass the washout crew west of Cache Bay, tell Luigi I still have his accordion.','Good boots are worth two horses on gravel ballast. Mine are down to the stitching.'],
     again:['Found a red fox asleep between the rails by Milepost Zero. Didn’t even move till I clapped my hammer.','Bridie’s bannock stays warm in a coat pocket for three miles.'],
     evening:['Feet in a tub of cold water, tin mug of tea. Better than a duke’s parlour.'],
     rain:['Rain washes the ballast clean and shows every sinkhole before a wheel hits it.'],
     winter:['You learn which rail joints crack in frost by the pitch of the ring. Mine are mostly B flat.'],
     known:['Hey, walker! Still beating Gideon’s watch?'],
     trouble:['Someone’s been prowling the west switch at night. Found fresh boot wax on the ladder rungs this morning.','Gideon talked me into his Pike Rapids race twice. Both times I tripped over a culvert root and bought the tea.'],
     about:['My brothers went to the mines in Copper Cliff. I’d rather walk in the open air where you can see the lake through the birch.','Enrico’s strict, sure, but he never puts a man on a bad ladder.']}},
   {id:'tommy',name:'Tommy O’Shea',sex:'m',age:16,trade:'water-boy',looks:'freckles across his nose, oversized wool coat, two tin buckets knocking his shins',temper:'restless',
    day:[[6,'well','draws water'],[12,'well','washes buckets'],[14,'yard-fire','tends fire'],[18,'well','draws water'],[21,'bunkhouse']],home:'bunkhouse',
    lines:{
     hello:['Mind your toes, both pails are full and the left handle’s loose.','You ever fire a locomotive? Gideon says I’ve got the reach for a coal shovel already.','Don’t tell Mrs. Doyle I stopped to watch the forge. She counts how many minutes a bucket takes.'],
     again:['I saw a freight engineer wave right at me last Tuesday. Hugh says he was swatting a deerfly.','When I’m eighteen I’m riding the caboose all the way to Winnipeg.'],
     evening:['Last two buckets for the washing tub, then Gideon’s showing me how to tie a brake-chain knot.'],
     rain:['You’d think rain would mean less hauling water. Somehow Bridie wants more.'],
     winter:['Buckets freeze a ring right round the rim before I get from the well to the kitchen door.'],
     known:['Hey! Bring me a whistle if you’re ever down at Red Kilns!'],
     trouble:['The goats tipped my clean pail while I checked the semaphore. Mrs. Doyle made me scrub the porch twice.','Mr. Phipps told me I carry water at an unapproved gait.'],
     about:['My dad laid ties east of North Bay before we moved up here. Said every siding smells like wet pine and hot lard.','One day I’ll blow the crossing whistle loud enough to wake Bridie’s hens.']}},
   {id:'louise',name:'Louise Gagnon',sex:'f',age:38,trade:'timber scaler',looks:'braided chestnut hair under a felt hat, brass scale-rule tucked under her arm',temper:'sharp',
    day:[[7,'depot','writes ledger'],[12,'siding-crates','reads ledger'],[15,'depot','writes ledger'],[21,'scalerhouse']],home:'scalerhouse',
    lines:{
     hello:['Step off that crib, I’m measuring butt-ends and your boot’s hiding two inches of sap-rot.','Good white pine tells the truth on the end-grain. Hemlock lies till you saw it, la maudite.','Heading south toward Pike Rapids Mill? Tell their tallyman I haven’t signed Tuesday’s sheet yet.'],
     again:['Counted forty-two clear logs and six hollow ones tucked neatly in the bottom row. Same trick every month.','Alcide thinks I’m too hard on the jobbers. Alcide doesn’t pay for rotten boards.'],
     evening:['Ink’s dry on the scale book. One square meal and I’m asleep before the wind drops.'],
     rain:['Wet chalk smears off the butt-ends. I switch to red lumber crayon and swear under my breath.'],
     winter:['Snow makes skidding easy and hiding short logs easier. Keeps me sharp.'],
     known:['Good eye, you noticed the hollow cedar on the end stack. Want a job measuring ties?'],
     trouble:['Someone at Pike Rapids keeps slipping eight-footers into ten-foot cribs. I’m going down Monday with my chain.','Onni’s the only hewer on this shore whose count matches mine to the stick.'],
     about:['Learned scaling from my uncle on the Ottawa when I was seventeen. Men stop arguing once they see my brass rule doesn’t bend.','You can read a whole forest’s winters in one clean pine stump.']}}
  ],
  jobs:[
   {id:'cinder-switch.signal-thief',giver:'hugh',title:'The Dropped Semaphore',kind:'mystery',
    offer:'Three nights running, somebody’s climbed my semaphore and dropped the arm to red. Stopped Enrico’s handcar dead. Check the foot of the mast by the entrance first, then ask the Cache Washout Gang three miles west along the north road.',
    ask:'Look into the night semaphore',
    steps:[
     {do:'find',at:'cinder-switch',x:4.8,z:15.5,label:'Inspect the semaphore rungs',text:'Fresh beeswax from a new boot sole clings to the third iron rung, beside a smear of blue rail-grease.',log:'Fresh boot wax and blue rail-grease on the semaphore ladder.'},
     {do:'ask',who:'cache-navvies.luigi',text:'Luigi grins around a wooden spoon. "Blue grease? Only Section Fourteen uses that cold-weather tallow. Saw young Matteo sneaking west past Milepost Zero with a brass wrench Tuesday night."',log:'Luigi says Section Fourteen uses blue rail-grease and saw Matteo by Milepost Zero.'},
     {do:'find',at:'milepost-zero',x:0,z:0,label:'Check behind Milepost Zero',text:'Tucked in the tall grass behind the post is a brass box-wrench stamped S-14 and a folded note: "Stop the night handcar or they’ll move Marco’s crew to Sudbury."',log:'Found a Section 14 wrench and a note trying to delay a crew transfer.'},
     {do:'ask',who:'section-fourteen.matteo',text:'Matteo goes white when he sees the wrench. "My brother Marco’s wife just had a baby in Sturgeon Falls! If the inspector clears the grade, they send us west all winter. Don’t tell Phipps, please."',log:'Matteo dropped the signal to stall the inspector so his brother could stay near home.'},
     {do:'choose',text:'You hold the Section 14 wrench. Inspector Phipps and Stationmaster Callaghan are both waiting at Cinder Switch.',options:[
      {say:'Turn the wrench over to Callaghan and Phipps',then:[{do:'ask',who:'cinder-switch.hugh',text:'Hugh weighs the wrench and sighs. "Regulation’s regulation, though I’ll put in a quiet word so Marco keeps his home section. Take your fee."',log:'Reported Matteo to Callaghan; he promised to speak for Marco.'}],end:'reported'},
      {say:'Return the wrench to Matteo if he fixes the switch lock himself',then:[{do:'ask',who:'cinder-switch.hugh',text:'Hugh blinks at the freshly oiled lock. "Stopped dropping on its own, eh? Well, Phipps is satisfied and my cabbages are safe. Here, take a bottle and some tools for your trouble."',log:'Kept Matteo’s secret; he fixed the switch lock and stopped tampering.'}],end:'covered'}
     ]}
    ],
    reward:{gold:16,sprucebeer:2,tools:1},after:'Signal arm’s stayed upright all week. Even Phipps ran out of things to write down.',changes:{prop:'semaphore-locked'}},
   {id:'cinder-switch.boiler-bet',giver:'gideon',title:'Before the Kettle Boils Dry',kind:'race',
    offer:'My old tin kettle holds four minutes of water over Bridie’s coals. Bet you can’t reach Pike Rapids Mill, a mile and a half south on the Sturgeon, and make it back here before the steam quits!',
    ask:'Take Gideon’s kettle wager',
    steps:[
     {do:'reach',x:-3400,z:-11520,r:24,within:240,log:'Reached Pike Rapids Mill! Turn round and beat Gideon’s kettle back to Cinder Switch.'},
     {do:'reach',x:-3150,z:-13870,r:28,within:240,log:'Made it back to Cinder Switch before the steam ran out!'}
    ],
    reward:{gold:14,oatcakes:2},after:'Well I’ll be hanged. Still half a cup of water left in the spout. Keep the silver, you earned it.'},
   {id:'cinder-switch.iron-spikes',giver:'enrico',title:'Brace the East Culvert',kind:'build',
    offer:'The culvert stringer east of my yard is splitting under every flatcar. Bring four good timber and two steel billets and pin it down before the frost heaves the whole line.',
    ask:'Mend the east culvert',
    steps:[
     {do:'mend',good:{wood:4,bar:2},at:'cinder-switch',x:16,z:16,label:'Brace the east culvert stringer',text:'You wedge the fresh timber under the stringer and drive the steel fishplates tight. The rails sit dead level.',log:'Braced the east culvert stringer with timber and steel billets.'},
     {do:'ask',who:'cinder-switch.enrico',text:'Enrico tests the rail with the heel of his boot and nods once. "Solid as granite. My crew owes you a dry autumn."',log:'Enrico inspected the culvert repair.'}
    ],
    reward:{gold:15,wedge:1,peasoup:2},after:'Not a creak out of that culvert since you pinned it.',changes:{prop:'culvert-mended'}},
   {id:'cinder-switch.eastbound-ledger',giver:'mireille',title:'The Misrouted Payroll Pouch',kind:'delivery',
    offer:'A sleepy caboose clerk tossed Rookhaven’s sealed payroll pouch onto my gravel by mistake. Carry it eleven miles east along the north road past Section Fourteen to Reeve Dugald MacLeod at Claybank so the eastbound stage takes it on, then bring me back his tally receipt.',
    ask:'Carry the payroll pouch east to Claybank',
    steps:[
     {do:'carry',parcel:'the sealed Rookhaven payroll pouch',to:'claybank.hamish',text:'Dugald checks the wax seal and slips it into his iron post box. "Glad someone with good boots caught this before Friday. Take my signed tally slip back to Mireille."',log:'Handed the sealed payroll pouch to Reeve Dugald MacLeod at Claybank on the north road.'},
     {do:'ask',who:'cinder-switch.mireille',text:'Mireille breaks the receipt seal and laughs. "Rookhaven’s clerk just tapped THANK YOU three times in a row. Never seen him waste a word before."',log:'Returned Dugald’s receipt to Mireille.'}
    ],
    reward:{gold:20,ink:2,tonic:1},after:'Every pay packet accounted for, and Phipps didn’t even get to open a file.'}
  ]
 },

 {id:'harrow-cove',size:'village',kind:'Colonization village',on:'shore',
  name:'Harrow Cove',x:-5024,z:2712,yaw:1.45,r:56,
  text:'Stump-cleared pasture and split-rail lanes stepping down from the colonization road to a shallow south-shore cove, centered on a giant pine stump roofed into a bandstand.',
  buildings:[
   {id:'inn',type:'inn',x:-13.5,z:-11,a:1.57,name:'The Stump & Kettle',paint:0x78553a,seed:21,open:true},
   {id:'store',type:'store',x:12.5,z:14,a:-1.57,name:'Harrow Post & Store',paint:0x66503b,seed:22,open:true},
   {id:'school',type:'school',x:-13.5,z:2,a:1.57,name:'Section 3 School',paint:0x7b6953,seed:23,open:true},
   {id:'chapel',type:'chapel',x:14,z:2,a:-1.57,name:'Cove Meeting House',paint:0x8c8475,seed:24},
   {id:'smithy',type:'smithy',x:-12,z:14,a:1.57,name:'Baird & Widow Forge',paint:0x4e433c,seed:25,open:true},
   {id:'barn',type:'barn',x:0,z:-24,a:0,name:'Parish Barn',paint:0x793c2e,seed:26},
   {id:'boathouse',type:'boathouse',x:-10,z:-33,a:0,name:'Cove Boathouse',paint:0x576168,seed:27,open:true},
   {id:'sugarshack',type:'sugarshack',x:16,z:-23,a:-.4,name:'Potash & Sap House',paint:0x614c38,seed:28},
   {id:'cabin1',type:'cabin',x:-13,z:-23,a:.4,name:'MacRae Cottage',paint:0x695541,seed:29},
   {id:'cabin2',type:'cabin',x:12.5,z:-11,a:-1.57,name:'Dufour Dairy',paint:0x74634c,seed:30}
  ],
  props:[
   {id:'bandstand',type:'stump',custom:'harrow-stump-bandstand',x:0,z:6,a:0},
   {id:'jetty',type:'jetty',x:0,z:-33,to:[0,-49]},
   {type:'rowboat',x:5,z:-36,a:.3},{type:'canoe',x:9,z:-33,a:1.1},
   {id:'cove-fire',type:'fire',x:4.2,z:16,a:0},{type:'kettle',x:5.0,z:16.6,a:0},
   {id:'well',type:'well',x:-4.8,z:-1,a:0},{type:'garden',x:7.0,z:-5.5,a:0},{type:'garden',x:-9,z:-28,a:.2},
   {type:'fence',x:-9.5,z:21,to:[-4.2,21]},{type:'fence',x:4.2,z:21,to:[9.5,21]},
   {id:'barney-cart',type:'cart',x:-5.2,z:17,a:.35},{id:'west-crates',type:'crates',x:-5.5,z:9.5,a:.15},{id:'east-barrels',type:'barrels',x:5.5,z:13.5,a:.2},
   {id:'cove-beehives',type:'beehives',x:6.2,z:9.5,a:-1.57},{id:'cove-sawhorse',type:'sawhorse',x:5.2,z:1,a:-.3},
   {type:'scarecrow',x:7.5,z:-4.0,a:.3},{type:'washing',x:-17,z:-21,a:.1},
   {type:'woodpile',x:-7.5,z:19.5,a:.1},{type:'woodpile',x:8.0,z:19.5,a:-.1},
   {type:'trough',x:-6.5,z:-4.5,a:0},{type:'hitch',x:-6.5,z:-6.0,a:0},
   {id:'roadsign',type:'sign',x:-6,z:21.6,a:.15,text:'HARROW COVE\nSTUMPS PULLED OR PLAYED'},
   {type:'lantern',x:-3.2,z:21,a:0},{type:'lantern',x:3.2,z:21,a:0},{type:'lantern',x:-4.2,z:11,a:0},{type:'lantern',x:4.2,z:11,a:0},{type:'lantern',x:-4.2,z:1,a:0},{type:'lantern',x:4.2,z:1,a:0},{type:'lantern',x:-4.2,z:-11,a:0},{type:'lantern',x:4.2,z:-11,a:0},{type:'lantern',x:2,z:-32,a:0},
   {id:'bench-e',type:'bench',x:5.5,z:6,a:-1.57},{id:'bench-w',type:'bench',x:-5.5,z:6,a:1.57},{id:'cove-grindstone',type:'grindstone',x:-6.2,z:12.5,a:0},
   {id:'lantern-board',type:'sign',x:-3.2,z:-36.5,a:.2,fixed:true,text:'HARROW COVE ICE-LANTERNS\nFIRST-ICE PROMENADE'},
   {id:'ice-promenade',type:'lantern',custom:'ice-promenade',x:0,z:-49.0,a:0,days:[134,141],fixed:true},
   {id:'lantern-fire',type:'fire',x:-4.2,z:-39.5,a:0,days:[134,141],fixed:true},
   {id:'lantern-bench',type:'bench',x:-6.2,z:-39.0,a:.6,days:[134,141],fixed:true}
  ],
  doings:[
   {id:'lantern-board',do:'ledger',book:'lantern',x:-3.0,z:-36.8,fixed:true,label:'Read the Harrow Cove Lantern Roll'},
   {id:'lantern-0',do:'lantern',station:0,days:[134,141],x:-11.5,z:-44.5,fixed:true,label:'Light the West Spruce Turn ice-lantern'},
   {id:'lantern-1',do:'lantern',station:1,days:[134,141],x:-6.5,z:-52.5,fixed:true,label:'Light the Cove Point Glass ice-lantern'},
   {id:'lantern-2',do:'lantern',station:2,days:[134,141],x:0,z:-54.5,fixed:true,label:'Light the Singing-Ice Crown ice-lantern'},
   {id:'lantern-3',do:'lantern',station:3,days:[134,141],x:6.5,z:-52.5,fixed:true,label:'Light the East Reed ice-lantern'},
   {id:'lantern-4',do:'lantern',station:4,days:[134,141],x:11.5,z:-44.5,fixed:true,label:'Light the Jetty Lantern Post ice-lantern'},
   {id:'warm-cider',do:'feed',days:[134,141],x:-4.4,z:-38.8,fixed:true,label:'Warm your hands with spruce tea',sound:'fire',
    lines:[
     'Hot cedar-spiced spruce tea steaming in a tin cup while the cove ice sings softly below the jetty.',
     'Hannah Kell wraps her shawl tight. “Keep your boots between the spruce boughs and pause whenever the black ice booms.”',
     'Simeon Galt taps his notebook. “Four inches of clear black glass already. Finest lantern walk since ninety-six.”'
    ]}
  ],
  paths:[[0,-18,0,26,2.2],[0,26,0,39,2.0],[-6,16,6,16,1.8],[-12,14,12,14,1.8],[-12,2,12,2,1.8],[-12,-11,12,-11,1.6],[0,-18,0,-34,1.6]],
  beasts:[{kind:'sheep',x:5,z:-18,n:5},{kind:'cow',x:16,z:-15,n:2},{kind:'hen',x:-7,z:-17,n:6},{kind:'dog',x:-2.2,z:13,n:1},{kind:'horse',x:-8,z:-7,n:2}],
  finds:[
   {id:'fiddler-coin',x:1,z:9,y:1.1,label:'Feel under the bandstand rail',text:'Three silver coins wedged behind the cedar trim where last autumn’s fiddler hid his hat-pass.',give:{gold:3}},
   {id:'peddler-drawer',x:-5.2,z:17,y:.9,label:'Pry open the stuck cart drawer',text:'Inside Barney’s stranded wagon drawer lie three clean maple pins and a folded bolt of linen he swore he sold in ’98.',give:{peg:3,cloth:1}}
  ],
  people:[
   {id:'malcolm',name:'Malcolm Fraser',sex:'m',age:67,trade:'stump-puller',looks:'iron-grey muttonchops, wool shirt patched at both elbows, hands wide as shingles',temper:'stubborn',
    day:[[6,'barn','feeds sheep'],[8,[2.2,10.5],'sweeps steps'],[13,'east-barrels','tends yard'],[16,[2.2,10.5],'tends bandstand'],[21,'inn']],home:'inn',
    lines:{
     hello:['Don’t ask why the bandstand has roots. Ask how many chains it snapped before we just roofed it over.','Every acre behind this cove was pulled clear with oxen and blasphemy. Mostly oxen.','If you see a brass lot-stake with an H stamped in the head, bring it straight to me.'],
     again:['Three winters we dug round that pine. On the fourth my wife said put a fiddle on it and call it done.','Folks down the road at Broken-Axle Halt have been eyeing our cove frontage.'],
     evening:['Sun drops clean behind Driftwood point from up here. Good hour to sit on the roots and argue.'],
     rain:['Rain swells the cove mud till a wagon sinks to the hub. Keeps the land-agents out.'],
     winter:['Frost lifts the small stones right out of the pasture. Gives the boys something to pick in May.'],
     known:['Good, you didn’t slip on the bandstand steps. Somebody greased them with tallow Tuesday night.'],
     trouble:['Someone greased my bandstand stairs and pulled our brass lot-stake. Lose that stake, we lose our landing.','Could be mischief from St. Jude’s way, or somebody camping down the road.'],
     about:['Sixteen feet across at the flare, that white pine was. Took two saws brazed together just to drop it.','You don’t truly own a clearing till you’ve named at least one rock after a cousin.']}},
   {id:'clara',name:'Clara Vance',sex:'f',age:31,trade:'schoolmistress',looks:'neat dark bun, chalk dust along her skirt hem, pocket watch on a ribbon',temper:'earnest',
    day:[[7,'school','sweeps'],[9,'bench-e','teaches slates'],[13,'school','teaches'],[16,'bench-e','reads books'],[21,'inn']],home:'inn',
    lines:{
     hello:['Mind the slates on the front bench. Half my class left them drying after a mud fight.','Fourteen children from six clearings, ages five to fifteen, and one arithmetic book missing page nine.','If you’re walking west toward St. Jude’s, please check that Mrs. MacRae didn’t slip out ahead of you.'],
     again:['Moira McLennan down in the bush wrote the cleanest letter I’ve read all year. She’d make a fine assistant.','My watch loses four minutes every time I ring the handbell too hard.'],
     evening:['Marking copybooks by coal-oil light. Every single boy still spells Nipissing with two Ps and no confidence.'],
     rain:['Rain on a cedar roof sounds like thirty geese applauding. Nobody hears long division.'],
     winter:['Half the children come on snowshoes and hang their mitts round the stovepipe till the room smells like wet sheep.'],
     known:['Thank you for speaking slowly around the little ones. Most travellers shout as if bush folk were deaf.'],
     trouble:['Flora MacRae insists on walking three miles west to dust St. Jude’s pews. Bad hip, cold wind, and wolves.','I can’t leave the schoolroom to walk her there, and she threatens to hit Davy with her stick if he tries.'],
     about:['Came up from Barrie three autumns ago expecting a village street. Got a giant stump and the sharpest children I’ve ever taught.','A good chalk stick is worth more than gold in January.']}},
   {id:'mrs-macrae',name:'Flora MacRae',sex:'f',age:74,trade:'retired midwife',looks:'tartan shawl pinned with a copper brooch, notched ash walking stick, sharp blue eyes',temper:'tart',
    day:[[7,'bench-w','knits'],[11,'well','draws water'],[14,'bench-w','reads book'],[18,'bench-w','knits'],[20,'cabin1']],home:'cabin1',
    lines:{
     hello:['Don’t offer your arm unless your hands are clean. I delivered half this township and can manage three steps.','Clara thinks I’m made of teacup china. I outlived two husbands and three bad winters.','Are you walking west to St. Jude’s? Good, I’ve my dusting rag right here.'],
     again:['Forty empty pews at St. Jude’s and not a soul to wipe the spiderwebs off the hymn boards but me.','Davy thinks he’s sneaky following me behind the alders. I can hear his boots half a mile off.'],
     evening:['A cup of willow tea and a hot brick at my feet. That’s all a sensible woman asks after dark.'],
     rain:['My left hip knows rain better than any glass in Red Kilns. Doesn’t mean I stay indoors for it.'],
     winter:['Delivered twins in a blizzard in ’82 with nothing but a lantern and a boiled sheet. A little slush won’t stop me.'],
     known:['Ha! You walk at a proper Christian pace, not like Clara tiptoeing round a sick calf.'],
     trouble:['Spotted two yellow eyes past the yoke fence last Thursday. Still doesn’t mean St. Jude’s pews dust themselves.','If you’re going west, walk beside me and don’t fuss.'],
     about:['Forty-two babies brought into the south shore with these hands. Not one of them learned to wipe their feet.','St. Jude’s was built for a railway town that never came. Somebody ought to keep it tidy anyway.']}},
   {id:'edith',name:'Edith Harker',sex:'f',age:54,craft:'innkeeper',looks:'broad shoulders, linen apron tied twice, keys clinking at her waist',temper:'brisk',
    day:[[6,'inn','cooks'],[11,'inn','keeps'],[17,'barn','checks sheep'],[22,'inn']],home:'inn',
    trade:{sells:{venison:4,oatcakes:3,peasoup:3,sprucebeer:3},buys:{meat:4,grain:3,berries:2,sugar:3}},
    lines:{
     hello:['Room’s two silver, supper’s one, and if you leave muddy boots in the hall I’ll plant onions in them.','Venison stew’s on the back lid and the oatcakes haven’t cooled yet.','Don’t wake the timber-cruiser in room two unless you want to hear about hemlock for an hour.'],
     again:['Bring me game meat or clean grain and I’ll keep your purse heavier than Eliza does.','My sheep have been huddled against the barn door every dusk this week.'],
     evening:['Keys turned, lamps trimmed, and one wolf howling somewhere south of the pasture fence.'],
     rain:['Wet coats go on the porch pegs. I’m not mopping the parlour twice for anybody’s dignity.'],
     winter:['Best business in winter is sleigh teamsters who’d pay double just to thaw their ears.'],
     known:['Sit near the stove, you’ve earned the warm bench.'],
     trouble:['Three timber wolves circle my sheep pen behind the south road every dusk. Lost a bell-wether Tuesday.','Malcolm’s too busy glaring at his stump to load a rifle. Clear them out of the south bush and I’ll pay well.'],
     about:['Built this house out of squared cedar when the colonization road was still mud to the axles.','An innkeeper hears every secret on the shore and keeps the ones that pay for breakfast.']}},
   {id:'agnes',name:'Agnes Baird',sex:'f',age:46,craft:'blacksmith',looks:'sleeves rolled past scarred forearms, hair bound in a striped kerchief, strong jaw',temper:'wry',
    day:[[6,'cove-grindstone','hammers iron'],[9,'smithy','forges'],[12,'cove-grindstone','hammers shoes'],[17,'smithy','forges'],[20,'smithy']],home:'smithy',
    trade:{sells:{tools:6,bar:5,wedge:4},buys:{ore:4,wood:2}},
    lines:{
     hello:['Yes, I’m the smith. No, my husband isn’t out back. He went to the Klondike in ’98 and forgot his hammer.','Set that iron on the bench and stand clear of the spark arc.','Bring me raw ore or dry hardwood if you want fair coin without sailing to Red Kilns.'],
     again:['My brother-in-law Fergus over at Cinder Switch still owes me a pair of swages. Remind him if you pass.','Best plough-coulter on the south shore comes off this horn. Ask any ox.'],
     evening:['Forge cools slow when the wind’s off the cove. I sit on the threshold and listen to the frogs.'],
     rain:['Roof holds tight except one drop right over the slack tub, which saves me hauling a bucket.'],
     winter:['Nothing beats a forge fire at thirty below. Everybody in the cove suddenly remembers a loose hinge.'],
     known:['You didn’t ask where the smith was. I’ll knock a copper off your next wedge.'],
     trouble:['Barney wants two wagon tires banded free since he’s "leaving Tuesday". He’s been leaving Tuesday six years.','Every spring the rocks in these fields bend more ploughshares than I can straighten by dusk.'],
     about:['Learned the bellows pumping for my father in Owen Sound. Iron doesn’t care whose wrist holds the tongs.','When Tom left for the Kootenays he took my good wool coat and left the anvil. I got the better half.']}},
   {id:'celeste',name:'Céleste Dufour',sex:'f',age:39,craft:'cheesemaker',looks:'floury cheeks, wooden sabots by the step, hums French reels while turning curds',temper:'warm',
    day:[[6,'cabin2','milks cows'],[10,'cabin2','tends curds'],[15,'well','washes cloths'],[18,'cabin2','tends cheese'],[21,'cabin2']],home:'cabin2',
    trade:{sells:{food:2,bannock:2,grunt:3},buys:{grain:3,berries:2,sugar:3}},
    lines:{
     hello:['Bonjour! Mind the hoops on the step, two cheddar wheels are draining in the breeze.','Taste a sliver off the small round. No charge for a polite nose.','If you take the scow across from Narrows Landing, ask Nora if my salt sack arrived.'],
     again:['My two red cows know the church bell better than the sexton does. They walk themselves home at five.','Blueberry grunt’s fresh from the oven if you’ve a sweet tooth.'],
     evening:['Curds pressed, cloth rinsed, milk pails scalded. Now I sit and listen to Toivo whittle.'],
     rain:['Damp air’s good for curing cheese, terrible for my laundry.'],
     winter:['In winter we trade cheese wheels for salted whitefish off Sandy Island. Keeps both shores fed.'],
     known:['Ah, back for another slice! You have better taste than Malcolm’s hound.'],
     trouble:['Brinecourt salt costs twice what it did two summers back. Without clean salt, a twenty-pound cheese sours.','Roderick’s potash smoke drifts right into my curing shed whenever the wind shifts east.'],
     about:['My grandmother made tomme in Kamouraska. Up here the cows eat wild clover and pine needles, so the cheese tastes like August.','A wooden press never lies. Either the whey runs clear or you start over.']}},
   {id:'toivo',name:'Toivo Mäkinen',sex:'m',age:49,trade:'carpenter',looks:'pale moustache, carpenter’s pencil chewed flat, leather nail-pouch',temper:'dry',
    day:[[7,'cove-sawhorse','planes planks'],[12,'cove-fire','warms tea'],[13,'cove-sawhorse','builds rails'],[18,'cove-sawhorse','planes cedar'],[21,'inn']],home:'inn',
    lines:{
     hello:['Don’t kick the bandstand rail. I mortised that white oak without a single iron nail.','Good pine smells sweet on the plane iron. Wet poplar smells like an old boot.','You need a straight plank? Ask Duncan on Sandy Island, or wait till Tuesday when I finish this skiff.'],
     again:['Checked the stump with my plumb-bob this morning. Moved one sixteenth of an inch north since spring.','Settlers keep driving cut nails into green hemlock and wondering why their doors sag by October.'],
     evening:['Sweeping curls of cedar shavings into the stove box. Best kindling on the lake.'],
     rain:['Glue won’t set in rain. Good excuse to sharpen chisels and drink Edith’s spruce beer.'],
     winter:['I build sleigh runners from steamed white ash. Nothing else takes a frozen rut without cracking.'],
     known:['Notice how quiet the bandstand floor is? No squeaks. That’s pegged joints.'],
     trouble:['Someone smeared tallow on my clean cedar stairs Tuesday night. Took an hour with hot sand to scrub it off.','Roderick wants a new roof on his potash shed but won’t clear the lye barrels out of my way.'],
     about:['Came over from Vaasa with one chest of planes and three words of English. Turned out "straight" and "crooked" do most of the talking.','A pine stump that beats six oxen deserves a good shingle hat.']}},
   {id:'roderick',name:'Roderick Gillis',sex:'m',age:58,trade:'potash boiler',looks:'soot-darkened wool cap, red-rimmed eyes from wood-ash smoke',temper:'gruff',
    day:[[6,'sugarshack','stokes'],[12,'sugarshack','boils'],[18,'well','washes'],[21,'sugarshack']],home:'sugarshack',
    lines:{
     hello:['Stay upwind of the lye kettle unless you want holes in your coat.','Hardwood ash turns into cash faster than oats do on stony land. Keep your fingers out of the leach tub.','Got dry wood or flat stone on your cart? My boiling arch is cracking right down the belly.'],
     again:['Céleste complains about my smoke. Tell her potash paid for the nails in her dairy roof.','Three cords of maple make one barrel of black salts if the wind behaves.'],
     evening:['Fire’s down to red coals. Eyes smart less once the sun goes.'],
     rain:['Rain in an open ash-bin washes a month’s cash straight into the cove. Curse the sky.'],
     winter:['In March I boil maple sap in the clean kettle. Rest of the year it’s ashes and lye.'],
     known:['You stood upwind. Smarter than half the boys who come begging for soap.'],
     trouble:['Two arch stones cracked clean through. I need four timber and two flat stone to reline it before rain.','Nobody in Harrow Cove will haul stone past my smoke except for coin.'],
     about:['Every settler who burns his windfalls throws away money if he doesn’t rake the ash.','My kettle’s been mended twice with iron patches and still boils cleaner than anything in Red Kilns.']}},
   {id:'eliza',name:'Eliza Pym',sex:'f',age:51,craft:'storekeeper & postmistress',looks:'spectacles on a black cord, ink-stained fingers, sharp attentive eyes',temper:'nosy',
    day:[[7,'store','sorts mail'],[10,'store','keeps'],[18,'store','locks'],[21,'store']],home:'store',
    trade:{sells:{cloth:4,dressing:3,oil:3,sugar:3,ink:4,yarrow:2},buys:{furs:6,hide:5,maple:5,soapstone:4,berries:2}},
    lines:{
     hello:['Post goes out Tuesday if Davy doesn’t wander off to Sandy Island. Need stamps, ink or cloth?','I don’t read anybody’s postcards. I simply notice when somebody writes to Ottawa twice in one week.','Wipe the pine pitch off your thumb before touching my bolts of muslin.'],
     again:['Barney’s brother in Kingston wrote three years ago. Barney never opened it in case it asked him home.','Bring me clean furs, deer hide or soapstone and I’ll pay coin on the nail.'],
     evening:['Mailbag’s tied and hung on the hook. Only thing left is balancing the penny jar.'],
     rain:['Ink blots on damp paper. Half the addresses look like spiders fell in the well.'],
     winter:['Winter mail comes across the ice from Sturgeon Falls when the track’s staked. Faster than summer boats.'],
     known:['Back again! No mail for you yet, though folks in Brinecourt asked who’s been mapping the islands.'],
     trouble:['Davy wants to sign onto Callum’s boat at Pinebar Point. Who’ll row my mailbag to Driftwood then?','Two parcels arrived soaked because the cove crib planks are loose.'],
     about:['A postmistress knows when a courtship starts by the weight of the envelopes, and when it ends by the handwriting.','Started with a crate of nails and a jar of peppermints. Now I carry everything short of locomotives.']}},
   {id:'barney',name:'Barney Quigley',sex:'m',age:61,trade:'stranded peddler',looks:'faded plaid waistcoat, tin mug clipped to his belt, sits beside a two-wheeled wagon',temper:'garrulous',
    day:[[8,'barney-cart','packs wares'],[13,'cove-fire','warms mug'],[15,'barney-cart','sorts tinware'],[19,'cove-fire','warms hands'],[21,'inn']],home:'inn',
    lines:{
     hello:['Just waiting on two seasoned oak spokes, friend! Soon as Agnes bands my left wheels I’m off to Parry Sound.','Don’t mind the rhubarb growing round my front axle. Came up on its own, honest.','Need a good story about the Rosseau road? Costs nothing, though a tin of tea helps my throat.'],
     again:['Six years come Michaelmas since my left hub snapped on Malcolm’s stump. Lovely cove to break down in.','Eliza says I’ve got a letter waiting. I told her good news keeps and bad news spoils, so leave it sealed.'],
     evening:['Best seat in the village is my wagon tailboard at sunset. Nobody charges rent for a broken cart.'],
     rain:['Canvas tilt still holds out a drizzle, mostly. I move the tinware under the dry half.'],
     winter:['I bank snow round the axles in December. Keeps the draft off my knees.'],
     known:['Ha! Still here, still waiting on oak! Don’t tell Agnes I said so.'],
     trouble:['My drawer under the seat swelled shut in the wet. Lost three maple pins and a yard of good cloth in there.','Someone poked round my cart Tuesday night hunting axle grease. Hope it didn’t end up on Malcolm’s steps.'],
     about:['Peddled tinware, needles and almanacs from Orillia to the French River for twenty years. Never met a road that loved a wheel.','Truth is, Edith’s venison stew beats sleeping under a spruce tree. Don’t mention the spokes.']}},
   {id:'willem',name:'Willem De Vries',sex:'m',age:43,craft:'beekeeper',looks:'wide straw hat draped with cheesecloth, smells faintly of clover and beeswax',temper:'gentle',
    day:[[7,'cove-beehives','tends hives'],[12,'west-crates','reads ledger'],[14,'cove-beehives','tends bees'],[18,'west-crates','packs honey'],[21,'cabin2']],home:'cabin2',
    trade:{sells:{sugar:3,salve:4,poultice:3},buys:{yarrow:2,gum:3}},
    lines:{
     hello:['Walk slow past the hives, please. Bees don’t mind a visitor, they mind a hurry.','Clover and fireweed make pale honey. Raspberry blossom makes it taste like warm rain.','Need spruce salve or a yarrow poultice? Beeswax binds them cleaner than tallow.'],
     again:['A bear tore three hives north of the lake. Mine sit right by Agnes’s anvil, and no bear likes a hammer.','Bring me fresh yarrow or spruce gum if you wander the backwoods.'],
     evening:['Hives hum low at dusk like a kettle half asleep. Best noise in the cove.'],
     rain:['Bees stay indoors in rain and turn cranky. Sensible creatures.'],
     winter:['I wrap the boxes in straw and cedar bark and listen at the entrance in February to hear them breathing.'],
     known:['See? Not one bee even rose off the board. They know your walk now.'],
     trouble:['Roderick’s smoke drifts over the hives when the east wind blows. Puts the whole colony to sleep before noon.','A swarm took off for the chapel belfry in June. Still haven’t told Malcolm why the bell rings sticky.'],
     about:['Kept bees on a dyke back in Friesland before we came to Ontario. Northern fireweed beats heather any day.','Never swat a bee. Just blow gently and tell her where the clover is.']}},
   {id:'davy',name:'Davy MacRae',sex:'m',age:17,trade:'boatboy',looks:'patched canvas trousers, bare ankles, always coiling hemp rope',temper:'eager',
    day:[[6,'jetty','bails'],[10,'boathouse','tars'],[15,'store','hauls'],[20,'cabin1']],home:'cabin1',
    lines:{
     hello:['Careful on the third plank of the jetty, it rocks when the south swell comes in.','You sailed over from Sandy Island? Did you see Callum’s big Mackinaw boat out on the east bar?','Grandmother forbids me following her to St. Jude’s. Doesn’t forbid checking the mud for wolf tracks first.'],
     again:['Eliza pays two coppers for the Driftwood mail. Callum pays real silver for a boy who can haul wet nets.','I can row to Pinebar Point in forty minutes when the lake lies flat.'],
     evening:['Bailing the skiff before dark. Nothing worse than stepping into ankle-deep rain at five in the morning.'],
     rain:['Lake turns grey as a tin plate out past the cove. Best time to stay inside the point.'],
     winter:['Once the ice sets, I’m skating straight across to Sandy Island with a sail on my back.'],
     known:['Hey! If you go over to Pinebar Point, tell Finn McLeod I’ll race him round the buoy come Sunday!'],
     trouble:['Grandmother Flora nearly whacked my shins when I offered to walk her west. She trusts strangers more than kin.','The mooring ring on the crib pulled half loose in Tuesday’s blow.'],
     about:['Born right in that cottage with lake water practically under the floorboards. Never wanted to push a plough.','One day I’ll own a thirty-foot schooner and never haul another sack of postcards.']}},
   {id:'hannah',name:'Hannah Kell',sex:'f',age:35,craft:'settler wife',days:[134,141],
    looks:'wool shawl pinned over her blue apron, brass matchbox, steaming kettle of spruce tea',temper:'steady',
    day:[[7,'lantern-bench','tends tea kettle'],[11,'lantern-fire','stirs spruce tea'],[16,'lantern-bench','watches cove lanterns'],[21,'inn']],home:'inn',
    lines:{
     hello:['Brought my kettle down from the road camp once the cove froze smooth! Walk slow between the spruce boughs and light all five frozen lanterns.','When the black ice sings bright gold, strike your match; when it booms low, stand still a breath so the draft does not snuff the flame.'],
     again:['Five frozen shells around the cove make one full promenade. Take a hot cup of spruce tea by the fire when you finish the ring.'],
     evening:['Forty amber candles shining through clear lake ice while the stars come out over Harrow Cove. Makes a hard winter feel gentle.'],
     rain:['Sleet glazes the spruce boughs, yet the iron wind-hoods keep every candle burning steady.'],
     winter:['First black ice is the prettiest week of December, before the heavy January drifts bury the bay.'],
     known:['Saw all five stations catch gold along the curve! Your round is inked on the Lantern Roll.'],
     trouble:['Ben wanted to skate straight past the outer boughs with a burning torch. I handed him a broom instead.'],
     about:['Even old Malcolm Fraser forgets our wagon feud when the first ice-lanterns are lit along the shore.']
    }},
   {id:'simeon',name:'Simeon Galt',sex:'m',age:64,craft:'wager keeper',days:[134,141],
    looks:'checked wool vest under a heavy mackinaw, spectacles misted by frost, ink-stained fingers',temper:'cheerful',
    day:[[7,'lantern-board','checks ice thickness'],[12,'lantern-fire','warms ink bottle'],[16,'lantern-board','keeps lantern roll'],[21,'inn']],home:'inn',
    lines:{
     hello:['Walked over from the Ice-Out Post to hear the first black ice sing! Light all five cove lanterns while the golden hum is up, and hold still whenever the sheet booms.','Every December Harrow Cove freezes forty bucket-shells and lays spruce boughs along the rim. Best sound on Nipissing.'],
     again:['Watch the station flames: when they stretch tall and bright gold, the ice is singing clear for full resonance.'],
     evening:['Same bay I watch melt in April, now ringing like a cello string under forty tallow candles.'],
     rain:['Cold mist makes halos round every ice-lantern along the shore.'],
     winter:['Four inches of clear black glass today; by February it will be three feet thick out to my breakup tripod.'],
     known:['Splendid quiet circuit! Chalked straight onto the Harrow Cove Lantern Roll.'],
     trouble:['Keep your ink bottle inside your coat pocket or it freezes solid before you can write a name.'],
     about:['I keep the spring breakup book out on my island post, so it is only fair I show up for freeze-up too.']
    }}
  ],
  jobs:[
   {id:'harrow-cove.stump-dispute',giver:'malcolm',title:'The Missing Lot-Stake',kind:'mystery',
    offer:'Somebody greased my bandstand stairs with tallow and yanked the brass lot-stake right off Harrow Cove’s west line. Check the bandstand steps first, then ask down the road.',
    ask:'Trace the missing lot-stake',
    steps:[
     {do:'find',at:'harrow-cove',x:0,z:9,label:'Inspect the greased bandstand steps',text:'Thick cart-axle grease smeared across the top cedar step, along with a torn scrap of blue ticking from a settler’s wagon.',log:'Found wagon-axle grease and a scrap of blue ticking on the bandstand steps.'},
     {do:'ask',who:'st-jude-clearing.sexton',text:'The old sexton squints at the blue scrap. "Same cloth the family at Broken-Axle Halt, east of your cove, patched their tent with. Saw their boy by the stump-puller tripod a mile east along the road at dawn with something brass."',log:'The sexton recognized the cloth from Broken-Axle Halt and saw their boy near the stump-puller.'},
     {do:'find',at:'stump-puller-tripod',x:0,z:0,label:'Search under the stump-puller root',text:'Wedged beneath the stubborn pine root is Malcolm’s brass survey stake, wrapped in an old coat sleeve.',log:'Recovered the brass lot-stake hidden beneath the stump-puller root.'},
     {do:'ask',who:'stump-movers.thomas',text:'Thomas looks down at his cracked wagon wheel, jaw tight. "My boy heard Malcolm say we’d no right to settle the cove fringe, so he hid the stake to buy us a week till the wheel’s mended. Do what’s right."',log:'Thomas admits his boy hid the stake to buy them time while their axle is broken.'},
     {do:'choose',text:'You have Harrow Cove’s brass lot-stake. Malcolm Fraser wants it back, while Thomas’s family needs ground to camp until their wagon rolls.',options:[
      {say:'Return the stake to Malcolm and insist he let the family stay till mended',then:[{do:'ask',who:'harrow-cove.malcolm',text:'Malcolm grunts, tapping the brass head against his palm. "Hmph. Cheeky pup, greasing my steps. Tell his father he’s got two weeks on the west pasture and Agnes can look at his hub."',log:'Returned the stake to Malcolm and secured two weeks of shelter for the family.'}],end:'compromise'},
      {say:'Give the stake back to Thomas so they file first on the west strip',then:[{do:'ask',who:'stump-movers.thomas',text:'Thomas exhales slowly. "I’ll drive it back myself once the land agent’s signed our corner lot. Take this maple sugar and coin, friend. We won’t forget it."',log:'Backed the settler family’s claim on the west cove fringe.'}],end:'settlers'}
     ]}
    ],
    reward:{gold:16,sugar:2,bannock:2},after:'Boundary’s settled and Toivo scrubbed the tallow off my steps. We can get back to arguing about cheese.',changes:{prop:'stake-set'}},
   {id:'harrow-cove.wolves-in-the-stumps',giver:'edith',title:'Wolves Behind the Pasture',kind:'hunt',
    offer:'Three timber wolves have been circling my sheep pen half a mile southwest in the stump bush behind the pasture every dusk since Tuesday. Drive them off or drop them before I lose another wether.',
    ask:'Hunt the wolves south of Harrow Cove',
    steps:[
     {do:'hunt',animal:'wolf',n:3,x:-5800,z:3400,r:180,log:'Cleared the three timber wolves stalking the south bush behind Harrow Cove.'},
     {do:'ask',who:'harrow-cove.edith',text:'Edith wipes her hands on her apron and smiles. "Sheep are grazing clear of the barn door already. Sit down, there’s hot stew and silver waiting."',log:'Reported back to Edith Harker.'}
    ],
    reward:{gold:18,venison:2,pelt:1},after:'Quiet nights behind the barn at last. Only noise now is Barney snoring.'},
   {id:'harrow-cove.grandmother-to-chapel',giver:'clara',title:'Thursday Dusting at St. Jude’s',kind:'escort',
    offer:'Old Flora MacRae refuses to miss Thursday dusting at St. Jude in the Stumps, three miles west along the road, and she’ll swing her stick at anybody from the cove who tries to mind her. Walk her there safely, please.',
    ask:'Escort Flora MacRae to St. Jude’s',
    steps:[
     {do:'escort',who:'harrow-cove.mrs-macrae',to:'st-jude-clearing',log:'Walked Flora MacRae safely along the colonization road to St. Jude in the Stumps.'},
     {do:'ask',who:'st-jude-clearing.pastor',text:'Pastor Finlay beams from the huge empty porch. "Mrs. MacRae arrives on the dot as ever! Thank you kindly for keeping pace with her."',log:'Left Flora safely with Pastor Finlay at St. Jude’s.'}
    ],
    reward:{gold:14,willowtea:2,grunt:1},after:'She didn’t even admit her hip ached, did she? Thank you. I’ll sleep easier next Thursday.'},
   {id:'harrow-cove.potash-run',giver:'roderick',title:'Reline the Potash Arch',kind:'delivery',
    offer:'My boiling arch split clean down the firebox this morning. Bring me four timber and two stone before the next rain turns my ash-bin into soup.',
    ask:'Bring timber and stone for the potash arch',
    steps:[
     {do:'bring',good:'wood',n:4,to:'harrow-cove.roderick',text:'Roderick hefts the timber against the shed wall. "Good dry hardwood. Now I just need the firebox stone."',log:'Delivered four timber to Roderick.'},
     {do:'bring',good:'stone',n:2,to:'harrow-cove.roderick',text:'Roderick slides the flat slabs under the iron kettle. "Tight as a church hearth. Here’s your silver and a jar of salve."',log:'Delivered two stone to Roderick.'}
    ],
    reward:{gold:12,salve:2},after:'Arch draws clean again. Céleste is already scowling at the smoke, so I know it’s working.',changes:{prop:'arch-mended'}}
  ]
 },

 {id:'pinebar-point',size:'village',kind:'Island fishing village',on:'island',
  name:'Pinebar Point',x:3383,z:1280,yaw:2.62,r:52,
  text:'A wind-swept red-pine sandspit on the east end of Sandy Island, where plank walks run past net-reels to a forty-five-foot schooner hull flipped keel-up as the village icehouse.',
  buildings:[
   {id:'boathouse',type:'boathouse',x:-13,z:12,a:1.57,name:'Sandy Boatworks',paint:0x4b5c66,seed:31,open:true},
   {id:'netshed',type:'netshed',x:12,z:12,a:-1.57,name:'Northbar Net Loft',paint:0x5f5549,seed:32,open:true},
   {id:'icehouse',type:'icehouse',x:0,z:-4,a:0,w:5.4,d:11.4,h:2.8,ridge:.1,name:'The Mary Bell Icehouse',paint:0x6e4738,seed:33,open:true},
   {id:'smokehouse',type:'smokehouse',x:11.5,z:1,a:-1.57,name:'Alder Smokehouse',paint:0x4c443d,seed:34},
   {id:'store',type:'store',x:-12.5,z:-1,a:1.57,name:'Island Fish & Packing',paint:0x6d5843,seed:35,open:true},
   {id:'cookhouse',type:'cookhouse',x:-12.5,z:-13,a:1.57,name:'Crew Galley',paint:0x765a40,seed:36,open:true},
   {id:'skipperhouse',type:'cabin',x:0,z:-21,a:0,name:'Skipper’s House',paint:0x586970,seed:37},
   {id:'nethouse',type:'cabin',x:12.5,z:-11,a:-1.57,name:'Mender’s Cottage',paint:0x685746,seed:38},
   {id:'icecabin',type:'cabin',x:-15,z:-23,a:.5,name:'Sawdust Cabin',paint:0x5f4e3e,seed:39}
  ],
  props:[
   {id:'schooner',type:'crates',custom:'pinebar-schooner-hull',x:0,z:-4,a:0},
   {id:'jetty',type:'jetty',x:0,z:22,to:[0,38]},
   {id:'west-boat',type:'rowboat',x:-6.5,z:22.5,a:-.25},{id:'east-boat',type:'rowboat',x:6.5,z:23,a:.3},{type:'canoe',x:9.5,z:20.5,a:1.1},
   {id:'pine-fire',type:'fire',x:4.2,z:12,a:0},{type:'kettle',x:5.0,z:12.6,a:0},
   {id:'front-nets',type:'nets',x:7.0,z:6.5,a:-1.45},{id:'west-nets',type:'nets',x:-7.2,z:5.5,a:1.45},
   {id:'east-rack',type:'fishrack',x:6.5,z:18.5,a:-.2},{id:'west-rack',type:'fishrack',x:-7.5,z:18.5,a:.2},{type:'fishrack',x:13,z:-4.5,a:-.1},
   {type:'barrels',x:-5.5,z:1.5,a:0},{type:'barrels',x:5.8,z:2.5,a:.3},{type:'barrels',x:6.5,z:-3.5,a:.2},{type:'barrels',x:-4.8,z:14.2,a:.15},{type:'crates',x:5.2,z:15.2,a:-.2},
   {id:'front-crates',type:'crates',x:-4.8,z:5,a:.15},{id:'east-crates',type:'crates',x:5.0,z:6.5,a:-.2},
   {type:'woodpile',x:14,z:6,a:0},{type:'woodpile',x:-16,z:-6.5,a:.3},
   {id:'front-sawhorse',type:'sawhorse',x:-5.2,z:9.5,a:.25},{id:'well',type:'well',x:-5.5,z:-6,a:0},
   {id:'bench',type:'bench',x:4.5,z:18,a:-.5},{type:'washing',x:16,z:-15,a:.3},
   {type:'lantern',x:-2.8,z:20,a:0},{type:'lantern',x:3.0,z:20,a:0},{type:'lantern',x:-3.8,z:11,a:0},{type:'lantern',x:3.8,z:11,a:0},{type:'lantern',x:-3.8,z:3,a:0},{type:'lantern',x:3.8,z:3,a:0},{type:'lantern',x:-6.5,z:-10,a:0},{type:'lantern',x:6.5,z:-10,a:0},
   {type:'flag',x:-6.4,z:18.8,a:0},{id:'landing',type:'sign',x:-4.6,z:18.2,a:.12,text:'PINEBAR POINT\nMIND THE SHOAL'}
  ],
  paths:[[0,2.5,0,22,2.2],[-10,16,10,16,2.0],[-11,11,11,11,1.8],[-11,2.5,11,2.5,1.8],[-7.5,2.5,-7.5,-16,1.6],[7.5,2.5,7.5,-16,1.6],[-12,-16,12,-16,1.6]],
  beasts:[{kind:'dog',x:-2.5,z:14,n:2},{kind:'cat',x:8.5,z:1,n:2},{kind:'duck',x:-9,z:24,n:4}],
  finds:[
   {id:'net-locker',x:10,z:12,y:.9,label:'Check the net-loft locker',text:'A sealed tin of storm-lantern oil and three lake silver coins rolled into a spare cork float.',give:{oil:1,gold:3}},
   {id:'mary-bell-log',x:0,z:2.5,y:1.0,label:'Read the Mary Bell’s last entry',text:'"Oct 14, 1891: Blown onto Sandy bar with full ballast. Crew dry. Hull too good to burn." Two smoked whitefish and two coins sit in the stern locker.',give:{whitefish:2,gold:2}}
  ],
  people:[
   {id:'callum',name:'Callum McLeod',sex:'m',age:53,trade:'fleet skipper',looks:'salt-and-pepper beard, oilskin coat patched with sailcloth, squinted gaze',temper:'flinty',
    day:[[5,'jetty','mends gear'],[10,'front-nets','mends nets'],[15,'east-rack','reads ledger'],[21,'skipperhouse']],home:'skipperhouse',
    lines:{
     hello:['Tie off with a clove hitch, not a landlubber’s bow. South wind’s rising off Kiln.','Anybody calls Nipissing a pond has never been caught halfway to Iron Island in a west chop.','Watch the red sandbar off our east point. Shallow enough for a moose to wade, and one did last July.'],
     again:['Lost forty fathoms of good linen net off the south shoal this week. Clean knife cuts, not pike.','My nephew Finn wants to build a racing boat. He can start by scraping tar off the scow.'],
     evening:['Boats chained high on the sand, nets hung clear of the dogs. Good night to mend corks.'],
     rain:['Short steep chop in a rain squall. Better to sit in René’s galley till the grey lifts.'],
     winter:['Ice locks Sandy Island tight by mid-December. Then we trade oars for Mikko’s six-foot saws.'],
     known:['Your bow line held clean through the chop. You’ve handled a boat before.'],
     trouble:['Four armed poachers camped on the long island south of here have been lifting our gill nets before dawn.','Find the cut marker float down on our west beach, then row south and drive that lot off the shoal.'],
     about:['When the Mary Bell drove up on our spit in ’91, we rolled her two hundred yards over pine logs and flipped her onto the icehouse walls. Best roof on the lake.','There’s whitefish out past the deep drop that remember Champlain.']}},
   {id:'martha',name:'Martha O’Neil',sex:'f',age:68,trade:'master net-mender',looks:'silver hair knotted tight, bone shuttle flying fast, fingerless wool mittens',temper:'sharp',
    day:[[7,'west-nets','mends nets'],[12,'pine-fire','warms tea'],[13,'west-nets','mends nets'],[18,'west-nets','knits mittens'],[21,'nethouse']],home:'nethouse',
    lines:{
     hello:['Don’t step on the lead-line. Takes me twenty minutes to untangle one careless heel.','Every shoal on this lake leaves its signature in the mesh. Red mud’s Kiln, black weed’s Cache Bay.','Hold this shuttle a second. No, like a pen, not a hammer.'],
     again:['Finn tied four granny knots in the east net and blamed a sturgeon. Sturgeons have better manners.','Linen twine costs twice what cotton does and lasts four winters longer.'],
     evening:['My eyes won’t thread fine gauge after sunset. That’s when I knit mittens and judge everybody’s rowing.'],
     rain:['Wet twine pulls tighter on the knot. Best weather for mending if the loft stove’s lit.'],
     winter:['We mend every fathom in January while the wind rattles the Mary Bell’s ribs overhead.'],
     known:['You stepped clean over the corks. You’re welcome in my loft any day.'],
     trouble:['Those shoal poachers can’t even clear a gill net. They slash a whole panel just to rob six fish.','A proper thief at least unhooks his dinner neatly.'],
     about:['Mended my first herring net on Georgian Bay when I was nine. Hands still remember the mesh even when my knees forget the stairs.','A torn net lets out the big fish and keeps the weeds. Same as a bad memory.']}},
   {id:'gaspard',name:'Gaspard Lavoie',sex:'m',age:36,craft:'fish-packer clerk',looks:'striped shirt under salt-stiff apron, grease pencil behind his ear, barrel-lid ledger',temper:'brisk',
    day:[[6,'front-crates','packs fish'],[10,'east-boat','packs crates'],[15,'east-crates','writes ledger'],[21,'icecabin']],home:'icecabin',
    trade:{sells:{fish:2,whitefish:4,chowder:4,oil:3},buys:{wood:2,cloth:4,grain:3,sugar:3}},
    lines:{
     hello:['Fresh lake trout, alder-smoked whitefish, packed in clean ice and billed to the ounce.','Don’t lean on the scale barrel, you’re adding forty pounds to Callum’s morning catch.','Heading south to the mainland shore? I’ve a smoked whitefish crate that missed the morning boat.'],
     again:['Sturgeon Falls pays double for whitefish if it hits the railway siding before the ice softens.','Bring me dry cloth, grain or sugar from the mainland and I’ll beat Red Kilns prices.'],
     evening:['Last crate nailed shut, ice brushed over the lid. My fingers are pickled to the second knuckle.'],
     rain:['Salt clumps in rain. Have to bang the scoop on the barrel rim like a bell.'],
     winter:['Winter fish freezes solid on the snow in ten minutes. Saves half my salt bill.'],
     known:['Good, you pack cargo dry. Half the boatmen let bilge water wash right through the crates.'],
     trouble:['My scow boy sprained his wrist, and Nora at Narrows Scow needs a crate of smoked whitefish before afternoon.','Take it across to her and she’ll settle my tally.'],
     about:['Worked a clerk’s desk in North Bay till I realized I preferred the smell of alder smoke to coal soot.','One bad fish spoils a whole cask. I check the gills myself.']}},
   {id:'mikko',name:'Mikko Virtanen',sex:'m',age:45,trade:'ice-foreman',looks:'thick wool sweater in July, sawdust stuck to his cuffs, iron ice-tongs on his shoulder',temper:'deliberate',
    day:[[6,'icehouse','packs'],[12,'cookhouse','eats'],[13,'icehouse','checks'],[21,'icecabin']],home:'icecabin',
    lines:{
     hello:['Shut the icehouse door fast. Every minute of July air costs me three hundred pounds of February.','Two feet of pine sawdust between the blocks and the wall. Still solid clear through August.','Look up at the ribs overhead. That’s the Mary Bell keeping our fish cold.'],
     again:['Two planks on the schooner roof opened in the dry heat. I need timber and maple pins to caulk her tight.','Cut four hundred tons of clear blue ice off the east spit last January.'],
     evening:['Coldest place on the whole lake at sundown is right inside my doorway. Good for a sore back.'],
     rain:['Rain runs off an upturned keel better than any shingle roof ever nailed.'],
     winter:['When the ice hits twenty inches thick, we mark a grid with a horse-plough and saw till our arms sing.'],
     known:['You closed the door behind you without being told. Come back in August for cold water.'],
     trouble:['Sun baked open two seams on the Mary Bell’s roof. Bring five timber and four pins before the ice melts.','Duncan’s too busy building skiffs to climb up there with me.'],
     about:['Cut ice on Lake Saimaa before I ever saw Nipissing. Water freezes the same in every language, only here the wind blows harder.','Good winter ice should be clear enough to read a newspaper through.']}},
   {id:'duncan',name:'Duncan Shaw',sex:'m',age:61,craft:'boatwright',looks:'pine shavings in his whiskers, brass callipers in his breast pocket, caulking mallet at hand',temper:'exacting',
    day:[[7,'boathouse','planes'],[12,'cookhouse','eats'],[13,'boathouse','caulks'],[20,'skipperhouse']],home:'skipperhouse',
    trade:{sells:{peg:1,wood:2,tools:6},buys:{maple:5,gum:3,bar:5}},
    lines:{
     hello:['Lift your bow when you beach it. Dragging cedar over gravel is a sin I don’t forgive twice.','White cedar planking, white oak ribs, copper rivets down the lap. Nothing else belongs on this lake.','Got hard maple or spruce gum? I pay fair for good caulking pitch.'],
     again:['Left an unfinished set of skiff ribs on a south channel island when a gale blew our barge off. I’ll fetch ’em.','Finn wants a racing hull. I told him speed is just a shorter way to hit a shoal.'],
     evening:['Steaming two oak ribs in the long box. Whole boathouse smells like wet forest.'],
     rain:['Good day to sit indoors and hammer copper burrs while the roof drums.'],
     winter:['Best time to build a boat is winter. Nobody tries to launch it before the varnish dries.'],
     known:['Watched you lift your stern off the sand. Take a handful of spare pegs on the house next time.'],
     trouble:['Half the mainland skiffs come in here patched with tin cans and roof tar. Breaks a craftsman’s heart.','Mikko wants me up on the Mary Bell’s keel, and my knees don’t bend like they did in ’80.'],
     about:['Built twenty-eight fishing boats on Sandy Island since I moved out from Collingwood. Twenty-five are still floating.','A good boat tells you in your fingertips when the wind’s about to shift.']}},
   {id:'heikki',name:'Heikki Salo',sex:'m',age:39,trade:'cooper & salter',looks:'barrel-chested, brine-bleached hands, smells of alder smoke and whitefish',temper:'laconic',
    day:[[6,'smokehouse','tends smoke'],[11,'east-crates','hammers hoops'],[15,'smokehouse','tends smoke'],[21,'icecabin']],home:'icecabin',
    lines:{
     hello:['Alder wood only. Birch makes the fish bitter and pine makes it taste like a fence post.','Tap the chime. Tight barrel rings high; leaker thuds like mud.','Don’t feed the cats outside my door. One of them already weighs more than a pickerel.'],
     again:['Fourteen barrels hooped since dawn. Soft pine staves split if you look at them crooked.','Good smoke should be cool enough to hold your hand in for five seconds.'],
     evening:['Smudge banked low for the night batch. Smell carries two miles downwind in calm water.'],
     rain:['Damp alder smokes slow and sweet. Best weather for my trade.'],
     winter:['In winter I stave casks for spring and warm my hands on the hoop-iron fire.'],
     known:['No cat followed you through the door. That’s a rare talent here.'],
     trouble:['The smokehouse latch wore loose and the orange tomcat stole two whole fillets while I went for salt.','Brinecourt salt barrels keep arriving short by three pounds. Somebody’s skimming on the quay.'],
     about:['Hooped herring barrels in Oulu before I came to Ontario. Whitefish takes less salt and more patience.','A dry stave shrinks, a wet stave swells. Build for the water it’ll live in.']}},
   {id:'uncle-ren',name:'René Pelletier',sex:'m',age:63,craft:'galley cook',looks:'stained ticking apron, tin pepperbox in his pocket, bright eyes',temper:'cheerful',
    day:[[5,'cookhouse','boils'],[11,'cookhouse','serves'],[16,'well','draws water'],[17,'cookhouse','serves'],[21,'cookhouse']],home:'cookhouse',
    trade:{sells:{chowder:4,mapletrout:4,spitfish:2,bannock:2},buys:{fish:2,berries:2,sugar:3,grain:3}},
    lines:{
     hello:['Sit down, sit down! If my chowder won’t hold a tin spoon upright, tabarnouche, I throw it back to the ducks.','Maple-glazed trout just off the iron! Even Mikko smiles when he smells it.','Shut the screen tight behind you. The striped cat learned how to lift the hook with her chin.'],
     again:['Bring me fresh blueberries or maple sugar and I’ll cook you a supper worth rowing ten miles for.','Harold floated another little paddle-wheel right through my dishpan this morning.'],
     evening:['Kettle scraped clean, bread set under a wool blanket. Time to play crib with Martha.'],
     rain:['Rainy days everybody wants double chowder and nobody wants to bail the boats.'],
     winter:['When the supply sled gets snowed in we live on salt whitefish and tall stories. Both keep well.'],
     known:['Ah, my favourite appetite! Saved you the crusty end of the bannock.'],
     trouble:['Those two village cats work as a team. One scratches my step while the other unlatches the pantry.','We’re short on clean flour whenever the south wind holds the supply boat at Red Kilns.'],
     about:['Cooked on timber rafts down the Ottawa for thirty years before my legs preferred an island that stays still.','A good cook needs black pepper, butter and a loud voice.']}},
   {id:'finn',name:'Finn McLeod',sex:'m',age:19,trade:'deckhand',looks:'sunburned nose, rolled canvas trousers, pitch on his thumbs',temper:'restless',
    day:[[6,'front-sawhorse','planes cedar'],[11,'jetty','cleans skiff'],[14,'front-sawhorse','saws ribs'],[18,'pine-fire','tends fire'],[21,'skipperhouse']],home:'skipperhouse',
    lines:{
     hello:['See that twenty-foot frame in the shed? Next spring she’ll beat the Brinecourt packet across the lake.','Callum claims I tie granny knots. I tied ONE in a snow squall and Martha told the whole island.','You met Davy MacRae over at Harrow Cove? Tell him my skiff’s ready any Sunday he quits rowing postcards.'],
     again:['Scraped six pounds of old tar off the scow today. My elbows smell like a shipyard.','Wait till you see a catboat plane across Sandy bar with a west breeze behind her.'],
     evening:['Sun sits right on the water out west. Makes the whole lake look like hammered copper.'],
     rain:['Good blow coming off West Bay. If Uncle weren’t watching I’d reef the jib and test the chop.'],
     winter:['I built an ice-boat out of two barn planks last winter. Hit a pressure ridge and flew thirty feet. Best Tuesday of my life.'],
     known:['Hey! Did Davy say he’s taking my race? Tell him bring dry socks!'],
     trouble:['Uncle won’t let me row after those poachers. Calls me hot-headed. I’m not hot-headed, I’m fast.','Duncan hid my drawknife because I tried to thin the skiff’s stempost.'],
     about:['Grew up on this sandspit knowing how to swim before I could read. Mainland roads feel too narrow to me.','One day I’ll sail straight down the French River to Georgian Bay and send Martha a postcard.']}},
   {id:'ida',name:'Ida Holm',sex:'f',age:57,trade:'weather-watcher',looks:'knitted grey shawl, cracked brass barometer tapped with a thimble',temper:'dry',
    day:[[6,'east-rack','reads sky'],[10,'bench','writes ledger'],[15,'bench','reads sky'],[21,'nethouse']],home:'nethouse',
    lines:{
     hello:['Gulls are sitting facing west-south-west. Don’t launch anything smaller than a schooner before two o’clock.','Yes, the barometer glass is cracked. Still tells the truth, which is more than half these skippers do.','Step off the chalk line by the bench, that’s Tuesday’s wind bearing.'],
     again:['Warned Callum a squall hid behind Iron Island. He went anyway and came home wearing his hat inside his shirt.','Glass dropped two tenths since breakfast. Tie your painter twice.'],
     evening:['Red sky over Cache Bay means a fair morning. Green tint in the clouds means haul the boats up past the grass.'],
     rain:['Told everybody at six. Nobody listens till their boots fill.'],
     winter:['In winter you watch the frost smoke off the open leads. Tells you where the wind’s coming before it hits your face.'],
     known:['You looked at the gulls before stepping onto the jetty. Smart habit.'],
     trouble:['Harold keeps borrowing my brass thimble to weight his toy paddle-boats.','The wind-flag halyard frayed last night and nobody wants to climb the pole in a crosswind.'],
     about:['My father kept a lighthouse on Lake Huron. You learn to read water the way town folk read a newspaper.','Nipissing is shallow, so it loses its temper in ten minutes and forgets why in twenty.']}},
   {id:'harold',name:'Harold Kemp',sex:'m',age:66,trade:'retired steamboat engineer',looks:'brass buttons on a faded serge jacket, whittles driftwood paddle-wheels',temper:'whimsical',
    day:[[8,'west-boat','whittles boats'],[12,'west-rack','whittles models'],[14,'west-boat','builds models'],[18,'west-boat','whittles'],[21,'icecabin']],home:'icecabin',
    lines:{
     hello:['Watch this little stern-wheeler! Driftwood blades and rubber band, crosses the wash-tub in four seconds.','Thirty years beside a boiler and I still miss the smell of warm cylinder oil.','Look down in calm water off Frank’s Bay. Deepest hole in the whole lake sits right between those islands.'],
     again:['René chased me out of the dishpan again. No appreciation for marine engineering.','Ida wants her thimble back, though it made a splendid funnel for my little steamer.'],
     evening:['I wind up two models after supper and race them down the rain barrel. Number Three won tonight.'],
     rain:['Best weather for testing hull trim! Every puddle on the sandspit turns into a drydock.'],
     winter:['In winter I carve ice-breakers with copper prows and wait for the April thaw.'],
     known:['Come look! I added a brass rudder pin to Number Four. Turns on a penny now.'],
     trouble:['The orange cat swatted my best side-wheeler clean across the yard. Broke two buckets off the port wheel.','Duncan refuses to lend me his tiny plane for miniature hulls.'],
     about:['Engineered on the old Lake Nipissing packets before the railway took half the passenger trade.','A steam engine never lies to you. If it knocks, you forgot to oil it.']}},
   {id:'bess',name:'Bess Corrigan',sex:'f',age:29,trade:'supply runner',looks:'braided auburn hair, canvas pack-straps scarred into her jacket, strong rower',temper:'sturdy',
    day:[[6,'west-rack','packs skiff'],[10,'front-crates','sorts cargo'],[14,'jetty','tends oars'],[18,'front-crates','packs gear'],[21,'nethouse']],home:'nethouse',
    lines:{
     hello:['Leaving for Westbar Net Camp as soon as the chop lays down. Need anything carried to the west spit?','Two oars, twenty-foot skiff, and a waxed tarpaulin. Beats waiting on a steamer any week.','Keep your gear in the middle of the floorboards if you ride with me. Weight in the bow buries her in a swell.'],
     again:['Rowed over from Red Kilns in fifty minutes against a beam wind. My arms don’t need any gym.','Saw smoke rising off that long island south of us before dawn. Too early for berry-pickers.'],
     evening:['Oars racked, tarp folded dry, blister taped. Ready for five o’clock tide, even if this lake doesn’t have one.'],
     rain:['Oilskin hood up and keep pulling. Rain flattens the chop if the wind drops.'],
     winter:['Once the ice freezes thick I pull a toboggan with a harness right over the same track I row in July.'],
     known:['Good balance stepping off the plank. Most mainlanders rock the boat like a cradle.'],
     trouble:['Saw four armed men hiding in brush on the south channel island near the shoal. Kept rowing and didn’t wave.','Gaspard always forgets one crate until I’m already twenty yards off the jetty.'],
     about:['Started carrying mail and flour between the islands when I was eighteen because my brother got seasick in a puddle.','You learn every rock between Sandy Island and Driftwood by the colour of the water over it.']}}
  ],
  jobs:[
   {id:'pinebar-point.poachers-on-the-shoal',giver:'callum',title:'Net-Cutters on the South Shoal',kind:'bandits',
    offer:'Four armed poachers camped on the long channel island two miles south of our spit have been slashing our gill nets at night. Check our cut marker float down on the beach first, then go clear them off that shoal.',
    ask:'Track and drive off the shoal poachers',
    steps:[
     {do:'find',at:'pinebar-point',x:8,z:20,label:'Examine the cut marker float',text:'Clean knife cuts through tarred linen, and a splinter of red-painted gunwale jammed in the cedar float. They rowed straight south toward the long channel island.',log:'Found red gunwale splinters in the cut net float; the poachers headed south.'},
     {do:'clear',x:2860,z:4480,n:4,grade:2,who:'the shoal poachers',log:'Drove the four armed net-poachers off the southern channel island.'},
     {do:'ask',who:'pinebar-point.callum',text:'Callum claps your shoulder hard enough to rattle your teeth. "Good work! Already told Martha to run the clean linen back out tonight. Take your coin and smoked fish."',log:'Reported the cleared shoal to Skipper Callum.'}
    ],
    reward:{gold:24,whitefish:3,oil:2},after:'Not a cut line since you cleared that island. Even Finn’s sleeping through the night.',changes:{prop:'nets-safe'}},
   {id:'pinebar-point.ice-house-repair',giver:'mikko',title:'Caulk the Mary Bell’s Keel',kind:'build',
    offer:'July sun opened two seams right along the upturned schooner roof of our icehouse. Bring five timber and four wooden pins and patch the deck before our whole winter ice pack melts.',
    ask:'Patch the Mary Bell icehouse roof',
    steps:[
     {do:'mend',good:{wood:5,peg:4},at:'pinebar-point',x:0,z:2,label:'Patch the Mary Bell roof seams',text:'You fit fresh cedar battens over the sun-split strakes and drive the maple pins home. Cold pine air stays locked tight beneath the hull.',log:'Patched the Mary Bell icehouse roof with timber and wooden pins.'},
     {do:'ask',who:'pinebar-point.mikko',text:'Mikko holds a wet thumb to the seam and grins. "Not a breath of warm air getting through. Ice’ll keep clean to October now."',log:'Mikko checked the sealed icehouse roof.'}
    ],
    reward:{gold:16,chowder:2,salve:1},after:'Icehouse is cold as January inside. Stop in anytime you want cool water.',changes:{prop:'schooner-patched'}},
   {id:'pinebar-point.smoked-whitefish-parcel',giver:'gaspard',title:'Whitefish for the Afternoon Scow',kind:'delivery',
    offer:'My boat boy sprained his wrist, and Nora at Narrows Scow Landing across the south channel is waiting on a crate of smoked whitefish before the afternoon wagon pulls out. Carry it across to her?',
    ask:'Carry smoked whitefish to Narrows Scow Landing',
    steps:[
     {do:'carry',parcel:'a crate of smoked whitefish',to:'strait-ferry.nora',text:'Nora checks the ice packing and tosses you a silver tally token. "Still cold! Tell Gaspard he’s saved his skin till Friday."',log:'Delivered the smoked whitefish crate to Nora at Narrows Scow Landing.'}
    ],
    reward:{gold:14,mapletrout:2},after:'Nora sent word by the evening skiff that the fish reached Red Kilns before sunset. Much obliged.'}
  ]
 }
,

 // === 7 CLUSTERS ===
 {id:'pike-rapids-mill',size:'cluster',kind:'Saw & shingle mill',on:'river',
  name:'Pike Rapids Mill',x:-3400,z:-11520,yaw:3.93,r:72,
  text:'A screech of cedar saws beside a bend of the Sturgeon, with fresh shingle bundles stacked higher than the roof eaves.',
  buildings:[
   {id:'mill',type:'mill',x:0,z:12,a:0,name:'Pike Rapids Saw & Shingle',paint:0x6e553e,seed:41,open:true},
   {id:'bunk',type:'bunkhouse',x:-13,z:-4,a:.4,name:'Mill Bunkhouse',paint:0x5b4a3a,seed:42},
   {id:'office',type:'store',x:13,z:-3,a:-.4,name:'Tally Shack',paint:0x6f5a43,seed:43,open:true},
   {id:'stable',type:'stable',x:0,z:-17,a:0,name:'Teamster Barn',paint:0x5e4234,seed:44}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:54,to:[0,70]},
   {type:'woodpile',x:6.5,z:18,a:.15},{type:'woodpile',x:-6.5,z:18,a:-.1},{type:'woodpile',x:-8,z:22,a:.2},{type:'woodpile',x:8.5,z:14,a:-.15},
   {id:'yard-sawhorse',type:'sawhorse',x:-4.8,z:16,a:.3},{type:'cart',x:8.4,z:19.2,a:-.45},
   {id:'yard-crates',type:'crates',x:5,z:15.5,a:.15},{type:'barrels',x:-5.5,z:12,a:0},{type:'trough',x:-6,z:-15,a:0},{type:'hitch',x:-8,z:-15,a:0},
   {type:'lantern',x:-3.5,z:19,a:0},{type:'lantern',x:3.5,z:19,a:0},{type:'sign',x:4.4,z:23.5,a:0,text:'PIKE RAPIDS MILL\nWATCH YOUR FINGERS'},
   {id:'smelt-post',type:'sign',x:-2.8,z:53.5,a:.25,fixed:true,text:'PIKE RAPIDS SMELT RUN\nWATCH THE LANTERN POOL'},
   {id:'smelt-ring',type:'stones',x:-2.4,z:50.8,a:.1,fixed:true},
   {id:'smelt-run',type:'lantern',custom:'smelt-run',days:[46,53],x:0,z:67.2,a:0,fixed:true},
   {id:'smelt-fire',type:'fire',days:[46,53],x:-2.4,z:50.8,a:0,fixed:true},
   {id:'smelt-pan',type:'kettle',days:[46,53],x:-2.4,z:50.8,a:0,fixed:true},
   {id:'smelt-bench',type:'bench',days:[46,53],x:-4.4,z:51.4,a:.45,fixed:true}
  ],
  doings:[
   {id:'smelt-board',do:'ledger',book:'smelt',x:-2.8,z:52.8,fixed:true,label:'Read the Pike Rapids Smelt Board'},
   {id:'dip-smelt',do:'dip',days:[46,53],x:-.4,z:67.2,level:1.25,reach:3.0,fixed:true,label:'Dip the willow smelt net'},
   {id:'eat-smelt',do:'feed',days:[46,53],x:-2.4,z:51.6,fixed:true,label:'Taste pan-fried smelt',sound:'sizzle',
    lines:[
     'Crisp silver smelt rolled in cornmeal and browned in spruce-smoke butter. Worth wet boots on the jetty.',
     'Marta slides three hot fish onto a cedar shingle. “Eat them tails and all while they still hiss.”',
     'Yves grins across the skillet. “Best eating on the Sturgeon, and the river delivers them to our feet.”'
    ]}
  ],
  paths:[[0,58,0,-14,1.8],[-13,-3,13,-3,1.5],[0,10,13,-3,1.4]],
  beasts:[{kind:'horse',x:-7,z:-13,n:2},{kind:'dog',x:4,z:16,n:1}],
  finds:[
   {id:'shingle-bundle',x:7,z:18,y:.9,label:'Check the top shingle bundle',text:'Four fine cedar pins and a tallyman’s chalk stub tucked inside the binding wire.',give:{peg:4,gold:2}}
  ],
  people:[
   {id:'remy',name:'Rémy Bouchard',sex:'m',age:51,craft:'millwright',looks:'sawdust in his eyebrows, leather vest missing two laces, missing half an ear-lobe',temper:'crusty',
    day:[[6,'mill','oils belts'],[12,'bunk','eats'],[13,'mill','runs'],[20,'bunk']],home:'bunk',
    trade:{sells:{wood:2,peg:1},buys:{oil:4,bar:5,maple:5}},
    lines:{
     hello:['Speak up, tabarnac! Circular blade just ate a spruce knot and my left ear is still ringing clear to Callander!','Dry timber or cedar pins? Stack her on your cart before rain swells the grain, c’est pas compliqué.','Bring good axle oil or steel bar and me, I won’t charge you for the sawdust in your hair.'],
     again:['Louise at Cinder Switch claims we short her ten-footers, câlisse! Tell her my saw cuts straighter than her brass rule!','Drive-belts slip every morning till the dew burns off the flywheel, ostie.'],
     evening:['Water gate dropped, blade stopped whining. Loudest silence on the whole Sturgeon River, mon ami.'],
     rain:['Rain keeps roof shingles from catching a chimney spark. Only good thing about a wet Tuesday.'],
     winter:['When the river freezes solid, we grease the mandrel and spend three months fighting over euchre.'],
     known:['You stepped round the drive belt without being warned. Smart traveller.'],
     trouble:['Hemlock spike buried in last week’s boom cost me three saw teeth and half my religion, ostie de crisse!','Gideon McCrae keeps sending young runners down here to touch our millpost for his kettle wager, ciboire!'],
     about:['Built this flume in ’89 when everybody swore the bend was too slow. Turns out a steady mill beats a fast flood.','Never reach across a moving belt for a dropped hat. Buy a new hat.']}},
   {id:'donal',name:'Donal MacKinnon',sex:'m',age:42,trade:'head sawyer',looks:'square jaw, flannel sleeves cut at the elbow, resin-stained palms',temper:'focused',
    day:[[6,'mill','saws'],[11,'yard-sawhorse','splits shingles'],[14,'bunk','eats'],[15,'mill','saws'],[20,'bunk']],home:'bunk',
    lines:{
     hello:['Stand behind the carriage rail, not in front of the sawdust chute.','Every pine log has one good cant in it and three ways to ruin it.','You’re not from the railway scaling office, are you? Good, step in.'],
     again:['Cut forty thousand cedar shingles since Monday. My boots are two inches taller from packed dust.','Kalle’s team dragged up a white pine this morning thick as a barn door.'],
     evening:['Filing teeth by lantern light. A dull blade screams like a wet cat.'],
     rain:['Wet bark gums up the carriage dogs. Slows us down ten boards an hour.'],
     winter:['Cold logs saw clean as butter, except your thumbs go numb by nine.'],
     known:['Still got all ten fingers? Keep them in your pockets near the edger.'],
     trouble:['Baptiste let two waterlogged elm butts slip into the cedar boom. Nearly stalled the whole headrig.','Sylvie won’t let me knock off early till the tally matches Cinder Switch’s order.'],
     about:['Sawed lumber from Muskoka to Sturgeon Falls. Same smell, same noise, better pike in this river.','Listen to the pitch of the blade, not the boss’s watch.']}},
   {id:'baptiste',name:'Baptiste Larose',sex:'m',age:33,trade:'boom-man',looks:'calked boots, red wool toque, twelve-foot pike-pole balanced on one shoulder',temper:'cocky',
    day:[[6,'jetty','herds logs'],[12,'bunk','eats'],[13,'jetty','herds logs'],[19,'bunk']],home:'bunk',
    lines:{
     hello:['Watch the calks, friend! These spikes chew through dry planks faster than beavers.','Want to see a man dance on a wet spruce butt? Toss me a copper and stand back.','River’s running clean today, hardly a snag below the bend.'],
     again:['Donal’s sulking over two elm logs. Tell him a real sawyer cuts whatever floats.','Half the logs in this boom came twenty miles down the Sturgeon without losing their mark.'],
     evening:['Pike-pole racked, boots off by the stove. Feet feel ten pounds lighter at supper.'],
     rain:['Already wet to the waist by eight o’clock. Rain’s just extra company.'],
     winter:['Winter’s for felling up north so I have something to ride come May.'],
     known:['Ha! You didn’t flinch when the boom rolled. Got river legs on you.'],
     trouble:['Snagged a birch canoe paddle in the sorting gap this morning. No boat attached, which makes a man wonder.','The boom chain pin at the far rock is wearing thin.'],
     about:['Rode a timber crib past Cache Bay when I was sixteen and never went back to dry land if I could help it.','A log only rolls when you forget which foot has your weight.']}},
   {id:'sylvie',name:'Sylvie Paquette',sex:'f',age:28,craft:'tally clerk',looks:'ink-spotted cuffs, slate board tucked under her arm, quick amused eyes',temper:'sharp',
    day:[[7,'office','tallies'],[12,'office','keeps'],[17,'mill','checks'],[21,'office']],home:'office',
    trade:{sells:{ink:4,food:2,cloth:4},buys:{wood:2,furs:6,sugar:3}},
    lines:{
     hello:['Every board out of this yard gets a chalk mark and a line in my book. No exceptions for cousins.','Need ink, rations or dry cloth? I keep a shelf for the crew and anybody rowing past.','Racing Gideon’s kettle from Cinder Switch? Tap the corner post and run, I’m not signing your forehead.'],
     again:['Louise and I agree on ninety-nine boards in a hundred. The hundredth keeps us both employed.','Bring me maple sugar or clean furs if you want cash without riding to Brinecourt.'],
     evening:['Columns balanced to the half-inch. Even Rémy couldn’t argue with tonight’s sheet.'],
     rain:['Chalk turns to paste on wet pine. I switch to grease pencil and keep counting.'],
     winter:['In winter I keep accounts for two shanties north of the road. Same arithmetic, colder fingers.'],
     known:['Back again? No short boards hidden under your coat this time, I hope.'],
     trouble:['Gideon’s runners keep frightening Kalle’s horses when they sprint round the stable corner.','Somebody’s been pulling nails out of the landing crib for fishing sinkers.'],
     about:['My brother runs a tug out of Sturgeon Falls, so I know what a boom is worth before the millwright starts bragging.','Numbers never raise their voice, which is why they always win.']}},
   {id:'kalle',name:'Kalle Niemi',sex:'m',age:46,trade:'teamster',looks:'heavy leather reins looped over his forearm, quiet gaze, straw in his jacket seams',temper:'patient',
    day:[[6,'stable','harnesses'],[10,'yard-crates','loads shingles'],[16,'stable','feeds'],[21,'bunk']],home:'bunk',
    lines:{
     hello:['Walk slow behind the bay mare. She kicked a stump-puller last spring and still thinks she won.','Two loads of shingles up to Cinder Switch before sundown if the mud holds.','Good horse remembers every bad root on the trail better than the driver does.'],
     again:['Oats are short this month. My gelding’s started eyeing Sylvie’s straw hat.','Grease the wagon hub every third trip or listen to it complain for six miles.'],
     evening:['Collars hung dry, hooves picked clean of gravel. Best hour of the day.'],
     rain:['Horses hate deerflies more than rain. Quietest drive we get all week.'],
     winter:['Give me a packed snow road and iron runners over August mud any year.'],
     known:['The bay didn’t lay her ears back when you passed. She likes your boots.'],
     trouble:['Last runner from Cinder Switch vaulted my feed-trough racing Gideon’s kettle. Spilled half a bushel.','Need two new singletree pins from Fergus’s forge.'],
     about:['Hauled timber from Port Arthur to Lake Nipissing. Horses are the same everywhere: feed them first, talk second.','A quiet driver gets twice the pull out of half the whip.']}},
   {id:'marta',name:'Marta Lind',sex:'f',age:58,craft:'herbalist',days:[46,53],
    looks:'grey braid pinned under a wool scarf, cornmeal-dusted apron, iron spatula in hand',temper:'calm',
    day:[[6,'smelt-bench','salts pans'],[11,'smelt-fire','fries smelt'],[17,'smelt-fire','tends skillet'],[22,'bunk']],home:'bunk',
    lines:{
     hello:['Walked over from the spruce-gum camp with butter and cornmeal. Step onto the jetty when the silver flashes under the lanterns.','Two minutes with that willow hoop feeds the whole mill crew till midnight.'],
     again:['Don’t dip empty water. Watch the golden pool till the whole shoal rolls bright silver.'],
     evening:['Lanterns bright on black April water and a hot cast-iron pan on the bank. Spring is officially open.'],
     rain:['Smelt don’t care a bit for April rain, and neither does a cast-iron skillet.'],
     winter:['Wait for ice-out in late April and they come right up to the pilings.'],
     known:['Good wrist on that net. Grab a hot smelt off the shingle before Yves finishes the pan.'],
     trouble:['Baptiste keeps swearing he dipped forty in one heave back in ninety-nine. Nobody saw the bucket.'],
     about:['My kettle at the gum camp can wait a week while the river hands out free supper.']}},
   {id:'yves',name:'Yves Gagnon',sex:'m',age:44,trade:'bark & gum gatherer',days:[46,53],
    looks:'oilskin jacket, spare willow dip-net over his shoulder, lantern-warmed grin',temper:'patient',
    day:[[6,'smelt-post','checks lanterns'],[12,'smelt-bench','eats smelt'],[15,'jetty','watches the run'],[22,'bunk']],home:'bunk',
    lines:{
     hello:['Every twelve seconds or so a fresh silver wave packs tight right beneath the lanterns. That is when you drop the hoop.','Left the gum-chisel lean-to for a week. You only get eight nights of this run all year.'],
     again:['Hear them dimpling the surface? When the light turns all silver, heave quick.'],
     evening:['Best watch on the river. Lantern smoke, cold spray, and a frypan ten paces back.'],
     rain:['Ripple hides the small ones, not a thirty-fish surge.'],
     winter:['April thaw brings them up the Sturgeon every year like clockwork.'],
     known:['Saw your last heave from the bank! Check the smelt board by the post.'],
     trouble:['My cousin Louise at Cinder Switch asked for a bucket salted down, and Marta’s pan is eating my profit.'],
     about:['We lash cedar lantern poles to the mill jetty every April; by May only charred stubs stay by the bank.']}}
  ]
 },

 {id:'strait-ferry',size:'cluster',kind:'Ferry landing',on:'shore',
  name:'Narrows Scow Landing',x:3920,z:2680,yaw:3.4,r:108,
  text:'A timber-cribbed scow landing and bluff yard overlooking the channel to Sandy Island, where wagons wait their turn for calm water.',
  buildings:[
   {id:'boathouse',type:'boathouse',x:-10,z:13,a:.35,name:'Scow Winch House',paint:0x4f5d66,seed:45,open:true},
   {id:'house',type:'cabin',x:10,z:10,a:-.35,name:'Toll & Ferry House',paint:0x735940,seed:46,open:true},
   {id:'stable',type:'stable',x:0,z:-8,a:0,name:'Waiting Shed',paint:0x624835,seed:47}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:88,to:[0,106]},
   {type:'raft',x:8,z:92,a:.1},{type:'rowboat',x:-7,z:90,a:-.2},
   {type:'cart',x:-7.5,z:21.5,a:.25},{id:'toll-crates',type:'crates',x:5.5,z:16,a:-.2},{type:'woodpile',x:7.5,z:21,a:.15},
   {type:'trough',x:-6,z:-6,a:0},{type:'hitch',x:-8,z:-6,a:0},
   {id:'bench',type:'bench',x:4.5,z:12,a:-.2},{id:'winch-barrels',type:'barrels',x:-5.5,z:15.5,a:0},
   {type:'lantern',x:-3.8,z:21,a:0},{type:'lantern',x:3.8,z:14,a:0},{type:'lantern',x:2,z:86,a:0},
   {type:'sign',x:4.4,z:24.5,a:.1,text:'NARROWS SCOW\nMAN 2c · HORSE 5c · OX 10c'}
  ],
  paths:[[0,90,0,-6,1.8],[0,-6,20,-76,1.8],[-10,13,10,10,1.5]],
  beasts:[{kind:'cow',x:9,z:-8,n:3},{kind:'horse',x:-7,z:-4,n:1},{kind:'dog',x:7,z:12,n:1}],
  finds:[
   {id:'toll-jar',x:10,z:13,y:.9,label:'Peek inside the bent toll horn',text:'Two bent coppers and a brass baggage tag for Red Kilns.',give:{gold:2}}
  ],
  people:[
   {id:'hamish',name:'Hamish MacLeod',sex:'m',age:58,trade:'ferryman',looks:'grey wool jersey, calloused sweep-hands, canvas cap bleached white by sun',temper:'blunt',
    day:[[6,'jetty','poles scow'],[12,'house','eats'],[13,'jetty','poles scow'],[20,'house']],home:'house',
    lines:{
     hello:['Don’t shout from the top of the bluff. I’m not deaf, I’m waiting for the chop to lay down.','Two coppers a pair of boots, five for a horse, and ten if your ox tries to step over the gunwale.','Sandy Island’s plain to see right across the narrows when the haze lifts.'],
     again:['Nora handles the slate and the arguments. I handle the sweep oar. Fair division.','Owen’s been pacing the waiting shed with three steers since breakfast. Steers hate wet planks.'],
     evening:['Scow chained to the crib ring. After dusk you row yourself or wait for morning.'],
     rain:['South-west gust piles water right into the narrows. Nobody crosses till the whitecaps drop.'],
     winter:['Soon as the channel freezes ten inches thick I put my oars in the rafters and charge two cents to show folk where the pressure crack sits.'],
     known:['You stand in the middle of the deck instead of leaning over the side. Wish more passengers did.'],
     trouble:['The winch pawl snapped a tooth last Friday hauling a loaded lime wagon up the ramp.','Somebody on Sandy Island keeps flashing a lantern at midnight as if I run a night boat.'],
     about:['Poled this flat-bottomed scow across the narrows for fourteen summers. Lost one hat, zero horses.','A scow isn’t pretty, friend, it’s flat. Flat gets the flour across dry.']}},
   {id:'nora',name:'Nora MacLeod',sex:'f',age:25,craft:'toll-keeper',looks:'braided brown hair, tin cashbox on a leather strap, sharp pencil',temper:'tart',
    day:[[7,'house','keeps toll'],[11,'bench','watches'],[15,'house','keeps toll'],[20,'house']],home:'house',
    trade:{sells:{food:2,spitfish:2,oil:3},buys:{whitefish:4,fish:2,berries:2}},
    lines:{
     hello:['Pay at the slate before the ramp. Folks who pay across always left their purse in their other trousers.','If you’re coming off Sandy Island with Gaspard’s smoked whitefish, hand it here before the Kiln wagon leaves!','Yes, a mule counts as a horse. No, sitting on the mule does not make you luggage.'],
     again:['Céleste over at Harrow Cove keeps asking about her Brinecourt salt sack. Tell her it’s on Thursday’s barge.','Father thinks I’m strict with drovers. He never tried collecting toll from a man holding three bull leads.'],
     evening:['Cashbox locked, slate wiped, lantern hung on the crib post for late canoes.'],
     rain:['Paper receipts turn into porridge in rain. I chalk your mark on your coat sleeve instead.'],
     winter:['Winter’s the only season I get to read a whole novel without somebody hollering FERRY!'],
     known:['Exact change! I’d frame those coppers if we didn’t need flour.'],
     trouble:['Gaspard’s whitefish crate is late from Pinebar Point and the Red Kilns driver’s already tapping his whip.','Owen swore his three steers weighed less than two cows. My plank scale proved otherwise.'],
     about:['Been keeping Father’s ferry slate since I was fourteen. Learned more arithmetic from stubborn drovers than from any schoolbook.','You can judge a man’s character in ten seconds by how he talks to a ferry girl.']}},
   {id:'owen',name:'Owen Pritchard',sex:'m',age:47,trade:'cattle drover',looks:'mud-spattered gaiters, ash drover’s stick, red neckerchief',temper:'impatient',
    day:[[6,'stable','minds cattle'],[11,'winch-barrels','coils hawser'],[15,'stable','minds cattle'],[20,'house']],home:'house',
    lines:{
     hello:['Still blowing out there? These three steers have been chewing the shed rail since six.','Nora tried to weigh my brindle bullock like a barrel of pork. That’s an insult to beef.','Market at Red Kilns closes at five and I’ve still got four miles of road after the scow.'],
     again:['Had a steer jump off a Mattawa ferry and swim back to the wrong county. Never lived it down.','Tell Hamish the wind dropped! No, don’t, he’ll only point at a cloud and sit back down.'],
     evening:['Looks like we’re bedding down in the waiting shed tonight. At least the hay’s dry.'],
     rain:['Wet cattle smell like six wet blankets in a closet. Step upwind.'],
     winter:['Drive them over the ice in January with burlap tied round their hooves. Faster than this scow.'],
     known:['Still waiting on calm water, friend. I’ve aged two years on this bench.'],
     trouble:['The red steer broke his nose-ring scratching against the hitching rail.','Nora won’t take a promissory note signed by the butcher in Red Kilns.'],
     about:['Walked cattle down every colonization track south of Lake Nipissing. Bridges are rare and ferrymen are all poets about the wind.','Never stand between a hungry steer and a cabbage patch.']}},
   {id:'celine',name:'Céline Roy',sex:'f',age:32,trade:'mail carrier',looks:'waxed canvas satchel across her chest, laced leather boots, weather-red cheeks',temper:'brisk',
    day:[[7,'house','sorts'],[11,'toll-crates','sorts mail'],[15,'stable','rests'],[20,'house']],home:'house',
    lines:{
     hello:['South-shore post: Driftwood to Red Kilns, and over to Sandy Island whenever Hamish feels charitable, c’est rare!','Got a letter for Harrow Cove? Eliza Pym pays cash on delivery, not promises, pas de niaisage!','My satchel is double-waxed, mon ami. Drops in the lake and floats better than half the boats on this channel, câlisse!'],
     again:['Passed three berry-pickers coming off the channel islands with purple thumbs and two pails of jam, c’est bon ça.','Every settler south of the road writes twice as many letters in November once the crops are in.'],
     evening:['Satchel hung dry by the stove, boots stuffed with newspaper. Twelve miles walked today, ouf!'],
     rain:['Mud between Driftwood and here eats bootheels for breakfast, ostie de boue!'],
     winter:['Snowshoes beat mud any day when it makes cold! Cut straight across the bays instead of following the bends.'],
     known:['You cover ground nearly as fast as I do. Watch the rut west of Red Kilns.'],
     trouble:['A dog at Broken-Axle Halt took a shine to my leather strap and chased me half a mile down the grade, tabarnac!','Postmaster at Red Kilns seals sacks with cheap twine that snaps right on the ferry ramp, crisse!'],
     about:['Took the mail route when my uncle’s knees gave out. Best job on the shore: everybody’s glad to see you unless you’re carrying a tax bill.','Never read the postcards, even when they’re upside down. Well, rarely.']}}
  ]
 },

 {id:'mclennan-clearing',size:'cluster',kind:'Three-generation homestead',on:'bush',
  name:'The McLennan Clearing',x:-2580,z:11900,yaw:0,r:38,
  text:'A stubbornly neat clearing carved deep in the south colonization bush, where three generations of McLennans share one long squared-timber house and a stone-walled pasture.',
  buildings:[
   {id:'house',type:'house',x:0,z:-6,a:0,name:'McLennan Homestead',paint:0x6d523a,seed:48,open:true},
   {id:'barn',type:'barn',x:-13,z:5,a:1.57,name:'Cedar Barn',paint:0x7c3e30,seed:49},
   {id:'sugarshack',type:'sugarshack',x:13,z:6,a:-1.57,name:'Maple Boiling House',paint:0x5e4c3a,seed:50},
   {id:'henhouse',type:'henhouse',x:12,z:-12,a:-.4,name:'Hen Coop',paint:0x72614c,seed:51}
  ],
  props:[
   {type:'well',x:-6.5,z:11,a:0},{id:'garden',type:'garden',x:7,z:13,a:0},
   {id:'fence',type:'fence',x:-9.5,z:19,to:[-3.5,19]},{type:'fence',x:3.5,z:19,to:[9.5,19]},
   {id:'woodpile',type:'woodpile',x:-7.5,z:15.5,a:.15},{type:'cart',x:-5.5,z:13,a:.35},
   {type:'sawhorse',x:-9,z:-10,a:0},{type:'washing',x:10,z:-5,a:.3},{type:'barrels',x:7.5,z:7,a:.2},
   {type:'scarecrow',x:8.5,z:15.5,a:.2},{id:'bench',type:'bench',x:3.2,z:-1,a:0},
   {type:'lantern',x:-3.5,z:18,a:0},{type:'lantern',x:3.5,z:8,a:0},{type:'lantern',x:-2.5,z:-1,a:0},
   {type:'sign',x:4.5,z:22,a:0,text:'MCLENNAN LOT 14\nSHUT THE GATE'},
   {id:'cider-post',type:'sign',x:-4.4,z:7.2,a:.35,text:'MCLENNAN CIDER PRESS\nBRING A MUG'},
   {id:'cider-press',type:'barrels',custom:'cider-press',days:[98,105],x:-3.1,z:10.0,a:.25},
   {id:'cider-table',type:'table',days:[98,105],x:2.6,z:12.6,a:.25}
  ],
  doings:[
   {id:'cider-board',do:'ledger',book:'cider',x:-4.0,z:7.7,label:'Read the McLennan Cider Keg Tally'},
   {id:'turn-press',do:'press',days:[98,105],x:-2.2,z:10.2,reach:2.9,label:'Heave the cider press bar'},
   {id:'drink-cider',do:'feed',days:[98,105],x:-2.7,z:11.3,reach:2.6,label:'Ladle a mug of fresh cider',sound:'plunge',
    lines:[
     'Cold amber Fameuse cider straight off the oak spout, sharp enough to wake your heels, with one wasp flicked off the rim.',
     'Mairi laughs from the porch. “Drink quick before the yellowjackets claim half your tin.”',
     'Caleb raises a thumb. “Wild crabapple gives the bite; Fameuse gives the honey. Best year since ninety-four.”'
    ]}
  ],
  paths:[[0,28,0,-2,1.6],[-11,5,11,6,1.4],[0,-2,10,-10,1.2]],
  beasts:[{kind:'pig',x:-14,z:14,n:3},{kind:'hen',x:12,z:-9,n:6},{kind:'cow',x:-18,z:10,n:2},{kind:'dog',x:0,z:3,n:1}],
  finds:[
   {id:'apple-crock',x:11,z:6,y:.9,label:'Check behind the sap pans',text:'A sealed stoneware jar of maple sugar and two silver pieces saved for winter salt.',give:{sugar:2,gold:2}}
  ],
  people:[
   {id:'alistair',name:'Alistair McLennan',sex:'m',age:81,trade:'homestead elder',looks:'white beard down to his waistcoat buttons, knotted hazel cane, keen grey eyes',temper:'proud',
    day:[[7,'bench','sits'],[12,'house','eats'],[14,'bench','whittles'],[20,'house']],home:'house',
    lines:{
     hello:['Shut the bush gate! Three pigs got into my apple trees last week and walked home drunk on windfalls.','Built the first log room of this house in ’76 when the nearest neighbour was a black bear.','My knees sound like dry hemlock in a windstorm, though my head’s still sharper than Lachlan’s axe.'],
     again:['Moira thinks I don’t know she’s writing the Harrow Cove teacher. I taught her to read, didn’t I?','Willow bark tea’s the only medicine worth swallowing. Keep your town laudanum.'],
     evening:['Listen to the whippoorwills start up along the cedar ridge. Counted seventy calls without a breath once.'],
     rain:['Left knee calls rain twelve hours ahead of the sky. Right knee calls snow. Between them I’m an almanac.'],
     winter:['Put four feet of snow against the sill and the old squared logs stay warm till dawn.'],
     known:['Good, you remembered the gate latch. Come sit on the bench a spell.'],
     trouble:['Moira’s too bright to pluck geese forever. Still, who helps Mairi and tends my bad knees if she leaves?','If somebody brought proper willow tea and found a decent winter hand, maybe I’d stop grumbling.'],
     about:['Came out of Argyll with a chest of oatmeal and two iron wedges. Everything else you see grew out of this dirt.','Three generations under one shingle roof means nobody ever gets the last word, except me.']}},
   {id:'lachlan',name:'Lachlan McLennan',sex:'m',age:52,trade:'settler farmer',looks:'sun-darkened neck, heavy leather braces, stone dust across his knees',temper:'stubborn',
    day:[[6,'barn','chores'],[10,'sugarshack','chops'],[16,'barn','mends'],[21,'house']],home:'house',
    lines:{
     hello:['Grab a stone crossing the yard. We’ve pulled four thousand and the soil still breeds fresh ones in spring.','If you came up the south track from the grafted apples, tell me if the wind took another branch.','Hard work clears a lot; stubbornness keeps it cleared.'],
     again:['Father built the house, I cleared pasture, and Gavin wants to chase mink all November instead of cutting wood.','Eero builds the straightest cedar rail fence I’ve ever seen, even if he only speaks twelve words a day.'],
     evening:['Sixteen cords stacked against the barn wall. Four more and winter can do its worst.'],
     rain:['Rain washes the turnip rows clean and turns my bush trail into grease.'],
     winter:['In winter we haul maple logs to the road on runners and trade sugar for nails.'],
     known:['You’ve got steady boots for bush trails. Most town folk get turned round past the ridge.'],
     trouble:['With Father’s knees bad and Gavin trapping, we’re short two hands if Moira moves to Harrow Cove.','Pigs dug right under the south rail again.'],
     about:['Forty acres cleared with our own backs, not a dollar owed to the land company.','You don’t leave a clearing you bled over just because the road ended six miles north.']}},
   {id:'mairi',name:'Mairi McLennan',sex:'f',age:49,craft:'homestead wife',looks:'pinned auburn hair greying at the temples, linen apron, ledger tucked on the kitchen shelf',temper:'practical',
    day:[[5,'house','bakes'],[10,'henhouse','gathers'],[14,'house','sews'],[21,'house']],home:'house',
    trade:{sells:{bannock:2,oatcakes:3,sugar:3,food:2},buys:{cloth:4,willowtea:3,oil:3}},
    lines:{
     hello:['Step inside and warm your hands. Kettle’s always on the back ring for anyone who walked this far off the road.','Fresh maple oatcakes and bannock if your pack’s light. I trade fair for cloth or lamp oil.','Don’t let Alistair pretend he’s cross about Moira. He’s proud enough to burst, he just hates change.'],
     again:['Six hens laying steady and one rooster who thinks sunrise is four o’clock.','Bring me good willow tea for Alistair’s knees and I’ll bake you a double tin of oatcakes.'],
     evening:['Darning wool socks by the range. Three generations means twelve pairs of heels every week.'],
     rain:['Good day to boil maple vinegar and let the men complain about mud outside.'],
     winter:['Root cellar’s packed with turnips, salt pork and dried apples. We don’t starve when the drifts close the track.'],
     known:['Sit down, I put an extra cup on the shelf when the dog barked your walk.'],
     trouble:['Moira’s torn between Clara’s school at Harrow Cove and Alistair’s bad knees. Someone needs to talk sense.','Fox took a pullet right off the coop step at dawn.'],
     about:['Married Lachlan at nineteen and walked in here on a blazed trail carrying a copper pot on my hip. Still use that pot every day.','A family survives the bush by laughing before anyone starts shouting.']}},
   {id:'moira',name:'Moira McLennan',sex:'f',age:23,trade:'aspiring teacher',looks:'dark braid, ink-smudged thumb, worn primer tucked in her apron pocket',temper:'earnest',
    day:[[7,'house','reads'],[11,'garden','weeds'],[15,'bench','talks'],[21,'house']],home:'house',
    lines:{
     hello:['You came down from the colonization road? Did you pass Section 3 School at Harrow Cove?','I taught Gavin and three neighbours’ kids their letters on our kitchen table with charcoal on shingles.','Grandfather growls at Harrow Cove, then slips two silver shillings into my primer when he thinks I’m asleep.'],
     again:['Clara Vance offered me the winter assistant desk if I can come before snow falls.','I’d never leave Grandfather without proper willow tea and help for the winter wood.'],
     evening:['Practising long division by tallow dip. Half the bush children down here never see a slate till they’re twelve.'],
     rain:['Rain keeps everyone indoors, which is the only time Gavin sits still long enough to read a chapter.'],
     winter:['Sometimes I wonder if a winter school right inside our cedar barn would reach children who can’t walk six miles to the cove.'],
     known:['Thank you for listening without telling me a girl belongs by the butter churn.'],
     trouble:['Alistair’s knees hurt and Clara needs an answer. Bring willow tea, see Clara at Harrow Cove, help me choose.','I can’t split myself in two, though Mother jokes I’ve tried.'],
     about:['Read every book in our crate twice, including an 1874 Almanac and a treatise on sheep rot.','There’s nothing wrong with bush children’s heads, they just lack slates and dry shoes.']}},
   {id:'gavin',name:'Gavin McLennan',sex:'m',age:19,craft:'young trapper',looks:'woollen cap, fox-tail tied to his belt, mud up to his shins',temper:'restless',
    day:[[6,'barn','checks traps'],[11,'woodpile','splits'],[16,'sugarshack','skins'],[21,'house']],home:'house',
    trade:{sells:{furs:5,hide:4,meat:3},buys:{snare:3,ammo:2,food:2}},
    lines:{
     hello:['Watch your step by the barn corner, I’ve got two wolf snares oiled and drying on the rail.','Need furs, deer hide or fresh game meat? Saves me hauling them to Eliza Pym.','Seen any big wolf tracks north of the cedar maze? Old grey male’s been shadowing our bush trail.'],
     again:['Father says trapping’s laziness compared to pulling stumps. Funny how my mink skins paid for his new harness.','Tell Florent over at Hemlock Trapline his wolverine hasn’t wandered this far east yet.'],
     evening:['Stretching pelts on cedar boards while Grandfather tells stories about wolves in ’79.'],
     rain:['Best weather to walk a trapline. Rain washes your scent right off the brush.'],
     winter:['Soon as the swamps freeze I’m running a twelve-mile loop out past the survey pyramid.'],
     known:['You move quiet through timber. Most road folk sound like a runaway milk-cart.'],
     trouble:['Someone walked my west trapline and sprung three deadfalls with pinecones. Funny till a wolf takes our calf.','Moira wants me to practise spelling "concession" ten times before supper.'],
     about:['Know every beaver pond and deer yard between here and Dokis point without looking at a compass.','I’ll farm when I’m fifty. Right now my legs want timber.']}},
   {id:'eero',name:'Eero Laine',sex:'m',age:37,trade:'hired fencer',looks:'rawboned build, split-cedar slivers on his wool sleeves, calm blue eyes',temper:'laconic',
    day:[[6,'fence','splits rails'],[12,'house','eats'],[13,'fence','lays rails'],[20,'barn']],home:'barn',
    lines:{
     hello:['Cedar splits true if you read the twist first. Hit it blind and you make firewood.','Sixteen rods of snake-fence laid since Monday. Holds pigs, stops cattle, needs zero wire.','Mairi’s oatcakes are worth two dollars a week on their own.'],
     again:['Somebody built a whole zig-zag fence maze west of here around a single boulder. Good joinery, odd hobby.','Lachlan works hard. Talks twice as much as he needs to, though.'],
     evening:['Wedge wiped clean, maul propped dry. Sit by the barn door and watch the bats.'],
     rain:['Wet cedar’s slick on the knee. Slow down one beat and keep your shins whole.'],
     winter:['In winter I go north to the tie camps if the homestead doesn’t need an extra axe.'],
     known:['Good gate latch you shut. Saves me chasing three pigs through the turnips.'],
     trouble:['My iron splitting wedge cracked a corner on a frozen hemlock knot. Need a fresh one from Agnes Baird.','Pigs found the one low rail in the whole clearing inside twenty minutes.'],
     about:['Built fences from Parry Sound to Sturgeon Falls. A good rail fence outlasts the man who split it.','Straight rails, honest food, quiet nights. No complaint.']}},
   {id:'caleb',name:'Caleb Braddock',sex:'m',age:63,craft:'orchardist',days:[98,105],
    looks:'apple-stained cuffs, wool waistcoat unbuttoned for work, basket of Fameuse at his boot',temper:'warm',
    day:[[6,'cider-press','loads apples'],[12,'cider-table','pours cider'],[15,'cider-press','turns the press'],[20,'house']],home:'house',
    lines:{
     hello:['Hauled four baskets of my grafted Fameuse up the south track before dew dried. Put your shoulder to the oak bar!','Four good turns of the screw fill a whole jug, and every mug tastes better than town ale.'],
     again:['Watch the yellowjackets round the spout. They have better noses for ripe fruit than the pigs do.'],
     evening:['Sticky palms, full barrels, and maples turning copper all round the clearing. Proper September.'],
     rain:['Cool September shower slows the wasps down and keeps the cider sweet in the tub.'],
     winter:['By January every jug we press this week will put hair on Lachlan’s chest.'],
     known:['Good lean on that lever! Check the keg tally by the post to see where the clearing stands.'],
     trouble:['Oswald insists the press sits an eighth of an inch off level. He wants to wedge it with a cedar rail.'],
     about:['Three hundred paces south through the spruce to my trees, and straight into the McLennan oak crib every autumn.']}},
   {id:'oswald',name:'Oswald Kettlewell',sex:'m',age:69,craft:'stone fencer',days:[98,105],
    looks:'chalk stub behind his ear, rolled shirtsleeves, cider-sweetened white whiskers',temper:'stubborn',
    day:[[6,'cider-post','chalks tally'],[11,'cider-press','checks beam'],[15,'cider-table','drinks cider'],[20,'barn']],home:'barn',
    lines:{
     hello:['Left my pink boulder under lock and rail for the week. A man has to drink cider once a year or turn to granite himself.','Put your back into that oak turn-bar! Four quarter-turns make a jug.'],
     again:['Told Eero those mortised uprights are good work, nearly as square as my spiral fence.'],
     evening:['Sweet apple pomace smells better than pine pitch, and Alistair’s fiddle comes out after supper.'],
     rain:['Rain washes the wasps off the apple crates. Best pressing weather you can ask for.'],
     winter:['A sealed oak jug of McLennan cider makes a February storm almost polite.'],
     known:['You pull steady on the bar. Better help than the pigs, who only show up for the mash.'],
     trouble:['Two yellowjackets tried to inspect my waistcoat pocket. Told them to wait their turn.'],
     about:['Walked over from the cedar maze to lend a shoulder and chalk the keg tally.']}}
  ],
  jobs:[
   {id:'mclennan-clearing.three-generations',giver:'moira',title:'Two Desks for One Teacher',kind:'collection',
    offer:'Clara Vance offered me the winter school desk six miles north at Harrow Cove, while Grandfather’s knees are too stiff to manage winter without help. Bring Grandfather two willow bark tea first, then speak with Clara at Harrow Cove so we can settle what’s right.',
    ask:'Help Moira settle the winter school',
    steps:[
     {do:'bring',good:'willowtea',n:2,to:'mclennan-clearing.alistair',text:'Alistair sniffs the warm willow bark tea and grunts with reluctant approval. "Proper bitter, not town sugar-water. Tell Moira I’m not made of straw, whatever she thinks."',log:'Brought two willow bark tea to Grandfather Alistair.'},
     {do:'ask',who:'harrow-cove.clara',text:'Clara clasps her hands. "I’d love Moira beside me at Section 3, truly. Still, if she opened a winter bush-school in their barn, I’d gladly send her half my spare slates and primers. Let her choose with a clear heart."',log:'Clara offered either the Harrow Cove desk or spare slates for a barn bush-school.'},
     {do:'choose',text:'You return to the McLennan Clearing with Clara’s offer. Both Moira and Alistair look to you.',options:[
      {say:'Urge Moira to take the Harrow Cove desk and hire Gus’s cousin from Redpine Fallers for winter wood',then:[{do:'ask',who:'mclennan-clearing.moira',text:'Moira’s eyes brighten. "Grandfather already nodded when I mentioned hiring a winter chopper! I’ll pack my primer tonight. Take this maple sugar and coin, friend."',log:'Moira accepted the Harrow Cove schoolhouse post; Alistair agreed to hire winter help.'}],end:'town-school'},
      {say:'Back a winter bush-school in the McLennan cedar barn with Clara’s spare slates',then:[{do:'ask',who:'mclennan-clearing.moira',text:'Moira laughs aloud. "A barn full of cedar benches and six bush families who never had a teacher! Grandfather’s already sweeping the loft. Here, take our thanks."',log:'Moira decided to open a winter bush-school right inside the McLennan barn.'}],end:'barn-school'}
     ]}
    ],
    reward:{gold:18,sugar:2,oatcakes:2},after:'Every child on the south track is arguing over who gets the front slate. Grandfather sits in the back row pretending he’s only keeping the stove.',changes:{prop:'school-bench'}}
  ]
 },

 {id:'concession-six-camp',size:'cluster',kind:'Crown survey camp',on:'road',
  name:'Concession Six Camp',x:5240,z:-13640,yaw:-2.82,r:36,
  text:'A crisp canvas drafting tent and instrument hut pitched just off the north road above Nipissing’s boundary, bristling with red-and-white sighting poles.',
  buildings:[
   {id:'draft',type:'bigtent',x:0,z:-2,a:0,name:'Crown Drafting Tent',paint:0xd8ccb2,seed:52,open:true},
   {id:'cook',type:'cookhouse',x:-11,z:6,a:1.2,name:'Survey Mess',paint:0x6d5842,seed:53},
   {id:'hut',type:'hut',x:11,z:6,a:-1.2,name:'Chain & Transit Shed',paint:0x584c3e,seed:54}
  ],
  props:[
   {type:'telescope',x:4.5,z:11,a:.4},{id:'table',type:'table',x:-5,z:12,a:0},{type:'bench',x:-5,z:14,a:0},
   {id:'fire',type:'fire',x:-7.5,z:15,a:0},{type:'crates',x:5.5,z:14,a:.2},{type:'barrels',x:7,z:11,a:0},
   {id:'woodpile',type:'woodpile',x:-8.5,z:18,a:.15},{type:'flag',x:-4.5,z:17,a:0},
   {type:'lantern',x:-3.5,z:17.5,a:0},{type:'lantern',x:4.2,z:15.5,a:0},{type:'lantern',x:2,z:4,a:0},
   {type:'sign',x:4.5,z:20,a:0,text:'CROWN LAND SURVEY\nDO NOT MOVE THE STAKE'}
  ],
  paths:[[0,36,0,0,1.6],[-10,6,10,6,1.4]],
  beasts:[{kind:'horse',x:13,z:-6,n:1}],
  finds:[
   {id:'brass-plumb',x:10,z:8,y:.8,label:'Inspect the spare instrument box',text:'A small vial of waterproof India ink and two survey tokens.',give:{ink:1,gold:2}}
  ],
  people:[
   {id:'arthur',name:'Arthur Sterling',sex:'m',age:49,trade:'chief surveyor',looks:'trimmed grey moustache, brass-buttoned Norfolk jacket, callipers protruding from his pocket',temper:'obsessive',
    day:[[7,'draft','calculates'],[10,'hut','checks transit'],[14,'draft','plots'],[21,'draft']],home:'draft',
    lines:{
     hello:['Mind the wooden hub by your left heel. Took three days in a cedar bog to set that point.','Four inches! My Concession Six survey missed closing by four inches, and Toronto will mock me for years.','Been out to Iron Island? I bet magnetite there drags every needle on this shore two degrees off true north.'],
     again:['Re-chained two miles twice in rain. My chain’s dead true; the lake itself is lying to my compass.','Edwin drew a lovely little spruce tree in the margin of my plat. I nearly fainted.'],
     evening:['Checking star-sights on Polaris once the clouds part. Stars don’t care about iron deposits.'],
     rain:['Water on a brass vernier makes every six look like an eight. Infuriating.'],
     winter:['Frozen swamps are a surveyor’s paradise. Straight lines across muskeg that would drown a horse in July.'],
     known:['Good, you walked around the tripod legs. You’d make a better rodman than half my crew.'],
     trouble:['Toronto won’t sign my book till I prove Iron Island bent my needle. Check the dig, test the rock, bring ore.','Lucian claims the error came from a beaver chewing his range pole. Nonsense.'],
     about:['Surveyed twelve townships between Ottawa and Sudbury. Every farmer thinks his fence is straight until my transit says otherwise.','A map is a promise made in ink. Four inches of lie is four inches too many.']}},
   {id:'lucian',name:'Lucian Vachon',sex:'m',age:31,trade:'head chainman',looks:'sixty-six-foot steel chain coiled over his shoulder, torn flannel sleeves, wry grin',temper:'wry',
    day:[[6,'hut','oils chain'],[10,'table','logs'],[15,'draft','reports'],[20,'hut']],home:'hut',
    lines:{
     hello:['Sixty-six feet, one hundred links, and I’ve dragged every single link through alder tangles and hornet nests.','Chief Sterling’s pacing holes in the tent canvas over four inches. That’s half the width of my boot!','Keep clear of the reserve line south of here. We stopped our stakes a hundred yards short and left it plain.'],
     again:['Told Arthur a beaver gnawed my sighting pole. He didn’t laugh, just wrote "rodent interference" in pencil.','Pat can chop a clean sight-line through eight-inch birch faster than I can unroll the chain.'],
     evening:['Coiling steel links in oil rag so they don’t rust solid overnight.'],
     rain:['Wet steel chain freezes your fingers in May and shocks you in a lightning storm.'],
     winter:['Snowshoes and a sixty-six-foot chain make you walk like a wounded duck, though the lines go straight.'],
     known:['Watch the brass stake, Arthur’s peering out through the tent flap!'],
     trouble:['Lost two iron tally pins in deep moss yesterday. If Arthur notices, I’m back in the bog with a rake.','Blind-line crew south of the lake sent word they’re out of tea and swearing in two languages.'],
     about:['Started as an axeman at eighteen, moved up to head chainman when I proved I could count past ten without taking my boots off.','Every concession road in Ontario started as two sweaty men pulling a wire through spruce.']}},
   {id:'pat',name:'Pat Gallagher',sex:'m',age:36,trade:'axeman & blazeman',looks:'rolled cuffs, broadaxe nicked twice, red wool shirt faded at the shoulders',temper:'boisterous',
    day:[[6,'woodpile','sharpens'],[10,'hut','cuts stakes'],[15,'cook','jokes'],[21,'hut']],home:'hut',
    lines:{
     hello:['Give me a sighting flag and a sharp axe and I’ll cut you a lane straight as a rifle barrel!','Blazed four hundred trees this month. Every spruce between Salt and Rook knows my initials.','Watch your toes round the stake pile, I point them sharp enough to pin a badger.'],
     again:['Arthur lectured me twenty minutes for trimming a birch two inches off line. Next time I’ll bring scissors.','Martha’s salt pork and beans keep me swinging till dusk.'],
     evening:['Stoning the bevel till you could shave off it. Good axe makes a short day.'],
     rain:['Rain washes the blackflies off my neck. I’ll take wet boots over swollen ears.'],
     winter:['Cold birch snaps clean in three blows. Half the work of August timber.'],
     known:['Still dodging Arthur’s tripod? Smart move, he guards that brass like crown jewels.'],
     trouble:['Left my best honing stone on a stump when a black bear strolled past. Didn’t argue over ownership.','Edwin keeps asking me to cut him straight hazel twigs for charcoal pencils.'],
     about:['Cut sight-lines for the railway before joining Crown Lands. Railway bosses swear louder, surveyors write smaller.','An axeman sees Ontario one tree trunk at a time.']}},
   {id:'martha-k',name:'Martha Kelly',sex:'f',age:44,craft:'camp cook',looks:'sooty canvas apron, tin whistle around her neck for dinner call, calm dark eyes',temper:'dry',
    day:[[5,'cook','fires'],[11,'cook','serves'],[16,'fire','bakes'],[21,'cook']],home:'cook',
    trade:{sells:{peasoup:3,bannock:2,roast:2},buys:{meat:4,berries:2,grain:3}},
    lines:{
     hello:['Dinner’s when I blow the whistle, not when Chief Sterling finishes his decimal places.','Hot roast game and bannock if you’re walking the Rookhaven road. Cash or fresh meat.','Keep your muddy satchel off my flour barrel.'],
     again:['Four men eat like eight after chaining six miles of spruce swamp.','Edwin sketches my tin teapot whenever he thinks I’m not looking.'],
     evening:['Sourdough starter tucked under a warm blanket beside the coals. Only thing in this camp that behaves itself.'],
     rain:['Try keeping baking coals steady under a dripping canvas fly. I deserve a medal from Toronto.'],
     winter:['In winter I bake pies hard enough to use as snowshoes till they thaw by the stove.'],
     known:['Brought an appetite? Good, there’s extra broth in the iron kettle.'],
     trouble:['A red squirrel chewed right through my raisin sack while the crew was measuring four inches of thin air.','Running low on clean salt pork till the supply cart comes east from Brinecourt.'],
     about:['Cooked for three survey parties and one railway bridge gang. Surveyors complain less about beans and more about ink blots.','Feed a man hot bread and he’ll chain straight through a hailstorm.']}},
   {id:'edwin',name:'Edwin Pike',sex:'m',age:22,trade:'draftsman',looks:'spectacles smudged with graphite, ink-stained fingers, rolled linen maps under his arm',temper:'whimsical',
    day:[[7,'draft','inks'],[12,'cook','eats'],[13,'table','sketches'],[21,'draft']],home:'draft',
    lines:{
     hello:['Careful near the drafting board, the blue wash on Nipissing’s shoreline is still wet!','I drew one tiny loon on Township Sheet 4 and Mr. Sterling lectured me twelve minutes on sober maps.','If you ever see a waterfall or odd stone off the road, tell me so I can sneak a note in the margin.'],
     again:['Four inches on a five-mile line is thinner than my finest crow-quill nib. Don’t tell Arthur I said so.','I’d love to meet that Toronto painter camping out in the southern islands.'],
     evening:['Cleaning ruling pens with linen rag. One dried crust of ink ruins a whole morning’s lines.'],
     rain:['Damp linen stretches a sixteenth of an inch. Arthur blames the paper; I blame August.'],
     winter:['I prefer drafting indoors in Ottawa come January, though I’d miss Martha’s bannock.'],
     known:['Back from the bush? Tell me one good landmark I haven’t inked yet!'],
     trouble:['Dropped my best brass divider into the brush beside the road and Lucian’s afraid to tell Arthur.','India ink thickens whenever the night wind drops below fifty.'],
     about:['Trained in an architect’s office in Kingston, then signed up with Crown Lands to see the real trees instead of drawing chimneys.','Every empty white space on a map is just somewhere nobody’s sat down for lunch yet.']}}
  ],
  jobs:[
   {id:'concession-six-camp.four-inch-error',giver:'arthur',title:'The Four-Inch Drift',kind:'mystery',
    offer:'My Concession Six survey line missed closing by four inches, and Toronto will roast me unless I prove why. I suspect magnetic rock on Iron Island pulled my compass needle. Talk to the prospectors at Iron Flank Dig, inspect their compass boulder, and bring me two iron ore samples.',
    ask:'Investigate the Iron Island compass drift',
    steps:[
     {do:'ask',who:'iron-flank-dig.garrett',text:'Garrett chuckles and holds out his pocket compass; the needle swings wildly toward the east ridge. "Tell your surveyor to walk down to the red hematite boulder on our east shore. Pulls a needle thirty degrees clean off north!"',log:'Garrett confirmed strong magnetic pull from the east-shore hematite boulder on Iron Island.'},
     {do:'find',at:'compass-boulder',x:0,z:0,label:'Test your bearing against the magnetic boulder',text:'Your compass needle snaps straight toward the dark red ironstone seam and sticks fast. Arthur’s four-inch drift is no arithmetic mistake.',log:'Verified fierce magnetic deflection at the Compass Boulder on Iron Island.'},
     {do:'bring',good:'ore',n:2,to:'concession-six-camp.arthur',text:'Arthur waves his pocket compass over the ore chips and watches the needle leap sideways. "Magnificent! Magnetic declination from Iron Island carbonatite! Toronto can eat their red pencil!"',log:'Delivered two iron ore proof samples to Chief Surveyor Sterling.'}
    ],
    reward:{gold:20,ink:2,cordial:1},after:'Filed a twelve-page appendix on Iron Island’s magnetic pull. Even let Edwin draw a tiny compass rose in the corner.',changes:{prop:'compass-note'}}
  ]
 },

 {id:'st-jude-clearing',size:'cluster',kind:'Oversized bush church',on:'road',
  name:'St. Jude in the Stumps',x:-9320,z:2240,yaw:0.22,r:44,
  text:'A cavernous white-clapboard chapel built to seat three hundred railway settlers on a colonization road that only ever drew fourteen families.',
  buildings:[
   {id:'chapel',type:'chapel',x:0,z:-4,a:0,name:'St. Jude’s Church',paint:0xdfd8c8,seed:55,open:true},
   {id:'rectory',type:'cabin',x:-12,z:7,a:.55,name:'The Little Rectory',paint:0x6d5c4c,seed:56},
   {id:'shed',type:'stable',x:12,z:6,a:-.55,name:'Forty-Horse Hitching Shed',paint:0x5b4c3d,seed:57}
  ],
  props:[
   {id:'bench',type:'bench',x:-4.5,z:9,a:.2},{type:'bench',x:4.5,z:9,a:-.2},{type:'well',x:-8,z:16,a:0},
   {type:'fence',x:-9.5,z:20,to:[-3.5,20]},{type:'fence',x:3.5,z:20,to:[9.5,20]},
   {type:'hitch',x:8.5,z:14,a:0},{type:'trough',x:7,z:16,a:0},{type:'woodpile',x:-8,z:12,a:.1},
   {type:'cart',x:5.8,z:12.2,a:-.3},{type:'lantern',x:-3.5,z:18,a:0},{type:'lantern',x:3.5,z:18,a:0},{type:'lantern',x:3,z:5,a:0},
   {type:'sign',x:4.4,z:23.2,a:0,text:'ST. JUDE’S CHAPEL\nSEATS 300 · ROOM IN BACK'}
  ],
  paths:[[0,44,0,0,1.8],[-11,7,11,6,1.4]],
  beasts:[{kind:'cat',x:2,z:3,n:1}],
  finds:[
   {id:'hymnal-box',x:3,z:0,y:.9,label:'Check the unused pew-rent box',text:'A faded seating chart for three hundred souls and two tarnished coins from 1893.',give:{gold:2}}
  ],
  people:[
   {id:'pastor',name:'Finlay McAllister',sex:'m',age:62,trade:'parish minister',looks:'threadbare black coat brushed spotless, tall silver hair, booming voice used to empty rafters',temper:'steadfast',
    day:[[7,'rectory','writes'],[11,'bench','greets'],[14,'chapel','prays'],[17,'bench','greets'],[21,'rectory']],home:'rectory',
    lines:{
     hello:['Step inside! Take any of the forty pews, though the third row on the left doesn’t creak during long sermons.','They promised the railway by our gate in ’89. Built for three hundred; got fourteen families and grand echoes.','If Flora MacRae walks from Harrow Cove, don’t let her climb the belfry ladder to dust the louvers.'],
     again:['Twelve souls last Sunday, plus one red hound who joined in on the third hymn. Better turnout than April.','Silvio’s been tuning the reed organ for eight months now. I suspect he never intends to leave.'],
     evening:['I still ring the bell at seven every evening. Carries four miles down the road so lonely clearings know the hour.'],
     rain:['Rain on a roof this big sounds like the Jordan in flood. Makes a short sermon very popular.'],
     winter:['We huddle all fourteen parishioners round the single box-stove at the front and pretend the back thirty pews are for angels.'],
     known:['Welcome back, friend. Still plenty of good seats near the stove.'],
     trouble:['Our hitching shed fits forty teams and houses one stray tabby. Still needs two roof shakes before frost.','Barnaby’s hearing’s gone so soft he rings the bell twenty times because he can’t hear the first twelve.'],
     about:['The committee in Toronto sent blueprints for a town parish and never came back to see the stumps.','A small flock in a grand room learns to sing twice as loud.']}},
   {id:'sexton',name:'Barnaby Holt',sex:'m',age:70,trade:'deaf sexton',looks:'cupped hand behind his right ear, wool waistcoat buttoned crooked, iron keyring at his belt',temper:'cheerful',
    day:[[6,'chapel','sweeps'],[11,'shed','tidies'],[16,'chapel','rings bell'],[20,'rectory']],home:'rectory',
    lines:{
     hello:['Eh? Speak toward my good ear, the bell took the other one back in ’92!','Forty pews swept, zero footprints! Easiest church in Ontario to keep tidy!','Saw a boy from Broken-Axle Halt ducking past the stump-puller at dawn with something shiny in his coat!'],
     again:['Flora MacRae comes every Thursday and tells me I missed the corners. I nod and hand her a rag!','Forty stalls in the hitching shed and not one horse to muck out! Best job I ever held!'],
     evening:['Sixteen pulls on the rope, or maybe twenty! I count by the ache in my shoulders!'],
     rain:['Can’t hear the rain on the roof, only see the buckets filling!'],
     winter:['I shovel a path wide enough for a bishop’s carriage, just in case one turns off the colonization road!'],
     known:['Ha! You’ve a clear voice, heard every second word!'],
     trouble:['Lost my tin of pew-wax behind the organ bench. Mind you, with only three rows sat in, nobody’s noticed!','The stray cat sleeps right on the collection plate whenever it’s sunny.'],
     about:['Worked a quarry near Kingston till a blast dulled my ears, then came north for quiet. Found the quietest church in the province!','A big empty room keeps a man honest, nowhere to hide a broom.']}},
   {id:'silvio',name:'Silvio Moretti',sex:'m',age:43,trade:'organ-tuner',looks:'velvet collar frayed at the edge, tuning fork hanging from his lapel, long pale fingers',temper:'rapt',
    day:[[8,'chapel','tunes'],[13,'rectory','eats'],[14,'chapel','plays'],[21,'rectory']],home:'rectory',
    lines:{
     hello:['Shh! Hear that F-sharp hang four seconds in the rafters! You can’t buy acoustics like this in Montreal!','Came two days in October to mend three reeds. Heard the nave answer back, and forgot my train ticket.','Empty pews absorb nothing. Every chord rings like a cathedral in Milan!'],
     again:['Pastor Finlay asked when the organ will be finished. I told him perfection takes at least another summer.','If the congregation ever grows past thirty, all their wool coats will ruin my upper register.'],
     evening:['Wait till dusk when the wind drops. One soft pedal note shakes the dust off the window sills.'],
     rain:['Damp swells the cedar bellows slightly, warming the tone by a quarter-breath.'],
     winter:['Cold reeds go sharp, so I play Bach with mittens cut at the knuckles.'],
     known:['Sit in the twentieth pew and tell me if the bass reed still buzzes. No? Brava!'],
     trouble:['A mouse built a winter nest inside the low C pipe. Gave the Christmas hymn a rather startled squeak.','Miriam refuses to let me wax the floor because she says Flora will slip.'],
     about:['Tuned parlour organs all the way from Hamilton to North Bay. Never found a room built so gloriously out of proportion.','Sometimes a mistake in brick and timber turns into a gift for music.']}},
   {id:'miriam',name:'Miriam Shaw',sex:'f',age:56,craft:'quilt-maker & caretaker',looks:'patchwork shawl, pincushion strapped to her wrist, dry sideways smile',temper:'dry',
    day:[[7,'rectory','sews'],[11,'chapel','airs cushions'],[16,'bench','knits'],[20,'rectory']],home:'rectory',
    trade:{sells:{cloth:4,dressing:3},buys:{berries:2,yarrow:2,sugar:3}},
    lines:{
     hello:['Sewed forty crimson pew cushions in ’90 and thirty-six of them have never met a pair of trousers.','Need clean linen or cloth dressing? I’ve bolts left over from the parish bazaar that drew six people.','Don’t let Silvio catch you wearing a heavy coat inside; he claims wool spoils his echoes.'],
     again:['Flora MacRae and I argue hymn tempos every Thursday, then share tea and gossip about Harrow Cove.','Bring me fresh yarrow or blueberries and I’ll trade clean bandages.'],
     evening:['Folding the altar cloth before dusk. Moth-balls are my biggest parish expense.'],
     rain:['Damp brings out the smell of fresh white pine in the rafters. Still smells like a brand-new barn.'],
     winter:['I stitched six spare pew cushions into horse blankets for the settlers. Pastor Finlay pretended not to recognize the red tassels.'],
     known:['Good, you didn’t sit on the dusty end of the back row.'],
     trouble:['Barnaby’s bell-pull frayed clean through on Sunday and sent him backwards into the umbrella stand.','Somebody’s been grazing sheep right up to the front steps.'],
     about:['My late husband built the pulpit from one clear basswood trunk. Too fine to leave to the spiders.','Somebody has to keep the moths out till the town catches up with the church.']}}
  ]
 },

 {id:'section-fourteen',size:'cluster',kind:'Railway section yard',on:'road',
  name:'Section Fourteen Yard',x:6920,z:-14200,yaw:-2.82,r:36,
  text:'A crisp railway tool shed, handcar track and water pump stand along the eastern north-shore grade, smelling of pine ties and blue cold-weather rail grease.',
  buildings:[
   {id:'depot',type:'depot',x:0,z:-2,a:0,name:'Section 14 Tool Shed',paint:0x76372d,seed:58,open:true},
   {id:'house',type:'cabin',x:-11,z:6,a:.55,name:'Section House',paint:0x66513e,seed:59},
   {id:'tower',type:'lookout',x:11,z:6,a:-.55,name:'Pump & Water Stand',paint:0x594d42,seed:60}
  ],
  props:[
   {type:'pump',x:8,z:10,a:0},{type:'cart',x:4,z:11.5,a:-.15},
   {type:'woodpile',x:-5.5,z:15.5,a:.1},{type:'woodpile',x:6.2,z:15.5,a:-.1},
   {type:'barrels',x:-5.5,z:9,a:0},{type:'crates',x:5.5,z:8.5,a:.15},{id:'bench',type:'bench',x:-5.5,z:12.5,a:.25},
   {type:'lantern',x:-3.8,z:16,a:0},{type:'lantern',x:3.8,z:16,a:0},{type:'lantern',x:2.5,z:6,a:0},
   {type:'sign',x:4.5,z:20,a:0,text:'SECTION 14\nHANDCAR RIGHT OF WAY'}
  ],
  paths:[[0,36,0,0,1.8],[-10,6,10,6,1.4]],
  beasts:[{kind:'dog',x:-6,z:10,n:1}],
  finds:[
   {id:'grease-tin',x:4,z:-1,y:.8,label:'Open the blue-grease locker',text:'A pot of stiff blue cold-weather rail grease, two steel pins and three silver coins.',give:{peg:2,gold:3}}
  ],
  people:[
   {id:'marco',name:'Marco Bellini',sex:'m',age:38,trade:'section boss',looks:'black wool cap, chalk tally on his knee, broad grin when off duty',temper:'warm',
    day:[[6,'depot','issues picks'],[10,'tower','checks pump'],[15,'depot','logs'],[21,'house']],home:'house',
    lines:{
     hello:['Careful by the handcar rails! My crew pumps faster than a branch-line engine when supper’s hot.','You come east from Cinder Switch? Tell my cousin Enrico I haven’t forgotten my mother’s boots in his porch.','Seven miles of straight grade between here and the Rookhaven cut, and every spike rings true.'],
     again:['My wife had our second girl in Sturgeon Falls last week. Praying they don’t transfer us west to Sudbury.','Blue cold-weather grease! Only yard on the north shore that mixes tallow with lampblack proper.'],
     evening:['Handcar locked in the shed, oil lamps trimmed. Now Declan and Matteo argue over who drove more spikes.'],
     rain:['Rain tests every ditch culvert. If water backs up against the ties, I’m out with a shovel till midnight.'],
     winter:['Snowplough throws drifts right onto my porch roof. We dig a tunnel to the pump house and call it indoor plumbing.'],
     known:['Good to see you! Any word from Phipps? Hope he stays stuck in Enrico’s waiting room till spring.'],
     trouble:['Matteo’s been slipping out after dark all week without a word. That boy’s going to get us both written up.','Pump piston’s squealing for fresh leather packing.'],
     about:['Enrico brought me over from Piedmont six years back. Taught me how to read a level bubble and swear in three languages.','A good section crew is family with iron bars.']}},
   {id:'matteo',name:'Matteo Bellini',sex:'m',age:21,trade:'gandy-dancer',looks:'dark curly hair under a flat cap, blue rail-grease on his knuckles, nervous eyes',temper:'impulsive',
    day:[[6,'depot','loads'],[11,'bench','sits'],[14,'depot','works'],[21,'house']],home:'house',
    lines:{
     hello:['Oh! You’re not the railway inspector, are you? Sorry, jumped a little.','Declan bets two bits every dawn on sinking a spike in three blows. He cheats by picking soft cedar.','Watch the blue grease barrel by the door, never comes out of trousers.'],
     again:['Marco’s got a newborn right over in Sturgeon Falls. Hardly fair shipping him to Sudbury in October, eh?','If you see my brass box-wrench anywhere along the west grade, uh, never mind.'],
     evening:['Sitting quiet by the bench. Not going anywhere tonight, I swear.'],
     rain:['Wet iron handles slip right out of your palms if you don’t rub cinder dust on them first.'],
     winter:['I’d rather shovel snow right here near Sturgeon Falls than sit in a warm bunkhouse two hundred miles west.'],
     known:['You keep a level head. Wish I did half the time.'],
     trouble:['I only meant to stall Phipps till the transfer list closed. Never meant to dump Enrico’s handcar.','Declan’s been watching my boots for wax since Wednesday.'],
     about:['Came up from Montreal last spring to work under Marco. Best brother a fool could ask for.','Three clean swings with a twelve-pound maul and the spike sits flush. That part I’m good at.']}},
   {id:'declan',name:'Declan Byrne',sex:'m',age:34,trade:'spike-driver',looks:'thick red forearms, clay pipe gripped upside down in rain, amused squint',temper:'wry',
    day:[[6,'depot','grabs maul'],[12,'house','eats'],[13,'bench','wagers'],[21,'house']],home:'house',
    lines:{
     hello:['Care to hold a spike while I sink it in three? Relax, I only missed a thumb once and it wasn’t mine.','Matteo says I pick soft cedar ties for our wagers. I call it knowing your timber.','Road east past here crosses straight into Rookhaven country. Watch the reserve edge south of the gravel.'],
     again:['Won four coppers off Matteo before noon. Gave two back so he could buy his niece a rattle.','Sam’s pump sounds like an asthmatic mule today.'],
     evening:['Hands soaking in warm salt water. Twelve-pound maul talks back to your wrists by forty.'],
     rain:['Pipe stays dry upside down; men don’t. Fair trade.'],
     winter:['Frozen ballast bounces a pick right back at your chin. Best way to stay awake at seven am.'],
     known:['Still got both thumbs? Then you haven’t worked track yet.'],
     trouble:['Somebody’s been borrowing our blue grease pot at night. Half a pound missing since Tuesday.','Lost my good chalk line somewhere near the ditched handcar back west.'],
     about:['Laid rails across the Shield from Mattawa to Sudbury. Nothing but granite, muskeg and men singing out of tune.','When four mauls hit in rhythm you don’t feel the weight till you stop.']}},
   {id:'sam',name:'Sam Hooper',sex:'m',age:55,craft:'pump-house fireman',looks:'coal-streaked cheeks, faded blue overalls, brass oilcan stuck in his hip pocket',temper:'dry',
    day:[[6,'tower','pumps'],[12,'house','eats'],[13,'tower','tends'],[20,'house']],home:'house',
    trade:{sells:{oil:3,bar:5},buys:{wood:2,leather:5}},
    lines:{
     hello:['Four thousand gallons in the overhead tank, ready for any thirsty locomotive that bothers to stop.','Need lamp oil or a steel billet? Keep spares for the road crews, cash only.','Bring me good tanned leather if you’ve any; my pump valve’s wheezing like a barn owl.'],
     again:['Fired this little upright boiler since ’93. Never blew a tube, never missed a gauge.','Railroaders thank the engineer and forget the man who keeps the water tank full.'],
     evening:['Fire banked, pressure dropped to twenty pounds. Quiet hiss keeps me company till dark.'],
     rain:['You’d think rain would fill my tank for free. Doesn’t work that way, worse luck.'],
     winter:['Keep a coal smudge burning under the standpipe all January or the whole spout turns into an icicle the size of a horse.'],
     known:['Hear that steady thump? That’s a happy pump.'],
     trouble:['Pump packing’s chewed through. One more week without leather and I’ll prime it with my wool cap.','Marco’s dog barks every time the safety valve lifts.'],
     about:['Used to tend donkey boilers in a brickyard down south. Up here the air’s cleaner and the company’s livelier.','Water and fire make the whole world roll, long as you keep iron between them.']}}
  ]
 },

 {id:'sooty-point',size:'cluster',kind:'Charcoal & lime landing',on:'shore',
  name:'Sooty Point',x:1750,z:8500,yaw:5.5,r:56,
  text:'A lonely south-bay granite point blackened with charcoal dust, where colliers burn hardwood mounds and load flat barges for Red Kilns and Ashen Spit.',
  buildings:[
   {id:'kiln',type:'smokehouse',x:-10,z:7,a:.55,name:'Collier’s Shed',paint:0x363230,seed:61},
   {id:'cabin',type:'cabin',x:9,z:-3,a:-.45,name:'Collier’s Cabin',paint:0x524840,seed:62,open:true},
   {id:'boathouse',type:'boathouse',x:10.5,z:16,a:-1.2,name:'Barge Slip',paint:0x4b5154,seed:63}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:36,to:[0,54]},
   {type:'raft',x:7,z:40,a:.2},{id:'fire',type:'fire',x:-5,z:13,a:0},{id:'woodpile',type:'woodpile',x:-8.5,z:17,a:.2},
   {type:'woodpile',x:-7.5,z:11,a:-.15},{type:'cart',x:-6.8,z:17.8,a:.35},
   {type:'barrels',x:5.5,z:11,a:0},{id:'slip-barrels',type:'barrels',x:5.5,z:19.5,a:.4},{type:'crates',x:5,z:15,a:.2},
   {type:'lantern',x:-3.5,z:19,a:0},{type:'lantern',x:3.8,z:19,a:0},{type:'lantern',x:2,z:32,a:0},
   {type:'sign',x:-4.4,z:24.2,a:.1,text:'SOOTY POINT\nWIPE YOUR NOSE FIRST'}
  ],
  paths:[[0,38,0,-4,1.6],[-9,7,9,-2,1.4]],
  beasts:[{kind:'dog',x:5,z:4,n:1}],
  finds:[
   {id:'flint-tin',x:-5,z:14.5,y:.8,label:'Check the collier’s rake box',text:'Two chunks of fine charcoal draught stock and a silver coin left in the ash-rake tin.',give:{charcoal:2,gold:2}}
  ],
  people:[
   {id:'pierre',name:'Pierre Gagné',sex:'m',age:54,craft:'head collier',looks:'blackened palms, white teeth flashing in a soot-dusted face, wool vest',temper:'steady',
    day:[[5,'kiln','vents'],[11,'fire','tends'],[17,'cabin','rests'],[21,'cabin']],home:'cabin',
    trade:{sells:{charcoal:3,wood:2},buys:{food:3,peasoup:3,cloth:4}},
    lines:{
     hello:['Don’t shake my hand unless you want your cuff matching my shirt.','Birch charcoal burns twice as hot as raw wood. Edra at Ashen Spit buys every sack we barge north.','Need charcoal draught or dry hardwood? I trade fair for rations or clean cloth.'],
     again:['Watch the pit smoke. Blue means she’s charring sweet; yellow means air leaked in and you’re making ash.','My nephew Émile sits on the barge reading French romances with black fingerprints on every page.'],
     evening:['Walk the pit twice in the dark with a shovel. One red crack left open turns a week’s timber into nothing by dawn.'],
     rain:['Light drizzle helps seal the turf cap. Hard storm washes my vent-holes shut.'],
     winter:['Best charcoal burns in cold still air. Just don’t fall asleep upwind of the stack.'],
     known:['You didn’t wipe your cheek after touching the rail. You’re one of us now.'],
     trouble:['A wild north blow kept Soren’s barge tied up three days while Red Kilns screamed for fuel.','Brennan swears an old charcoal ring east in the bush is still warm enough to fool a hound.'],
     about:['Burned charcoal for the iron furnaces down by Madoc before coming to Nipissing. Same craft: starve the flame without killing it.','Clean work pays less than dirty work, and nobody bothers you out on a lonely bay.']}},
   {id:'brennan',name:'Brennan Doyle',sex:'m',age:40,trade:'woodcutter',looks:'broad shoulders, birch-bark chips in his beard, double-bit axe',temper:'blunt',
    day:[[6,'woodpile','chops'],[11,'woodpile','stacks'],[15,'cabin','eats'],[16,'woodpile','chops'],[20,'cabin']],home:'cabin',
    lines:{
     hello:['Stand clear of the chopping block. Birch rounds bounce funny when they split.','Four cords stacked neat as church candles, ready for Pierre’s turf cap.','My sister Bridie cooks up at Cinder Switch. Tell her I’m eating fine and haven’t burned my boots since May.'],
     again:['Hard maple and yellow birch make iron-grade coal. Poplar makes sparks and bad language.','Émile offered to read me chapter four while I stacked. Told him grab a billet instead.'],
     evening:['Axe buried in the block, wrists aching right where they should. Supper smells like salt pork.'],
     rain:['Wet haft slips in the hand. Rub a smear of charcoal dust on the hickory and keep swinging.'],
     winter:['Snow lets me skid four-foot bolts right down to the point on a hand-sled.'],
     known:['Still clean? Stay five yards back from Pierre and you’ll keep it that way.'],
     trouble:['Snapped my last wedge on a maple fork. Next trip to Red Kilns I’m buying iron off Agnes’s brother.','Black bears sniff around our pork barrel whenever Soren brings fresh supplies.'],
     about:['Cut cordwood for steamboats till the railway came, then stayed south where the bays stay quiet.','A good stack breathes like a lung; pile it sloppy and it’ll never char even.']}},
   {id:'soren',name:'Soren Lind',sex:'m',age:48,trade:'barge skipper',looks:'tarred canvas coat, grey chin-beard, scarred rope hands',temper:'laconic',
    day:[[6,'jetty','loads'],[11,'boathouse','mends'],[15,'jetty','checks lines'],[20,'cabin']],home:'cabin',
    lines:{
     hello:['Flat barge rides low when she’s carrying six tons of bagged charcoal. Don’t jump onto the gunwale.','Run north to Ashen Spit in calm water, or east to Red Kilns when the west wind rises.','South bays are a maze of granite teeth. Keep your eyes on the weed beds, not the clouds.'],
     again:['Passed those blueberry-pickers on the burned island northeast. Swapped two matches for a pan of berries.','Pierre’s charcoal weighs half what stone does and takes up twice the deck.'],
     evening:['Lines doubled, tarp battened over the sacks. Wet charcoal sells for half.'],
     rain:['Sack-cloth holds rain like a sponge. I sit on the cabin step and wait it out.'],
     winter:['Pull the barge high on rollers before November ice pinches her seams.'],
     known:['Good steady step on a wet crib. Come aboard any calm morning.'],
     trouble:['A submerged cedar snag off the east point scraped six feet of tar off my chine yesterday.','Émile left a French novel under the rudder bench and it blew clean into the bay.'],
     about:['Sailed timber scows on Lake Superior before my knees liked sheltered water better.','Know every rock between Red Kilns and Dokis narrows by the scratch it left on my hull.']}},
   {id:'emile',name:'Émile Gagné',sex:'m',age:18,trade:'barge hand',looks:'soot smudge on his nose, dog-eared paperback tucked in his coat, bright restless eyes',temper:'bookish',
    day:[[7,'jetty','bags coal'],[11,'slip-barrels','bags coal'],[15,'boathouse','sweeps'],[20,'cabin']],home:'cabin',
    lines:{
     hello:['Read Monte Cristo? No? Imagine escaping a fortress and ending up bagging charcoal in a swamp.','Uncle Pierre says soot builds character. I have enough character for six dukes already.','If you see a soaked red book floating between here and Red Kilns, save chapter twelve!'],
     again:['Soren laughed when my book blew overboard. Easy to laugh when you only read barometer dials.','One day I’m taking the eastbound train from Cinder Switch straight to Montreal.'],
     evening:['Scrubbing my thumbs with sand and lye soap so I don’t blacken the pages tonight.'],
     rain:['Best excuse in the world to curl inside the boathouse loft with a candle stub and read.'],
     winter:['In winter I borrow every almanac and newspaper Eliza Pym throws away at Harrow Cove.'],
     known:['Bring any old newspapers from the north shore? I’ll trade you a clean charcoal sack!'],
     trouble:['Lost my copy of Dumas right off the barge stern in a gust. Uncle Pierre said good riddance.','Brennan won’t let me touch his double-bit axe after I nicked a boulder.'],
     about:['My mother sent me out here for a summer to learn an honest trade. That was two summers ago.','Even in a charcoal camp, a man’s head can travel anywhere there’s ink.']}}
  ]
 },

 // === 14 CAMPS ===
 {id:'hemlock-trappers',size:'camp',kind:'Trappers’ lean-to',on:'bush',
  name:'Hemlock Trapline',x:-9380,z:8080,yaw:0,r:20,
  text:'A spruce-bough lean-to tucked under dark hemlocks north of the Dokis line, smelling of pine smoke, castoreum and bruised tempers.',
  buildings:[{id:'lean',type:'leanto',x:0,z:-4,a:0,name:'Spruce Lean-to',seed:71}],
  props:[
   {id:'fire',type:'fire',x:0,z:3,a:0},{id:'hides',type:'hides',x:-6,z:-2,a:.3},{id:'trap',type:'trap',x:5,z:1,a:0},
   {type:'woodpile',x:6,z:-5,a:.2},{type:'kettle',x:1,z:3,a:0},{type:'lantern',x:-2,z:0,a:0}
  ],
  paths:[[0,14,0,-2,1.2]],
  beasts:[{kind:'dog',x:-4,z:4,n:1}],
  finds:[{id:'bait-tin',x:5,z:2,y:.6,label:'Check the oiled trap box',text:'Two clean snares and a silver coin left behind when the wolverine tipped the lid.',give:{snare:2,gold:1}}],
  people:[
   {id:'florent',name:'Florent Brisson',sex:'m',age:46,craft:'trapper',looks:'greasy buckskin vest, scarred left cheek, fur cap pulled low',temper:'fiery',
    day:[[6,'trap','sets'],[12,'fire','cooks'],[15,'hides','scrapes'],[21,'lean']],home:'lean',
    trade:{sells:{furs:5,pelt:6,snare:3},buys:{food:2,ammo:2}},
    lines:{
     hello:['If you saw a low brown devil with a yellow stripe grinning at my salt pork, that’s him, le tabarnac! Shoot first and tell me second!','That wolverine stole four martens right out of my sets and left one chewed bootlace on my pillow.','Need prime furs or oiled snares? Saves me hauling packs to Driftwood.'],
     again:['Ewan says we should respect a clever beast. Ewan didn’t lose his last slab of bacon to it.','Stay north of the Dokis marker blaze down south; we keep our lines well clear of reserve bush.'],
     evening:['Kettle’s boiling tea strong enough to tan a moose hide. Sit by the coals.'],
     rain:['Wet hemlocks drip an hour after the sky clears. Still beats blackflies.'],
     winter:['November frost makes the fur prime and keeps the wolverine’s tracks plain in fresh snow.'],
     known:['Quiet steps for a stranger. Didn’t even wake our hound.'],
     trouble:['Found my own deadfall sprung and baited with my tin cup this morning. I swear that wolverine is mocking us.','Running low on lead shot and dry flour.'],
     about:['Trapped every creek between Mattawa and the French River since I was twenty. Never met a beast with this much nerve.','A good lean-to faces away from the north wind and toward a dry backlog.']}},
   {id:'ewan',name:'Ewan MacBride',sex:'m',age:53,trade:'trapper',looks:'weathered wool plaid, whittled pipe, calm crinkled eyes',temper:'dry',
    day:[[6,'hides','stretches'],[12,'fire','brews'],[15,'trap','oils'],[21,'lean']],home:'lean',
    lines:{
     hello:['Don’t laugh when Florent starts swearing about the wolverine. He’s already lost six pounds chasing it.','Good mink along the dark creeks this year, though the beavers are cleverer than both of us.','Mind the stretched hides by the fire; ash spots cut a dollar off the grade.'],
     again:['Gavin McLennan out east runs a tidy line. Told him to watch his bacon if our brown neighbour wanders his way.','A hemlock bough bed smells better than any feather mattress in North Bay.'],
     evening:['Nothing quieter than deep hemlock bush once the owls wake up.'],
     rain:['Bark roof stays dry so long as nobody pokes the spruce poles with a dry stick.'],
     winter:['Cold snaps freeze the grease in the pan before you reach your plate. You learn to eat fast.'],
     known:['Still got both bootlaces? Our furry visitor hasn’t spotted you yet.'],
     trouble:['Florent set a bell-wire around the pork sack last night. All it caught was our own dog at three am.','Salt’s nearly gone and hides spoil quick in warm damp.'],
     about:['Partnered with Florent twelve winters because he finds the fur and I remember where we buried the salt.','Bush pays honest wages to anyone who listens more than they talk.']}}
  ]
 },

 {id:'iron-flank-dig',size:'camp',kind:'Prospectors’ camp',on:'island',
  name:'Iron Flank Dig',x:2330,z:-2110,yaw:4.71,r:28,
  text:'Two canvas tents pitched on Iron Island’s rust-red flank, surrounded by chipped core trays and pocket compasses spinning uselessly in the red rock.',
  buildings:[
   {id:'tent1',type:'tent',x:-5,z:-4,a:.2,name:'Assay Tent',seed:72},
   {id:'tent2',type:'tent',x:6,z:-4,a:-.3,name:'Drillers’ Tent',seed:73}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:4,a:0},{id:'crates',type:'crates',x:-6,z:3,a:.2},{type:'barrels',x:6,z:3,a:0},
   {type:'canoe',x:2,z:24,a:.5},{type:'lantern',x:0,z:1,a:0},{id:'stones',type:'stones',x:-2,z:7,a:0}
  ],
  paths:[[0,28,0,-2,1.2]],
  finds:[{id:'sample-bag',x:-5,z:3,y:.7,label:'Inspect the canvas assay sack',text:'Heavy red hematite chunks laced with pale barite, plus two iron ore lumps ready for smelting.',give:{ore:2,gold:1}}],
  people:[
   {id:'garrett',name:'Garrett Trevithick',sex:'m',age:48,craft:'prospector',looks:'red iron dust in his moustache, leather rock-hammer loop, bright restless eyes',temper:'wry',
    day:[[6,'stones','chips rock'],[12,'fire','eats'],[14,'tent1','assays'],[21,'tent1']],home:'tent1',
    trade:{sells:{ore:3,stone:2,wedge:4},buys:{food:2,stew:3,oil:3}},
    lines:{
     hello:['Pocket your compass, friend. On Iron Island north is wherever the nearest red boulder happens to sit.','This whole island’s an old volcanic pipe full of hematite. Rumour says silver; so far we’ve got blisters.','Got stew or rations? Boat from Red Kilns is two days late.'],
     again:['Tell that north-shore surveyor his four-inch drift sits by our east boulder. Pulls a needle thirty degrees!','Ilmari can swing an eight-pound sledge all afternoon without losing his breath.'],
     evening:['Red rock holds the sun’s heat an hour after dark. Nice to sit on with a tin mug.'],
     rain:['Rain washes the rust dust straight off the ledges and turns the beach pink as salmon.'],
     winter:['Wait till the lake freezes solid, then you can sled drills right over the ice without praying to the wind.'],
     known:['Your needle spinning again? Told you not to trust brass near Iron Island.'],
     trouble:['Tamsin finds barite and iron, zero silver, and our Toronto backers want good news by October.','Canoe took a crack landing on the sharp east shelf yesterday.'],
     about:['Dug tin in Cornwall, copper in Michigan, and now iron on a Nipissing rock. Same hammer, colder lake.','Every prospector is one swing away from rich and two meals away from broke.']}},
   {id:'ilmari',name:'Ilmari Koskinen',sex:'m',age:35,trade:'rock driller',looks:'iron-stained flannel, forearms knotted like tamarack roots, steel drill bits in a bucket',temper:'steady',
    day:[[6,'stones','drills'],[12,'fire','eats'],[13,'stones','hammers'],[20,'tent2']],home:'tent2',
    lines:{
     hello:['Stand three steps back from the jumper bar. Red granite throws splinters like glass.','Eighteen inches drilled since breakfast. Rock here is harder than Sudbury gabbro.','Good island for strong wrists, bad island for pocket watches. Mine stopped Tuesday.'],
     again:['Garrett sees silver in every pale streak. I see quartz and sweat. Still pays two dollars a day.','Bring dry tobacco next time and I’ll show you a crystal pocket wide as your hand.'],
     evening:['Soaking my drill bits in cold lake water and counting calluses.'],
     rain:['Wet iron slips under the hammer. Good excuse to sit under canvas and patch socks.'],
     winter:['Drilling in winter beats blackflies, except the water in the drill hole freezes round your bit.'],
     known:['Good, you stayed behind the hammer arc. Smart head on you.'],
     trouble:['Two steel drill tips snapped clean on a chert band this morning. Need Fergus or Agnes to re-temper them.','Wind blew our canoe ten yards up the shingle last night.'],
     about:['Single-jack drilling is rhythm: strike, turn a quarter, strike, turn a quarter. Forget to turn and the steel jams fast.','Lake looks endless from up on this ridge when the mist sits low.']}},
   {id:'tamsin',name:'Tamsin Reid',sex:'f',age:29,trade:'assay clerk',looks:'magnifying lens on a brass chain, ink-numbered sample bags, practical wool skirt',temper:'sharp',
    day:[[7,'tent1','labels'],[12,'fire','cooks'],[14,'crates','weighs'],[21,'tent1']],home:'tent1',
    lines:{
     hello:['Every rock chip gets a tag, a weight and an honest verdict. Hope doesn’t pay a smelter.','Carbonatite, hematite, fluorite, barite on one island! Ottawa geologists would trade their spectacles for it.','Mind the acid bottle beside the crate; burns wool faster than coal sparks.'],
     again:['Garrett wants me to write "promising silver trace" on a chunk of plain pyrite. I wrote "shiny disappointment".','Edra at Ashen Spit knows this island’s rock better than any textbook.'],
     evening:['Cataloguing twenty samples by lantern. My notebook looks like a butcher’s apron from red iron dust.'],
     rain:['Wet labels peel right off the sacks. I tie copper wire tags instead.'],
     winter:['I take the winter assay crates back to Kingston to run in a proper furnace.'],
     known:['Hand me that red chip off the east shore; I’ll tell you in five seconds if it’s worth hauling.'],
     trouble:['Our supply canoe from Red Kilns missed Tuesday’s crossing and we’re down to hardtack and lake trout.','Garrett dropped my brass magnifier in the cleft near the compass boulder.'],
     about:['Studied mineralogy at Queen’s before signing on with a Nipissing syndicate. Men listen quick once your furnace report saves them five thousand dollars.','Rock never lies, though prospectors certainly try to coach it.']}}
  ]
 },

 {id:'cache-navvies',size:'camp',kind:'Railway washout gang',on:'road',
  name:'Cache Washout Gang',x:-8440,z:-14820,yaw:0,r:54,
  text:'A big canvas cook-tent and sleeping fly pitched beside the north railway road west of Cache Bay, where four navvies are rebuilding a rain-cut culvert.',
  buildings:[
   {id:'big',type:'bigtent',x:-6,z:-4,a:.2,name:'Navvy Mess Tent',seed:74},
   {id:'sleep',type:'tent',x:7,z:-4,a:-.2,name:'Crew Tent',seed:75}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:5,a:0},{type:'kettle',x:0,z:5,a:0},{id:'cart',type:'cart',x:6,z:8.5,a:-.35},
   {id:'woodpile',type:'woodpile',x:-6.5,z:7,a:.15},{type:'crates',x:-4.5,z:10,a:.1},{type:'barrels',x:5.5,z:12,a:0},
   {type:'lantern',x:-3.2,z:11,a:0},{type:'lantern',x:2.5,z:5,a:0},
   {type:'sign',x:4,z:14,a:0,text:'SLOW · FRESH CULVERT FILL'}
  ],
  paths:[[0,54,0,-2,1.5]],
  finds:[{id:'lunch-tin',x:-5,z:8,y:.8,label:'Peek inside the spare billy-can',text:'Two fresh loaves of rations and a brass button from a CPR cap.',give:{food:2,gold:1}}],
  people:[
   {id:'luigi',name:'Luigi Ferraro',sex:'m',age:39,craft:'gang boss & cook',looks:'wooden polenta spoon tucked in his belt, rolled sleeves, cheerful scarred grin',temper:'warm',
    day:[[5,'fire','stirs polenta'],[9,'cart','directs'],[16,'fire','cooks'],[21,'big']],home:'big',
    trade:{sells:{stew:3,bannock:2},buys:{meat:4,fish:2,grain:3}},
    lines:{
     hello:['Hold on, stir the pot two turns clockwise while I grab salt! Polenta burns if you blink!','Spring runoff ate twelve yards under the ties. Three more days of stone fill and she’ll hold a circus train.','Tell Paolo at Cinder Switch to bring back my accordion before Sunday or I’m charging rent!'],
     again:['Saw Matteo from Section Fourteen sneaking past Milepost Zero Tuesday night with a brass wrench. Guilty cat!','Hungry? Hot stew and bread, cheaper than Saint Orra’s inn.'],
     evening:['Polenta turned out onto the clean cedar board, garlic sizzling in lard. Whole crew stops cursing for twenty minutes.'],
     rain:['Rain’s what washed out this ditch in the first place! Now it’s back to inspect our masonry.'],
     winter:['Come November we fold the tents and board in Sturgeon Falls till the frost lets go.'],
     known:['Ah, back for another ladle! Sit on the crate, dry your knees.'],
     trouble:['Alcide at Cinder Switch won’t extend our tobacco tick another day till the payroll pouch shows up.','Seamus bet Pietro two shillings he could lift the corner capstone solo and nearly flattened both his toes.'],
     about:['Came from Calabria to lay CPR steel past Sudbury. Learned that a gang works twice as hard for hot cornmeal than cold salt pork.','Good mortar and good soup take the exact same patience.']}},
   {id:'seamus',name:'Seamus Gallagher',sex:'m',age:33,trade:'pickman',looks:'mud to the knees, crooked clay pipe, broad grin',temper:'boisterous',
    day:[[6,'cart','shovels'],[12,'fire','eats'],[13,'cart','tamps'],[21,'sleep']],home:'sleep',
    lines:{
     hello:['Watch the wheelbarrow run! Eight tons of granite rubble moved since seven and my back’s only singing a little.','Luigi’s polenta sticks to your ribs better than oatmeal, don’t tell my mother in Cork I said so.','My cousin Pat’s out cutting survey lines east of Brinecourt. Easy life compared to gravel fill!'],
     again:['Nearly dropped a granite slab on Pietro’s boot. He invented three brand-new Italian saints on the spot.','Road west toward Lamplighters’ Rest is solid once you pass our planks.'],
     evening:['Washing clay off my shins in the ditch bucket. Honest dirt washes clean.'],
     rain:['Shovelling wet clay is like trying to throw glue off a paddle.'],
     winter:['Winter means timber camps and dry wool socks. I’ll take cold over mud.'],
     known:['Mind the soft shoulder, we only tamped the far edge an hour ago!'],
     trouble:['Snapped two ash shovel handles on stubborn cobbles this morning.','Pay car’s been three days overdue and my tobacco pouch is down to cedar crumbs.'],
     about:['Swung a pick from Ottawa to Lake Superior. Every mile of iron track rests on fifty miles of blistered palms.','You don’t need a watch when Luigi’s garlic hits the breeze.']}},
   {id:'pietro',name:'Pietro Conti',sex:'m',age:44,trade:'stonemason',looks:'stone-chisel pouch at his waist, grey dust in his eyebrows, quiet pride',temper:'exacting',
    day:[[6,'cart','dresses stone'],[12,'fire','eats'],[13,'cart','lays arch'],[21,'sleep']],home:'sleep',
    lines:{
     hello:['Look at that culvert arch. Dry-fitted Shield granite, no mortar needed to hold a locomotive!','Seamus throws stone like potatoes. I make it sit like a church wall.','My cousin Silvio’s down south of the lake tuning an organ in an empty chapel. Crazy family.'],
     again:['Every rock has a natural bed. Find it and the frost won’t move it in fifty winters.','Luigi’s the only boss on the north shore who knows what garlic is for.'],
     evening:['Chisels wrapped in oiled cloth. My knuckles remember every granite corner.'],
     rain:['Wet stone shows its hair-cracks plain as ink. Saves me laying a bad block.'],
     winter:['No masonry in hard frost; ice spits mortar straight out of the joints.'],
     known:['You looked at the arch keystone first. You’ve got a builder’s eye.'],
     trouble:['Need one more wedge-shaped granite block to lock the east wing-wall.','Somebody walked off with our spare plumb-line while we ate dinner.'],
     about:['Cut stone bridges in Lombardy before crossing the ocean. Ontario granite is stubborn, so once you shape it, it stays forever.','Good arch never forgets its load.']}},
   {id:'cornelius',name:'Cornelius Shaw',sex:'m',age:25,trade:'ballast shoveller',looks:'sunburned neck, oversized straw hat, whistles off-key while digging',temper:'cheerful',
    day:[[6,'cart','shovels'],[12,'fire','eats'],[13,'woodpile','hauls'],[21,'sleep']],home:'sleep',
    lines:{
     hello:['Forty-seven barrows before noon, aiming for ninety by dusk! Then I sleep like a log till five.','You hear any news from Saint Orra? Heard the abbey soup’s thicker than usual this week.','Never met a ditch that didn’t look deeper after lunch.'],
     again:['Pietro wouldn’t let me touch his arch stones after I chipped a corner. Fine by me, gravel doesn’t talk back.','When Paolo brings back the accordion we’ll have half the road dancing by our fire.'],
     evening:['Blisters hardened into leather last month. Feel like I could shovel gravel straight to Winnipeg.'],
     rain:['Straw hat droops right over my nose in rain. Looks silly, keeps my eyes dry.'],
     winter:['Saving every pay packet to buy a team of horses and a clear lot south of the lake.'],
     known:['Hey, walker! Counted eighty-two barrows today!'],
     trouble:['Left my tin harmonica on the culvert ledge and a crow stole it. Probably serenading Cache Bay now.','My left boot sole is flapping like a bass gill.'],
     about:['Farm boy from Simcoe County who wanted to see the north before settling down. Saw plenty of granite so far.','Whistling keeps the shovel steady, even if Seamus throws gravel at me to stop.']}}
  ]
 },

 {id:'birch-easel-camp',size:'camp',kind:'Painters’ island camp',on:'island',
  name:'Birch Easel Point',x:-4200,z:8060,yaw:4.71,r:26,
  text:'A neat white canvas tent and wooden sketching easel set on flat grey granite in the southern islands, surrounded by damp watercolour boards weighted down with pebbles.',
  buildings:[{id:'tent',type:'tent',x:0,z:-5,a:0,name:'Painters’ Tent',seed:76}],
  props:[
   {id:'easel',type:'easel',x:4,z:4,a:.4},{id:'fire',type:'fire',x:-5,z:4,a:0},{type:'canoe',x:0,z:24,a:.2},
   {id:'bench',type:'bench',x:4,z:1,a:.4},{type:'crates',x:-5,z:-2,a:.1},{type:'lantern',x:-2,z:2,a:0}
  ],
  paths:[[0,26,0,-2,1.2]],
  finds:[{id:'paint-tin',x:4,z:5,y:.7,label:'Peek inside the tin watercolour box',text:'Tubes of Prussian blue, burnt umber, one bottle of fine drawing ink and two silver coins.',give:{ink:1,gold:2}}],
  people:[
   {id:'basil',name:'Basil Haddon',sex:'m',age:38,trade:'landscape painter',looks:'cobalt blue smudge along his jaw, floppy linen hat, watercolour brush held between his teeth',temper:'rapt',
    day:[[6,'easel','paints'],[12,'fire','eats'],[13,'easel','paints'],[20,'tent']],home:'tent',
    lines:{
     hello:['Don’t move! Your coat is the exact warm ochre I need against that slate water for thirty seconds!','Eleven days on this rock chasing the exact violet-grey of Nipissing twenty minutes before a squall.','Beatrice says I should paint cows in Muskoka like a sensible man. Cows never turn silver at seven pm!'],
     again:['Painted four sheets at dawn and a gust blew two into the channel. The fish have exquisite taste now.','That young draftsman Edwin north of the lake would understand why one birch trunk takes three washes.'],
     evening:['Gold light lasts nine minutes on granite, then vanishes into indigo. Best nine minutes in Canada.'],
     rain:['Watercolour in rain paints itself! Mostly into one muddy puddle, alas.'],
     winter:['One winter I’m coming back with oils and thick mittens to paint blue shadows across frozen snow.'],
     known:['Stand slightly left of the birch! Yes, magnificent! You may breathe now.'],
     trouble:['A gull walked straight across my wet sky wash. Beatrice insists three brown footprints improve it.','Running desperately short of clean rag paper and dry matches.'],
     about:['Left a perfectly dull portrait studio in Toronto to paint the Shield before every pine turns into fence posts.','Water here isn’t blue, friend. It’s pewter, iron, spruce and sky all arguing at once.']}},
   {id:'beatrice',name:'Beatrice Haddon',sex:'f',age:42,craft:'patron & camp manager',looks:'sensible tweed jacket, net veil pinned to her hat, ledger of gallery bills',temper:'dry',
    day:[[7,'fire','boils tea'],[11,'tent','packs'],[15,'bench','reads'],[20,'tent']],home:'tent',
    trade:{sells:{ink:4,cloth:4},buys:{berries:2,fish:2,bannock:2}},
    lines:{
     hello:['If Basil asks you to hold still "thirty seconds", run. Last fisherman stood till his supper froze.','I fund his paints, paddle his canoe, swat his blackflies and keep him from drinking turpentine instead of tea.','Have you fresh berries or bannock? I will pay handsomely for anything that isn’t boiled oats.'],
     again:['Basil lost two finished watercolours to the wind Tuesday and wept as if they were crowned princes.','At least the granite here doesn’t harbour cows, though the mosquitoes are twice as ambitious.'],
     evening:['Lighting cedar smudge to keep the midges off our ears while Basil cleans his sable brushes.'],
     rain:['Finally a roof over my book and an hour where Basil cannot insist we row three miles for "better clouds".'],
     winter:['If he drags me back here in January I am staying at the abbey in Saint Orra and letting him freeze with his oils.'],
     known:['Bless you, you brought conversation that isn’t about Prussian blue.'],
     trouble:['Our canoe paddle cracked a blade pushing off the west shoal, and Basil won’t leave till the light "settles".','A loon laughed directly outside our tent at four am and Basil tried to sketch the sound.'],
     about:['Somebody in the family has to keep the train tickets dry and remember which island holds the salt tin.','Truth be told, his sketches of these bays are the best thing he’s ever done. Don’t tell him, he’ll stay till November.']}}
  ]
 },

 {id:'stump-movers',size:'camp',kind:'Settlers on the move',on:'road',
  name:'Broken-Axle Halt',x:-3160,z:2780,yaw:0.31,r:34,
  text:'A weathered canvas tent pitched beside a tilted settler’s ox-cart with a split rear hub, surrounded by iron pots, quilts and an impatient red ox.',
  buildings:[{id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Family Tent',seed:77}],
  props:[
   {id:'cart',type:'cart',x:5,z:2,a:.5},{id:'fire',type:'fire',x:0,z:4,a:0},{type:'kettle',x:0,z:4,a:0},
   {id:'crates',type:'crates',x:-7,z:2,a:.3},{type:'barrels',x:7,z:-3,a:0},{id:'washing',type:'washing',x:-6,z:-7,a:.2},
   {type:'lantern',x:2,z:2,a:0}
  ],
  paths:[[0,34,0,-2,1.4]],
  beasts:[{kind:'ox',x:9,z:4,n:1},{kind:'hen',x:-4,z:7,n:3}],
  finds:[{id:'wagon-box',x:5,z:3,y:.8,label:'Check the cracked toolbox',text:'Two wooden wheel pegs and a cloth-wrapped biscuit tin.',give:{peg:2,food:1}}],
  people:[
   {id:'thomas',name:'Thomas Kell',sex:'m',age:38,trade:'homestead settler',looks:'dusty wool braces, scraped knuckles, stubborn crease between his brows',temper:'guarded',
    day:[[6,'cart','mends wheel'],[12,'fire','eats'],[13,'cart','shapes spokes'],[21,'tent']],home:'tent',
    lines:{
     hello:['Rear hub split three miles east of Harrow Cove. Shaving a new oak sleeve with a drawknife and prayers.','Got a Crown grant for forty acres west of Driftwood, only forty acres won’t walk to a broken cart.','Watch the red ox, he’s bored of standing still and likes chewing strangers’ sleeves.'],
     again:['Malcolm Fraser told us to move off his grass. Easy to talk tough when your own wheels are round.','Ben’s been quiet as a mouse since Tuesday morning. Too quiet for a thirteen-year-old.'],
     evening:['Sitting by the coals rubbing axle tallow off my palms. Tomorrow I’ll have that hub banded one way or another.'],
     rain:['Canvas leaks right over the flour sack if the wind blows east. We shifted the kids under the cart bed.'],
     winter:['Have to get four walls and a roof up before November snow or we’re spending winter begging a barn loft.'],
     known:['You didn’t stare at our broken wheel like it was a fairground show. Appreciate it.'],
     trouble:['My boy Ben hid Malcolm’s brass lot-stake under the stump-puller to stall him. Meant well, nearly jailed us.','Agnes Baird could band this hub in an hour if Malcolm weren’t glaring at us.'],
     about:['Sold our stony ten acres down near Parry Sound for forty good ones up on the Nipissing colonization road. Still believe in it, hub or no hub.','A family on the move learns quick what matters: dry boots, iron pots and a hen that lays inside a crate.']}},
   {id:'hannah',name:'Hannah Kell',sex:'f',age:35,craft:'settler wife',days:[142,133],looks:'blue cotton apron patched twice, dark hair tied back, calm steady voice',temper:'steady',
    day:[[6,'fire','cooks'],[10,'washing','scrubs'],[15,'fire','mends'],[21,'tent']],home:'tent',
    trade:{sells:{bannock:2,food:2},buys:{wood:2,peg:2,cloth:4}},
    lines:{
     hello:['Kettle’s hot if you want a mug of spruce tea. We haven’t got chairs yet, just two good crates.','Three laying hens travelled forty miles in that wicker basket and still gave us two eggs this morning.','If you’ve spare wooden pins or dry cloth to trade, I’ve fresh bannock off the skillet.'],
     again:['Céline the mail carrier got chased by a stray dog and blamed our ox. Our ox wouldn’t chase a cabbage.','Essie’s collected four pounds of shiny pebbles into the salt kettle.'],
     evening:['Mending Ben’s torn jacket by firelight. Odd smear of wagon grease on the elbow, though he swears he didn’t touch the hub.'],
     rain:['Hens climb right inside the tent flap whenever it rains and glare at Thomas.'],
     winter:['Once we raise our cabin roof I’m hanging real curtains before we even finish the floor.'],
     known:['Sit a spell, friend. Good to hear road news from somebody who isn’t telling us to hurry along.'],
     trouble:['Our blue ticking tore off the tent hem Tuesday night. Don’t know how Ben snagged it on a bare road.','Running short of dry salt and lamp oil.'],
     about:['Packed four trunks, one spinning wheel and two children onto one cart. Only broke the axle ten miles from our lot.','You make home wherever the iron kettle hangs level.']}},
   {id:'ben',name:'Ben Kell',sex:'m',age:13,trade:'settler boy',looks:'smudge of axle grease on his wrist, patched cap, fidgeting eyes',temper:'defiant',
    day:[[7,'cart','helps'],[11,'fire','whittles'],[15,'crates','watches road'],[20,'tent']],home:'tent',
    lines:{
     hello:['We’re not poaching anybody’s grass! The road allowance is sixty-six feet wide, Pa measured it!','That big pine stump at Harrow Cove isn’t even that tall. I’ve seen bigger stumps in Parry Sound.','Don’t look at my sleeve, I helped Pa grease the wheel spindle, that’s all.'],
     again:['Old Mr. Fraser shouted at our ox just for sniffing his fence! Some welcome for neighbours!','If you pass the stump-puller tripod down west, there’s nothing under the roots. Just dirt.'],
     evening:['Keeping the fire fed with dry cedar bark so Essie can see her pebbles.'],
     rain:['Sleeping under the cart bed is actually drier than the tent, plus you can hear the rain drum on the floorboards.'],
     winter:['Once we build our cabin I’m going to learn to trap foxes like that boy south of the road.'],
     known:['You’re not going to get Pa in trouble with Harrow Cove, are you?'],
     trouble:['I only greased his steps and hid the stake so Fraser’d leave our cart alone. Didn’t see my coat tear.','Pa’s going to tan my hide when he finds out.'],
     about:['I can yoke an ox and split cedar kindling straight as any grown man. Just wish this wheel hadn’t split right outside the grumpiest village on the shore.','Essie thinks the red ox is our pet. Wait till he pulls a plough.']}},
   {id:'essie',name:'Essie Kell',sex:'f',age:9,trade:'pebble collector',looks:'missing one front tooth, pockets bulging with lake stones, braided pigtails',temper:'bright',
    day:[[7,'fire','feeds hens'],[11,'crates','sorts stones'],[16,'cart','plays'],[20,'tent']],home:'tent',
    lines:{
     hello:['Look! This grey stone has a white stripe all the way round it, which means it’s lucky for wheels!','Our hens are named Martha, Clara and Soup, except Ma says we aren’t actually eating Soup.','Did you see the bandstand built on a tree stump? Ben says it’s silly, I think it’s a giant mushroom!'],
     again:['I found a shiny red pebble that sticks to Pa’s sewing needle! Ben said I made it up.','The red ox lets me braid dandelion stems into his ear.'],
     evening:['Putting my seven best stones in a circle by the tent pole so no wolves step inside.'],
     rain:['Wet pebbles look twice as pretty as dry ones. Like candies you can’t chew.'],
     winter:['Ma says when the lake freezes we can walk right out to the islands without a boat!'],
     known:['I saved a flat skipping stone for you if you go down to the cove!'],
     trouble:['Ma emptied my pebble pocket out of the salt kettle right before supper. Lost my best green one.','Ben’s been grumpy all week and won’t play stick-races in the ditch.'],
     about:['I’ve got thirty-four stones from every road between Parry Sound and here. Each one remembers where we slept.','When we build our house I’m putting the striped stones right by the front step.']}}
  ]
 },

 {id:'overturned-york',household:{size:'post',why:'he is hiding and keeps nobody by him'},size:'camp',kind:'Hidden shoreline shelter',on:'island',
  name:'Under the York Boat',x:-9150,z:-5800,yaw:3.93,r:26,
  text:'An old ribbed York boat propped on boulders with spruce boughs banked along the gunwale, hidden in the reeds of an outer Cache Bay island.',
  buildings:[{id:'boat',type:'leanto',x:0,z:-4,a:0,name:'Overturned Boat Shelter',seed:78}],
  props:[
   {type:'rowboat',x:5,z:-2,a:2.6},{id:'fire',type:'fire',x:0,z:4,a:0},{type:'canoe',x:4,z:22,a:.3},
   {id:'crates',type:'crates',x:-5,z:1,a:.2},{type:'lantern',x:-2,z:2,a:0}
  ],
  paths:[[0,26,0,-2,1.1]],
  finds:[{id:'cipher-book',x:-5,z:1,y:.7,label:'Check the oilskin ledger wrap',text:'A clean bottle of banker’s iron-gall ink and a silver coin slipped inside a torn Ottawa train ticket.',give:{ink:1,gold:2}}],
  people:[
   {id:'julian',name:'Julian Mercer',sex:'m',age:34,craft:'former bank clerk',looks:'frayed white collar under a wool sweater, neat ink-stained hands, quick watchful eyes',temper:'nervous',
    day:[[7,'boat','writes'],[12,'fire','boils tea'],[16,'crates','watches water'],[21,'boat']],home:'boat',
    trade:{sells:{ink:3,spirit:4},buys:{food:3,cloth:5,bannock:3}},
    lines:{
     hello:['Hold still! No constable’s badge? Good. Keep your voice low, sound carries clear across Cache Bay.','Yes, I live under an overturned boat. Dry as a parlour once you caulk the garboard seam with moss.','If you’ve spare rations or dry cloth, I pay in fine banker’s ink and silver, no questions asked.'],
     again:['Three weeks since I paddled past Saint Orra at night. Nobody checks reedy islands once the steamer passes.','My ledger holds every crooked timber loan from Ottawa to North Bay. Two bowler-hats asked for me at Sturgeon.'],
     evening:['Never light a bright flame after dusk. Just dry hardwood coals that don’t throw sparks above the alders.'],
     rain:['Drums like a tin kettle on the upturned hull. Reminds me of my grandmother’s porch in Kingston.'],
     winter:['Have to slip across to the railway before freeze-up, or I’ll be stranded here with nothing but muskrats till April.'],
     known:['You came in quiet without shouting across the reeds. I appreciate discretion.'],
     trouble:['Nearly out of food and my coat’s rags. Bring three rations, then help me slip out or send my ledger east.','Every time a loon calls at dawn I think it’s a launch whistle.'],
     about:['Kept books for a private timber bank in Ottawa until I noticed the directors were lending on pine limits that didn’t exist. Left with the duplicate ledger before they could blame the clerk.','Never imagined twelve years of neat penmanship would end under a leaky York boat.']}}
  ],
  jobs:[
   {id:'overturned-york.quiet-passage',giver:'julian',title:'The Ledger Under the Hull',kind:'delivery',
    offer:'I’m hiding out here with a duplicate timber-bank ledger that proves who swindled half the north shore, and I’m down to three crusts of bread. Bring me three rations quietly first, then help me settle how to get out of Nipissing.',
    ask:'Supply the man under the York boat',
    steps:[
     {do:'bring',good:'food',n:3,to:'overturned-york.julian',text:'Julian exhales and tucks the rations into his dry crate. "Thank heaven. Now I need clean cloth to stitch a plain timber-cruiser’s coat so I can slip east, or else someone needs to hand my sealed ledger note straight to Stationmaster Callaghan at Cinder Switch."',log:'Brought three rations to Julian Mercer under the York boat.'},
     {do:'choose',text:'Julian trusts you with his next move. Help him slip away in disguise, or deliver his ledger note to Hugh Callaghan at Cinder Switch.',options:[
      {say:'Bring Julian two cloth so he can slip away quietly',then:[{do:'bring',good:'cloth',n:2,to:'overturned-york.julian',text:'Julian folds the rough cloth with shaking relief. "Nobody looks twice at a man in grey homespun. Take my fine ink and silver, friend. You saved my neck."',log:'Delivered two cloth to Julian so he could escape quietly.'}],end:'escaped'},
      {say:'Carry Julian’s sealed ledger note to Hugh Callaghan at Cinder Switch',then:[{do:'carry',parcel:'a sealed bank-ledger packet',to:'cinder-switch.hugh',text:'Hugh breaks the seal, whistles low and locks the pages in his iron safe. "Well I’ll be damned. That’s why the syndicate paid twice for our siding timber. I’ll wire Ottawa myself and see Mercer gets safe passage."',log:'Delivered the timber-bank ledger packet to Stationmaster Callaghan at Cinder Switch.'}],end:'exposed'}
     ]}
    ],
    reward:{gold:18,ink:3},after:'Whether the railway directors like it or not, the numbers are out of the dark now.',changes:{prop:'york-lantern'}}
  ]
 },

 {id:'redpine-loggers',size:'camp',kind:'Shanty loggers’ camp',on:'bush',
  name:'Redpine Fallers',x:-5500,z:-15450,yaw:0,r:22,
  text:'A rough timber lean-to and sleeping tent deep in the tall white pine north of Cache Bay, ringed by knee-deep woodchips and crosscut saws.',
  buildings:[
   {id:'lean',type:'leanto',x:-6,z:-4,a:.2,name:'Fallers’ Shanty',seed:79},
   {id:'tent',type:'tent',x:7,z:-4,a:-.2,name:'Cook Tent',seed:80}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:4,a:0},{id:'sawhorse',type:'sawhorse',x:-6,z:5,a:.3},{id:'woodpile',type:'woodpile',x:8,z:5,a:.1},
   {type:'woodpile',x:-10,z:-1,a:.5},{type:'stump',x:4,z:9,a:0},{type:'kettle',x:1,z:4,a:0},{type:'lantern',x:-2,z:2,a:0}
  ],
  paths:[[0,16,0,-2,1.4]],
  beasts:[{kind:'horse',x:10,z:-2,n:1}],
  finds:[{id:'axe-wedge',x:-6,z:5,y:.8,label:'Check the sawyer’s tool log',text:'A clean iron splitting wedge and two pine-pitch coins left by the filing bench.',give:{wedge:1,gold:2}}],
  people:[
   {id:'gus',name:'Gus Lindholm',sex:'m',age:47,craft:'boss faller',looks:'broad wool suspenders, spruce resin in his beard, steel tape clipped to his belt',temper:'blunt',
    day:[[5,'woodpile','notches'],[12,'fire','eats'],[13,'sawhorse','files'],[21,'lean']],home:'lean',
    trade:{sells:{wood:2,maple:5,wedge:4},buys:{peasoup:3,bannock:2,oil:3}},
    lines:{
     hello:['Look up before you walk under a notched pine! Dead limbs drop faster than prayers.','Cutting early before the snow gets hip-deep. Straight white pine here runs eighty feet without a branch.','Need dry timber or hard maple? Take what you can carry, cash or hot pea soup.'],
     again:['André and Pekka argue over who felled the widest butt last Tuesday. Both of them lied by six inches.','My cousin’s looking for honest winter chopping south of the lake if any homestead needs a hand.'],
     evening:['Saws hung dry on wooden pegs so the damp doesn’t pit the raker teeth.'],
     rain:['Wet bark turns a skidding trail into butter. Horse likes it, men hate it.'],
     winter:['Wait till December when the swamps lock hard; we’ll skid forty logs a day down to the Cache Bay rollway.'],
     known:['You checked the crown before stepping past the stump. You’ve worked bush before.'],
     trouble:['A hollow butt pinched André’s seven-foot crosscut clean in half this morning.','Niall burned the beans twice this week and blamed the birch smoke.'],
     about:['Felled pine from the Ottawa to the Sturgeon for twenty-five seasons. Still love the crack when a big trunk finally leans.','A good faller puts a tree down right on a driven stake without crushing a single sapling beside it.']}},
   {id:'andre',name:'André Leduc',sex:'m',age:35,trade:'crosscut sawyer',looks:'missing one sleeve button, red sash over flannel, teeth filing gauge in his pocket',temper:'competitive',
    day:[[6,'sawhorse','saws'],[12,'fire','eats'],[13,'woodpile','bucks'],[21,'lean']],home:'lean',
    lines:{
     hello:['Don’t ride the saw, câlisse! Pull clean, let the rakers clear the dust, and never push on the return stroke.','Thirty-eight inches across the butt on my pine yesterday! Gus measured it with a crooked stick!','Smell that fresh white-pine resin? Beats town perfume ten to one.'],
     again:['Pekka thinks a skid-horse does all the hard work. Let him pull a seven-foot blade through frozen hemlock once.','Tell Louise Gagnon at Cinder Switch our logs are clean to the heart, zero shake.'],
     evening:['Rubbing coal-oil down the blade to wash off pine gum. Keeps her singing tomorrow.'],
     rain:['Rain washes the pitch right off the saw teeth. Fastest cutting we get all autumn.'],
     winter:['Cold air carries the ring of a crosscut half a mile across the ridge.'],
     known:['Still got dry boots? You must have stayed north of the cedar hollow.'],
     trouble:['Pinched my favourite Simonds blade in a wind-twisted trunk. Took three maple wedges to free her.','Niall’s salt pork was tough enough to sole my pacs.'],
     about:['Two men on a crosscut have to breathe in time like dancers, only with more sawdust in their ears.','My father drove logs down the Mattawa; I’d rather stay dry up on the ridge.']}},
   {id:'pekka',name:'Pekka Mäki',sex:'m',age:41,trade:'skidder',looks:'heavy iron logging chain coiled over his shoulder, quiet broad face',temper:'steady',
    day:[[6,'woodpile','skids'],[12,'fire','eats'],[13,'woodpile','decks'],[20,'lean']],home:'lean',
    lines:{
     hello:['Stand clear of the drag-chain. When a pine butt catches a root, the chain snaps sideways like a whip.','My grey gelding pulls smarter than half the crew. Stops the second he hears a branch crack.','Decking logs neat now saves two days of swearing come January.'],
     again:['André talks louder than his saw. Good partner all the same.','Found three rifled beehives east of here in the bush. Big black bear had himself a banquet.'],
     evening:['Rubbing linseed oil into the horse collar so his shoulders don’t gall.'],
     rain:['Mud greases the skidway fine till it hits the uphill grade.'],
     winter:['Ice roads are a skidder’s heaven. One horse moves four tons without breaking a sweat.'],
     known:['Good sense standing uphill of the log deck.'],
     trouble:['One hook on my skidding tongs bent open on a stubborn red pine.','Bears have been sniffing around Niall’s molasses keg since Tuesday.'],
     about:['Skidded timber in Michigan before crossing north to Nipissing. Same pine, colder wind, quieter nights.','Take care of your horse first and your chains second.']}},
   {id:'niall',name:'Niall MacDonald',sex:'m',age:55,trade:'shanty cook',looks:'sooty flour-sack apron, tin triangle hanging from a branch, dry scowl',temper:'irascible',
    day:[[4,'fire','bakes'],[11,'tent','serves'],[16,'fire','boils'],[21,'tent']],home:'tent',
    lines:{
     hello:['No talking at the bench! Eat your beans, drink your tea and get your muddy boots back to the stumps!','A shanty cook runs on silent meals and dry birch firewood. Anybody brings me wet poplar eats raw oats.','Yes, I burned the Tuesday beans. A red squirrel dropped a spruce cone straight into my damper!'],
     again:['Colin keeps sneaking molasses crusts out of my bake-kettle when he thinks I’m splitting kindling.','Four hungry fallers eat as much salt pork as twelve town clerks.'],
     evening:['Setting thirty-six biscuits in the Dutch oven buried under hot ashes for four am.'],
     rain:['Damp wood hisses like a basket of geese and takes twice as long to brown a crust.'],
     winter:['When the molasses freezes solid in the jug I chop it with a hatchet and hand out sweet splinters.'],
     known:['You wiped your spoon before handing it back. Better manners than my whole crew.'],
     trouble:['A bear dragged my empty syrup cask into the spruce last night. Didn’t even leave the lid.','Running short of baking soda till the Saturday supply horse comes up from Cache Bay.'],
     about:['Cooked in twelve lumber camps from Pembroke to Sturgeon Falls. A quiet table finishes supper in eight minutes flat.','Rule of the shanty: never argue with the man who holds the hot kettle.']}},
   {id:'colin',name:'Colin Fraser',sex:'m',age:20,trade:'chore-boy & river hand',looks:'patched red flannel, crooked knit cap, tin whistle sticking out of his pocket',temper:'eager',
    day:[[6,'sawhorse','piles brush'],[11,'fire','hauls wood'],[15,'woodpile','swamps'],[21,'lean']],home:'lean',
    lines:{
     hello:['Swamping brush ahead of the skidding horse! Gus says next winter he’ll put me on the small end of a crosscut.','Don’t tell Niall I’m talking while holding the firewood basket; he’ll dock my pie slice.','My great-uncle Malcolm’s down south at Harrow Cove. Still stubborn as an oak root, is he?'],
     again:['Found a hollow cedar stump full of chalked railway numbers west of here! Looked like somebody’s treasure map.','Pekka lets me drive the gelding back to camp on flat ground.'],
     evening:['Practising jigs on my tin whistle fifty yards downwind so Niall doesn’t throw a boot at me.'],
     rain:['Swamping wet spruce boughs soaks you to the elbows in three minutes flat.'],
     winter:['Can’t wait for spring drive! Going to ride logs right down past Pike Rapids Mill.'],
     known:['Hey! If you see Great-Uncle Malcolm at Harrow Cove, tell him I’m taller than his bandstand rail now!'],
     trouble:['Niall caught me licking the molasses spoon and made me stack an extra cord of dry birch.','Lost my wool mitten near the fire-watcher’s ladder west of camp.'],
     about:['First season in a real shanty camp. Hardest work I’ve ever done and the best sleep of my life.','Wait till spring when I walk into Brinecourt with a whole winter’s wages jingling!']}}
  ]
 },

 {id:'sandspit-nets',size:'camp',kind:'Island net camp',on:'island',
  name:'Westbar Net Camp',x:-720,z:1420,yaw:4.97,r:38,
  text:'A weathered canvas tent and cedar fish-racks pitched on the sheltered west end of Sandy Island, where three gill-netters salt pickerel off the open bar.',
  buildings:[{id:'tent',type:'tent',x:0,z:-4,a:0,name:'Netters’ Tent',seed:81}],
  props:[
   {id:'fishrack',type:'fishrack',x:-6,z:3,a:.2},{type:'fishrack',x:6,z:3,a:-.2},{id:'nets',type:'nets',x:7,z:-3,a:.3},
   {id:'fire',type:'fire',x:0,z:5,a:0},{id:'barrels',type:'barrels',x:-7,z:-3,a:0},{id:'canoe',type:'canoe',x:0,z:34,a:.2},{type:'lantern',x:2,z:3,a:0}
  ],
  paths:[[0,38,0,-2,1.2]],
  finds:[{id:'salt-cask',x:-7,z:-2,y:.8,label:'Check the spare float basket',text:'Two fresh fillets of smoked whitefish and a bright silver coin wrapped in oiled rag.',give:{whitefish:2,gold:1}}],
  people:[
   {id:'murdo',name:'Murdo MacCallum',sex:'m',age:44,craft:'net-boss',looks:'sun-bleached canvas hat, brine-whitened knuckles, squint from open-water glare',temper:'steady',
    day:[[5,'canoe','lifts nets'],[11,'fishrack','cleans'],[16,'nets','mends'],[21,'tent']],home:'tent',
    trade:{sells:{fish:2,whitefish:4},buys:{food:2,sugar:3,oil:3}},
    lines:{
     hello:['Haul your bow past the wet sand; a west chop comes up quick on this end of Sandy Island.','Pickerel and whitefish running off the west shoal. Bess rows from Pinebar every third day for our casks.','Want fresh fish or smoked fillets without rowing all the way to the east spit?'],
     again:['Caught a four-foot sturgeon yesterday and cut two meshes to free her. Bad luck bullying an old fish.','Watch the dead red pines inland from the beach; one big summer blow laid half a grove flat years back.'],
     evening:['Nets hung clear of the sand, salt barrels headed tight. Best sunset on the whole lake sits right off this bar.'],
     rain:['Flat calm after a rain shower brings every pickerel up over the shallow sand.'],
     winter:['We pull the tent down in late October and move east to Pinebar Point before the first skim ice.'],
     known:['Your oar strokes are cleaner than Rory’s. Want a summer berth?'],
     trouble:['A pair of bold bald eagles watch us clean fish every morning and dive for anything we drop within ten yards.','Salt ran low before Bess’s last skiff made the crossing.'],
     about:['Fished Georgian Bay as a boy, came to Nipissing for shallower water and quieter nights.','Sand gets in your tea, your boots and your ears, and you still wouldn’t trade the island for a street.']}},
   {id:'rory',name:'Rory Brennan',sex:'m',age:28,trade:'fish salter',looks:'rolled oilskin apron, salt-crusted forearms, red kerchief',temper:'cheerful',
    day:[[6,'barrels','salts'],[12,'fire','cooks'],[14,'fishrack','turns'],[21,'tent']],home:'tent',
    lines:{
     hello:['Mind the brine tub! One splash on fresh leather turns your boots white as birch bark.','Layer of coarse salt, layer of split pickerel, press till the pickle rises clear. Simple craft!','Mags beat me three times straight at rowing round the west point. Says my left arm’s lazy.'],
     again:['Hear a bell clanking down the south sandbar whenever wind blows south. Probably a stray channel buoy.','Bess brings us René’s bannock from Pinebar Point when the water’s smooth.'],
     evening:['Rinsing salt cracks off my knuckles in sweet lake water. Stings for ten seconds, sleeps like a baby after.'],
     rain:['Have to throw oiled canvas over the drying racks fast or the whole day’s cure turns soggy.'],
     winter:['Spend winters cutting firewood near Driftwood and dreaming of warm July sand.'],
     known:['Brought any fresh blueberries off the mainland? I’d trade two fat pickerel for a cup!'],
     trouble:['A raccoon swam over, or rode a driftwood log, and stole three salted fillets last night.','My gutting knife needs a fresh turn on Duncan’s wheel.'],
     about:['My cousin’s a cooper in Brinecourt, so I grew up smelling fish brine before I could spell my own name.','Good fish tastes like cold water and clean woodsmoke.']}},
   {id:'mags',name:'Mags Delaney',sex:'f',age:31,trade:'boat-handler',looks:'cropped brown hair under a wool cap, calloused oar-palms, quick laugh',temper:'brisk',
    day:[[5,'canoe','rows'],[11,'nets','clears'],[15,'canoe','patches'],[20,'tent']],home:'tent',
    lines:{
     hello:['Two inches of water over sand fifty yards out, then suddenly twelve feet cold. Read the colour, not the chart.','Murdo sets the nets, Rory salts the casks, and I keep the skiff upright when the west wind picks a fight.','Seen any red-painted skiffs lurking south of the island? Callum warned us about net-poachers.'],
     again:['Beat Rory round the west point by six boat lengths before breakfast. He blamed a weed on his rudder.','The sand here squeaks under dry boots when you walk fast along the waterline.'],
     evening:['Caulking a small seam near the bow stem with warm spruce pitch before dew settles.'],
     rain:['Put on oilskins and pull steady. Rain makes the lake look like hammered pewter.'],
     winter:['When the water locks up I mend canvas sails at Red Kilns till ice-out.'],
     known:['Good steady step stepping out on soft sand. You’ve done island landings before.'],
     trouble:['Found a drifting piece of tarred net float washed up on our west beach yesterday, cut clean with a blade.','Our spare oarlock pin rolled into the reeds during Tuesday’s squall.'],
     about:['Grew up rowing fish-tugs out of Callander Bay. A boat listens to your shoulders, not your shouting.','Best office in Ontario is six feet of cedar floorboards and fifty miles of open sky.']}}
  ]
 },

 {id:'drift-skiff-camp',size:'camp',kind:'Night spearers’ camp',on:'shore',
  name:'Weedy Bay Spearers',x:-1900,z:6000,yaw:0.26,r:28,
  text:'A birchbark canoe propped sideways as a lean-to on a reedy south-shore point, with a pine-knot iron jack-lantern and two three-pronged spears.',
  buildings:[{id:'shelter',type:'leanto',x:0,z:-4,a:0,name:'Upturned Canoe Shelter',seed:82}],
  props:[
   {type:'canoe',x:5,z:-2,a:2.7},{id:'fire',type:'fire',x:0,z:4,a:0},{id:'fishrack',type:'fishrack',x:5,z:2,a:.2},
   {id:'woodpile',type:'woodpile',x:-6,z:2,a:0},{type:'lantern',x:-2,z:4,a:0}
  ],
  paths:[[0,28,0,-2,1.1]],
  finds:[{id:'pitch-knots',x:-6,z:2,y:.6,label:'Check the fatwood bundle',text:'Resinous pine knots cut for night spearing, plus a tin of spruce gum and a coin.',give:{gum:2,gold:1}}],
  people:[
   {id:'luc',name:'Luc Desjardins',sex:'m',age:37,craft:'night spearer',looks:'rolled trouser cuffs, three-tined iron spear propped beside him, quiet dark eyes',temper:'calm',
    day:[[8,'shelter','sleeps'],[14,'woodpile','splits pitchwood'],[19,'fire','lights jack'],[22,'fire']],home:'shelter',
    trade:{sells:{fish:2,spitfish:2},buys:{oil:3,food:2}},
    lines:{
     hello:['Shh, keep off the gravel. Big northern pike lie right inside the weeds when the bay turns glassy.','We sleep till noon and spear by fatwood jack-light after dark. Whole bay glows green under the bow.','Want fresh roast fish? Better than chewing hardtack on a lonely bay.'],
     again:['Dan steadies the bow while I strike. Took two summers to stop dumping each other in three feet of mud.','Water’s clearest right after sundown before the night breeze ripples the reeds.'],
     evening:['Pitch-pine knots split fine and stacked in the iron bow basket. Now our workday starts!'],
     rain:['Rain dimples the water so you can’t see three inches down. Night off for both of us.'],
     winter:['Wait for clear black ice in December, chop a dark hole and spear pike through a blanket tent.'],
     known:['Quiet walker. Come sit by the reeds after dusk if you want to see a twelve-pound pike roll.'],
     trouble:['A wash-tub snapping turtle bit clean through my spear shaft last night and swam off looking proud.','Need fresh pine knots; damp cedar spits sparks down my collar.'],
     about:['Learned night spearing from my uncle on the French River. Half patience, half aiming two inches lower than the fish looks.','Daytime fishermen splash too much. Night belongs to the quiet ones.']}},
   {id:'dan',name:'Dan Hogan',sex:'m',age:33,trade:'lantern-holder & paddler',looks:'soot-smudged cap brim, scarred paddles, amused drawl',temper:'dry',
    day:[[8,'shelter','naps'],[14,'fishrack','smokes fish'],[19,'fire','packs canoe'],[22,'fire']],home:'shelter',
    lines:{
     hello:['My job’s simple: paddle without a drip while Luc stands on the bow holding burning pine knots.','Never once set Luc’s hat on fire. Singed his left eyebrow in ’97, which he still mentions every Tuesday.','Plenty of lonely bays down here if you want peace from the roads.'],
     again:['Saw those Toronto painters on Birch Easel Point. The fellow nearly fell in trying to sketch our jack-light.','Roast pike with wild salt beats any hotel supper.'],
     evening:['Pine smoke keeps the mosquitoes back ten feet while we rig the bow jack.'],
     rain:['Good excuse to roll under the canoe hull and listen to the frogs argue.'],
     winter:['I hire out to cut ice on Sandy Island come January, then come right back to the weeds in May.'],
     known:['Step soft, Luc’s already eyeing a shadow by the lily pads.'],
     trouble:['Iron jack-basket rusted a hole right through the bottom and dropped a glowing coal onto my bare toe.','Running out of dry matches in this damp hollow.'],
     about:['You see a different lake at midnight: otters whistling in the rushes, loons answering across three bays, zero steamboats.','Just remember not to sneeze while steering a bow-heavy canoe.']}}
  ]
 },

 {id:'blind-line-rodmen',size:'camp',kind:'Bush survey camp',on:'bush',
  name:'Blind-Line Rodmen',x:5320,z:11440,yaw:0,r:20,
  text:'A smudged canvas fly pitched deep in the south-eastern spruce bush along a fresh blazed township side-line, with two very cross surveyors swatting at blackflies.',
  buildings:[{id:'tent',type:'tent',x:0,z:-4,a:0,name:'Rodmen’s Tent',seed:83}],
  props:[
   {id:'fire',type:'fire',x:0,z:4,a:0},{id:'telescope',type:'telescope',x:5,z:2,a:.3},{id:'crates',type:'crates',x:-5,z:2,a:.1},
   {id:'woodpile',type:'woodpile',x:-6,z:-4,a:0},{type:'lantern',x:2,z:2,a:0}
  ],
  paths:[[0,14,0,-2,1.1]],
  finds:[{id:'transit-case',x:-5,z:2,y:.7,label:'Check the damp field-note crate',text:'A spare tin of waterproof India ink and two silver coins wrapped in survey tape.',give:{ink:1,gold:2}}],
  people:[
   {id:'nigel',name:'Nigel Finch',sex:'m',age:32,craft:'bush transitman',looks:'swollen ear from blackflies, torn tweed waistcoat, mud-caked puttees',temper:'exasperated',
    day:[[6,'telescope','sights'],[12,'fire','fumes'],[14,'telescope','checks'],[21,'tent']],home:'tent',
    trade:{sells:{ink:4},buys:{food:3,peasoup:4,salve:4}},
    lines:{
     hello:['Tell me you have tea! Or salve! Or papers declaring this entire swamp belongs to Quebec!','Running a blind line south of Red Kilns: four beaver ponds, three alder bogs, and zero flat acres.','See Arthur Sterling up north? Tell him I’ll trade his four-inch error for forty thousand blackflies!'],
     again:['Olivier dropped our last tea in a cedar puddle yesterday. Haven’t spoken a full sentence to him since.','My left ear feels like a boiled turnip.'],
     evening:['Piling green alder branches on the fire till we can’t see our own knees. Only way to eat supper without inhaling protein.'],
     rain:['Rain washes the ink right out of my field book and turns my boots into two cold wells.'],
     winter:['Why on earth Toronto insists on bush surveys in fly season instead of February is a mystery beyond mathematics.'],
     known:['Any tea in that pack? I’ll pay double! Even willow bark at this point!'],
     trouble:['Out of tea and salve, and our Red Kilns runner forgot which blaze we turned south on.','A curious porcupine chewed both leather straps off my tripod case last night.'],
     about:['Trained on tidy municipal lots in London, Ontario. Nobody mentioned northern Ontario was fifty percent granite and fifty percent swamp.','Still, the line is straight to the second of arc. Even the beavers have to admit it.']}},
   {id:'olivier',name:'Olivier Caron',sex:'m',age:26,trade:'bush rodman',looks:'red-and-white sighting rod propped by the fire, grease-smeared neck for flies, wry smile',temper:'cheerful',
    day:[[6,'woodpile','cuts stakes'],[12,'fire','cooks'],[14,'crates','logs'],[21,'tent']],home:'tent',
    lines:{
     hello:['Bonjour! Mind Mr. Finch, no tea since Tuesday and he’s blaming the whole Canadian Shield on me! Pauvre p’tit pit.','Hold a survey rod straight in waist-deep muck while breathing midges. Builds character, eh?','Did you pass that upright piano stranded out in the alders west of here? Nearly dropped my rod laughing!'],
     again:['I offered Nigel hot pine-needle tea this morning. He looked at me as if I’d offered him boiled boots.','Two more miles east and we hit the high granite ridge where the breeze blows the flies clean away.'],
     evening:['Rubbing pork grease behind my ears and listening to Nigel curse Toronto in three tenses.'],
     rain:['At least rain stops the blackflies biting for an hour! Nigel still scowls at it.'],
     winter:['Give me snowshoes and zero bugs any month of the year.'],
     known:['Bring Nigel a tin of tea and he’ll name a creek after you!'],
     trouble:['Yes, I dropped the tea off a wet cedar log. In my defence, a grouse exploded under my nose!','Our spare sighting flag tore clean off in a hawthorn tangle.'],
     about:['Grew up on a bush farm near Sturgeon Falls, so mud and blackflies don’t surprise me. Watching an Englishman meet them for the first time is worth the wages.','Straight blaze, loud voice, thick skin. Whole trade of a rodman.']}}
  ]
 },

 {id:'blueberry-pickers',size:'camp',kind:'Berry-pickers’ camp',on:'island',
  name:'Burned-Rock Pickers',x:2240,z:6120,yaw:5.24,r:34,
  text:'A bright patch of canvas tent and simmering copper jam kettles set on fire-scarred granite in the south-channel islands, purple-stained baskets stacked beside the embers.',
  buildings:[{id:'tent',type:'tent',x:0,z:-4,a:0,name:'Pickers’ Tent',seed:84}],
  props:[
   {id:'fire',type:'fire',x:0,z:4,a:0},{type:'kettle',x:0,z:4,a:0},{id:'crates',type:'crates',x:-5,z:3,a:.2},
   {id:'barrels',type:'barrels',x:5,z:2,a:0},{id:'canoe',type:'canoe',x:0,z:32,a:.3},{type:'lantern',x:2,z:2,a:0}
  ],
  paths:[[0,34,0,-2,1.2]],
  finds:[{id:'jam-crock',x:-5,z:3,y:.8,label:'Check the cooled berry basket',text:'Three brimming scoops of sweet wild blueberries and a cloth-wrapped grunt cake.',give:{berries:3,grunt:1}}],
  people:[
   {id:'odette',name:'Odette Tremblay',sex:'f',age:43,craft:'berry-picker',looks:'purple-stained fingertips, wide cotton sunbonnet, warm quick laugh',temper:'warm',
    day:[[6,'crates','picks'],[12,'fire','boils jam'],[15,'crates','sorts'],[20,'tent']],home:'tent',
    trade:{sells:{berries:2,grunt:3,sugar:3},buys:{food:2,cloth:4,wood:2}},
    lines:{
     hello:['Hold out your palm, mon ami! Taste a wild granite blueberry and you’ll never buy a tame garden berry again, c’est vrai!','Ten years after fire sweeps these south islands, every granite crack fills solid with sweet lowbush berries, c’est beau!','Twelve crocks of jam boiled since Monday, and my boy Léo ate three more straight off the vine, le petit coquin!'],
     again:['Soren from Sooty Point traded us two boxes of matches for a hot pan of berries yesterday. Good bargain, pas vrai?','Want fresh blueberries or hot blueberry grunt? Best price on the south channel, viens goûter!'],
     evening:['Skimming purple foam off my copper kettle while the loons start calling between the islands.'],
     rain:['Wet berries squash in the basket, câlisse, so we sit under canvas and eat the bruised ones with maple sugar.'],
     winter:['One spoon of July jam on January oatmeal brings the warm granite rock straight back to your kitchen.'],
     known:['Purple thumbs already! You’ve been raiding the south cracks yourself!'],
     trouble:['A black bear swam out hunting our jam kettle, tabarnac! Simone banged two pie tins till he paddled right back!','Sugar sack is getting thin for our last three baskets, ostie.'],
     about:['My sisters and I come out to these burned islands every August since we were girls in Nipissing village.','Nothing beats sleeping on warm stone with the smell of boiling jam drifting through the pines.']}},
   {id:'simone',name:'Simone Labelle',sex:'f',age:49,trade:'jam boiler',looks:'tin skimmer in her hand, red scarf tied over grey-streaked hair, sharp grin',temper:'feisty',
    day:[[6,'fire','stokes'],[11,'fire','boils'],[16,'barrels','seals crocks'],[20,'tent']],home:'tent',
    lines:{
     hello:['Don’t breathe over my sealing wax! Every jar has to pop tight before we canoe back to Kiln.','Chased a three-hundred-pound bear back in the lake with two pie tins and my loudest voice. He’s cured!','Léo! Stop dipping bannock crusts into my cooling pan!'],
     again:['Odette picks clean; Claire talks to the chipmunks; I keep the fire steady and the bears polite.','Good jam takes equal parts berries, sugar and stubbornness.'],
     evening:['Wax poured neat across twelve stone crocks. Arms ache and smell like summer.'],
     rain:['Damp wood smokes up the jam if you’re careless. I keep dry birch bark tucked inside the tent.'],
     winter:['Come December every family on the south road knocks at my door asking if I’ve one spare crock left.'],
     known:['Taste off the wooden spoon! Just right, not too runny!'],
     trouble:['Need dry birch kindling; island driftwood burns too salty and fast for slow jam.','Saw strange men with rifles camping on the long island north of here. We steer wide of them.'],
     about:['Never met a bear or a tax collector who enjoyed loud tin plates.','Wild Nipissing berries grow sweeter on bare rock than anywhere in southern Ontario.']}},
   {id:'claire',name:'Claire Labelle',sex:'f',age:46,trade:'berry-picker',looks:'woven splint basket slung from her waist, humming softly, amused eyes',temper:'gentle',
    day:[[6,'crates','picks'],[12,'fire','rests'],[14,'crates','picks'],[20,'tent']],home:'tent',
    lines:{
     hello:['Check the narrow rock cracks where moss holds dew. Fattest berries hide there from the gulls.','A chipmunk sat right on my boot toe this morning with both cheeks blue as ink.','Our canoe rides two inches lower going home than coming out. Best kind of cargo.'],
     again:['Simone tells the bear story louder every evening. By Friday that bear will be wearing a top hat.','If you row past the stone cairn north-west of here, mind the submerged flat rock on the east side.'],
     evening:['Picking stray pine needles out of the afternoon pail while the lake goes pink.'],
     rain:['Smell of rain on warm sun-baked granite is the finest smell in the north.'],
     winter:['In winter I stitch splint baskets by the stove ready for next August’s picking.'],
     known:['Walk soft along the bare ridge; the best patches grow right beside the juniper.'],
     trouble:['Léo dropped my favourite tin berry-rake between two boulders and can’t quite reach the handle.','Gulls steal straight from an uncovered basket the second you turn your back.'],
     about:['Three sisters, one big canoe and three weeks away from laundry tubs and cow bells. Best holiday in Ontario.','You pick twice as fast when you’re not hurrying.']}},
   {id:'leo',name:'Léo Tremblay',sex:'m',age:12,trade:'berry-eater',looks:'chin stained bright violet, barefoot on warm rock, grin full of mischief',temper:'cheeky',
    day:[[7,'crates','nibbles'],[11,'canoe','skips stones'],[15,'fire','watches kettle'],[20,'tent']],home:'tent',
    lines:{
     hello:['Aunt Simone says my pail’s half full from gravity! I say the big ones jump right in my mouth!','Bet I can skip a flat stone seven times across this cove! My record’s nine!','Did you see the bear? Aunt Simone yelled so loud even the loons flew off!'],
     again:['Ma checks my tongue every noon to see how much jam I cost her. Today it’s dark blue.','I found a neat old stone box on the island north of here with shiny oil tins inside!'],
     evening:['Roasting a fat perch on a green willow stick before Aunt Simone chases me to bed.'],
     rain:['Rain turns the bare rock slick as a barn roof! Best sliding in Nipissing!'],
     winter:['Next summer Ma says I’m big enough to paddle the stern all the way from Red Kilns.'],
     known:['Want to see me hit nine skips? Watch that flat grey one!'],
     trouble:['Dropped Claire’s berry-rake down a rock crack chasing a snake. Still fishing for it with a forked stick.','Aunt Simone hid the cooled grunt pan on top of the tent pole.'],
     about:['Best week of the whole year! No hoeing turnips, no chopping kindling, just warm rocks and purple fingers.','Only rule on the island: don’t spill the full pail or you swim home.']}}
  ]
 },

 {id:'ties-and-tallow',size:'camp',kind:'Tie-hewers’ camp',on:'road',
  name:'Ties & Tallow',x:1480,z:-13200,yaw:-3.04,r:28,
  text:'A neat cedar-bark lean-to beside stacks of freshly squared railway ties off the north-east road, smelling of cedar chips, hot stone steam and broadaxe oil.',
  buildings:[{id:'lean',type:'leanto',x:0,z:-4,a:0,name:'Hewers’ Lean-to',seed:85}],
  props:[
   {id:'sawhorse',type:'sawhorse',x:-6,z:3,a:.2},{id:'woodpile',type:'woodpile',x:6,z:3,a:0},{type:'woodpile',x:8,z:-3,a:.2},
   {id:'fire',type:'fire',x:0,z:5,a:0},{type:'stones',x:-6,z:-4,a:0},{type:'kettle',x:1,z:5,a:0},{type:'lantern',x:-2,z:3,a:0}
  ],
  paths:[[0,28,0,-2,1.3]],
  finds:[{id:'hewer-chalk',x:6,z:3,y:.8,label:'Check the top cedar tie stack',text:'A tally bundle of four crisp maple pins and a coin wedged under the chalk marker.',give:{peg:4,gold:1}}],
  people:[
   {id:'vaino',name:'Väinö Korhonen',sex:'m',age:38,craft:'broadaxe lead',looks:'broad chest, linen shirt rolled past sun-browned elbows, broadaxe bevel polished bright',temper:'dry',
    day:[[6,'sawhorse','scores'],[12,'fire','eats'],[13,'woodpile','hews'],[20,'lean']],home:'lean',
    trade:{sells:{wood:2,peg:1},buys:{food:2,oil:3,meat:4}},
    lines:{
     hello:['Stand on the right side of the log. Left side is where the twelve-inch broadaxe lands.','Cousin Onni at Cinder Switch claims we hide thin ties underneath. Tell him come measure with his own thumb!','Eight feet long, two flat faces, twenty-eight ties a day. Good dry cedar holds a spike twenty years.'],
     again:['Heated stones behind the lean-to for a proper steam wash at dusk. Only way to clear cedar dust.','Road east of here runs along the north edge of the reserve; we cut strictly north of the gravel.'],
     evening:['Broadaxe oiled with mutton tallow, stones hissing under a ladle of creek water. Cleanest men on the line.'],
     rain:['Wet cedar peels smooth, though the broadaxe wants a firm grip.'],
     winter:['Frost makes cedar ring like bell-metal under the scoring axe.'],
     known:['You stood clear of the chip line without being told. Good sense.'],
     trouble:['A buyer tried culling six sound ties for one pin-knot. Sanna sold him all six plus two extra.','Need fresh mutton tallow or oil to keep the blades bright in damp air.'],
     about:['Came from Ostrobothnia with Onni and Armo. Finns know two things better than anybody: broadaxes and hot stones.','A crooked tie makes a crooked rail; my name stays chalked on every stack.']}},
   {id:'armo',name:'Armo Korhonen',sex:'m',age:31,trade:'bark peeler & scorer',looks:'spud-bar tucked under his arm, pale braided moustache, resin on his trousers',temper:'cheerful',
    day:[[6,'woodpile','peels'],[12,'fire','eats'],[13,'sawhorse','scores'],[20,'lean']],home:'lean',
    lines:{
     hello:['Peel the bark clean before the broadaxe hits, or grit dulls Väinö’s edge and he glares till Friday!','Thirty ties scored before noon! Beat Onni’s best day by six, even if he won’t believe it!','Smell fresh cedar shavings? Keeps moths out of wool and keeps the camp smelling clean.'],
     again:['Sanna keeps our tally book sharper than a bank clerk. Nobody cheats three Korhonens twice.','That ditched railway handcar east of here had a funny note chalked inside the lid.'],
     evening:['Throwing cold water on the hot sauna stones while Väinö shouts it isn’t hot enough yet.'],
     rain:['Rain loosens bark right off the log. I finish two hours ahead of the axe.'],
     winter:['Winter snow stacks make a fine wall to hold steam round the hot stones.'],
     known:['Still got your eyebrows? Good, don’t sit too close to the steam stones!'],
     trouble:['Chipped my bark-spud on an iron spike buried in a cedar. Someone nailed a sign there twenty years back!','Porcupine chewed the salty sweat right out of my axe handle last night.'],
     about:['Score the log every eight inches with a chopping axe, then Väinö planes it smooth as a table with the broadaxe.','Good rhythm makes eight hours feel like four.']}},
   {id:'sanna',name:'Sanna Korhonen',sex:'f',age:35,craft:'camp cook & tally-keeper',looks:'blue wool kerchief, wooden tally-board on a cord, calm direct gaze',temper:'shrewd',
    day:[[5,'fire','bakes rye'],[11,'woodpile','tallies'],[16,'fire','cooks'],[20,'lean']],home:'lean',
    trade:{sells:{bannock:2,stew:3},buys:{berries:2,fish:2,grain:3}},
    lines:{
     hello:['Two hundred fourteen ties stacked and counted twice. Tell the railway buyer to bring silver, not excuses.','Fresh dark bannock and hot stew if you’re walking the north road. Cash or clean berries.','Väinö and Armo swing the steel; I keep the tally, cook the pot and win the arguments.'],
     again:['Louise Gagnon at Cinder Switch is the only scaler on this line whose count matches mine to the stick.','Bring fresh lake fish and I’ll trade warm bread straight off the iron.'],
     evening:['Counting chalk marks against my notebook while the stew simmers low.'],
     rain:['Tarp rigged tight over the bread box. Nothing spoils morale faster than wet flour.'],
     winter:['Bake rye loaves hard enough to keep a month in a snowbank, then steam them soft over the kettle.'],
     known:['Good, you didn’t lean on the fresh chalk marks. Take a warm heel of bread.'],
     trouble:['North Bay tie-buyer brought a tape two inches short. Laid my yardstick beside it; his ears turned red.','A red fox keeps sneaking up to sniff our tallow pot after dark.'],
     about:['Taught myself English arithmetic from railway freight tables during our first winter in Sudbury. Paid for itself ten times over.','An honest stack doesn’t fear any scaler’s rule.']}}
  ]
 },

 {id:'tinker-wagon',size:'camp',kind:'Travelling tinkers’ camp',on:'road',
  name:'Solder & Springs',x:-7690,z:2260,yaw:0,r:34,
  text:'A painted tinker’s cart and canvas awning pulled off the south colonization road, rattling with tin pots, brass clock gears and a treadle grindstone.',
  buildings:[{id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Tinkers’ Awning',seed:86}],
  props:[
   {type:'cart',x:4.8,z:8,a:-.35},{id:'grindstone',type:'grindstone',x:-4.2,z:8.5,a:.2},{id:'fire',type:'fire',x:-4.8,z:4,a:0},
   {id:'table',type:'table',x:-2.8,z:1.5,a:0},{type:'crates',x:5.5,z:11.5,a:.2},{type:'barrels',x:-5.8,z:11,a:0},
   {type:'lantern',x:-2.8,z:10,a:0},{type:'lantern',x:3,z:10,a:0},
   {type:'sign',x:4.2,z:14,a:0,text:'KETTLES SOLDERED 5c\nCLOCKS COAXED TO LIFE'}
  ],
  paths:[[0,34,0,-2,1.4]],
  beasts:[{kind:'horse',x:8,z:1,n:1}],
  finds:[{id:'brass-springs',x:-2.8,z:1.5,y:.9,label:'Inspect the brass repair tray',text:'Two spare wooden pins, a packet of iron tacks and two tarnished silver coins.',give:{peg:2,gold:2}}],
  people:[
   {id:'milo',name:'Milo Vance',sex:'m',age:52,craft:'kettle-mender',looks:'tin-solder burns on his thumbs, leather apron full of rivets, crooked grin',temper:'garrulous',
    day:[[7,'fire','heats irons'],[11,'grindstone','sharpens'],[16,'table','solders'],[21,'tent']],home:'tent',
    trade:{sells:{tools:5,wedge:4,peg:1},buys:{ore:4,bar:5,oil:3}},
    lines:{
     hello:['Leaky kettle, dull axe, bent lantern bail? Drop it on the table before the solder cools!','Every farmhouse between Elmwatch and Red Kilns has at least one copper pot I’ve patched twice.','My niece Clara teaches at Harrow Cove. Told her don’t let the boys hit my grindstone with rocks.'],
     again:['Barney at Harrow Cove swears he’ll buy a kettle when his cart rolls. Been swearing since the Jubilee.','Need sharp tools or a clean splitting wedge? I trade fair for iron or lamp oil.'],
     evening:['Charcoal brazier dying down, tin clippings swept into the scrap bucket. Waste nothing, patch everything.'],
     rain:['Rain drives every farmer’s leaky bucket straight to my awning. Best weather for my purse!'],
     winter:['We winter in a warm shed near Driftwood mending sleigh bells and snowshoe harness.'],
     known:['Your knife edge still holding? One pass on my wet stone keeps it singing a month.'],
     trouble:['A settler’s dog stole my copper riveting hammer yesterday. Found it buried by an ox-yoke fence!','Solder bar’s running low till we reach Red Kilns.'],
     about:['Thirty years travelling back roads from Muskoka to Nipissing. You can tell a whole family’s history by how many patches sit on their tea-kettle.','Never throw away good tin just because it got a hole in its boots.']}},
   {id:'ruth',name:'Ruth Vance',sex:'f',age:48,trade:'clock-fixer',looks:'jeweller’s loupe pinned to her collar, steady fingers, amused patience',temper:'dry',
    day:[[7,'table','repairs'],[12,'fire','brews'],[14,'table','oils gears'],[21,'tent']],home:'tent',
    lines:{
     hello:['Mind the table! Fourteen tiny brass clock wheels sit on that cloth; one sneeze costs me two hours.','Half the clocks on this road stopped because somebody oiled them with goose grease or bacon fat.','I mend springs, true pendulums, and tell farmers when their tall clock is only fit for mice.'],
     again:['Clara Vance brought her father’s watch after ringing the school bell bent the hairspring. Fixed in ten!','Milo shouts at leaky kettles; I whisper to mainsprings. Between us we keep the south shore ticking.'],
     evening:['Packing brass screws into pillboxes before the lantern moths start landing in my oil cup.'],
     rain:['Damp rusts steel balance springs overnight if the lid stays open a minute too long.'],
     winter:['Cold thickens clock oil till every parlour chiming clock runs twenty minutes slow by morning.'],
     known:['Thanks for stepping softly by the bench. Last fellow stamped his boot and bounced three screws in the grass.'],
     trouble:['A St. Jude’s settler brought a cuckoo clock whose wooden bird only pops out to wheeze at half-past four.','Running short of fine whale oil for watch jewels.'],
     about:['Learned watchmaking from my father in Peterborough before marrying Milo and taking to the road.','Time out in the bush doesn’t care about seconds, except when a train or a dinner bell is involved.']}}
  ]
 },

 {id:'herb-root-camp',size:'camp',kind:'Root & gum gatherers',on:'bush',
  name:'Spruce-Gum Kettle',x:-5350,z:-11650,yaw:0,r:20,
  text:'A low birch-bark lean-to in the mixed spruce bush north-west of Brinecourt, fragrant with simmering spruce gum, bundles of dried yarrow and peeled willow bark.',
  buildings:[{id:'lean',type:'leanto',x:0,z:-4,a:0,name:'Herbalists’ Lean-to',seed:87}],
  props:[
   {id:'fire',type:'fire',x:0,z:4,a:0},{type:'kettle',x:0,z:4,a:0},{id:'table',type:'table',x:5,z:1,a:.2},
   {id:'woodpile',type:'woodpile',x:-6,z:2,a:0},{id:'crates',type:'crates',x:-5,z:-3,a:.1},{type:'lantern',x:2,z:2,a:0}
  ],
  paths:[[0,14,0,-2,1.1]],
  finds:[{id:'herb-bundle',x:5,z:1,y:.8,label:'Check the drying herb rack',text:'Fresh-bundled willow bark, yarrow flowers and a clean tin of spruce gum salve.',give:{willow:2,yarrow:2,salve:1}}],
  people:[
   {id:'marta',name:'Marta Lind',sex:'f',age:58,craft:'herbalist',days:[54,45],looks:'grey braid wrapped in linen, resin-scented apron, sharp dark eyes',temper:'calm',
    day:[[6,'table','sorts herbs'],[11,'fire','simmers gum'],[16,'table','packs'],[20,'lean']],home:'lean',
    trade:{sells:{willowtea:3,salve:4,poultice:3,gum:2,yarrow:2,willow:2},buys:{berries:2,sugar:3,cloth:4}},
    lines:{
     hello:['Smell that kettle? Pure spruce gum straining through cloth. Seals an axe-cut cleaner than town tar.','Willow for knees, yarrow for cuts, juniper for colds, and leave water hemlock strictly in the swamp.','Need willow tea or spruce salve? Lumber camps buy half my pots before November.'],
     again:['Old Alistair McLennan down south of the lake swears by my willow bark tea. Sensible man.','Yves strips willow clean without girdling a single bush. Take only what grows back.'],
     evening:['Straining clear amber gum into tin boxes before the night chill stiffens the pot.'],
     rain:['Never gather yarrow blossoms wet; they mildew in the bundle before dusk. Good day to boil gum instead.'],
     winter:['In winter we sell stored salves and teas at Saint Orra and Sturgeon Falls and rest our boots.'],
     known:['You didn’t brush against the drying rack. Take a sprig of yarrow for your pocket.'],
     trouble:['A bold spruce grouse keeps pecking at my drying juniper berries whenever I step down to the creek.','Clean cheesecloth’s getting scarce; bring cloth if you want fair trade.'],
     about:['Learned northern plants from my mother in Karelia and found half the same roots thriving round Lake Nipissing.','The woods hand you everything you need for a cut or a fever, long as you learn which leaf to leave alone.']}},
   {id:'yves',name:'Yves Gagnon',sex:'m',age:44,trade:'bark & gum gatherer',days:[54,45],looks:'curved gum-chisel on a long pole, sap-stained sleeves, soft-spoken smile',temper:'patient',
    day:[[6,'woodpile','checks poles'],[10,'crates','packs bark'],[15,'fire','stokes'],[20,'lean']],home:'lean',
    lines:{
     hello:['See this tin cup under my chisel? Pop an amber gum blister fifteen feet up a spruce and catch it clean!','Every lumberjack on the north shore chews spruce gum to keep his jaw busy and his teeth tight.','My cousin Louise scales timber up at Cinder Switch. She measures the wood; I take the tears off the bark.'],
     again:['Walked past an old copper dye-kettle abandoned in the bush west of Saint Orra. Still smells of walnut hulls.','Good willow grows along wet creek banks where the spring water runs sweet.'],
     evening:['Scraping hardened sap off my chisel blade beside the coals. Sweetest smoke in Ontario.'],
     rain:['Wet bark smells strong and helps me spot fresh gum seams even in dull light.'],
     winter:['Winter’s actually best for spruce gum! Freezes brittle so one tap pops a lump clean into the cup.'],
     known:['Quiet eyes, steady pace. You’d spot a gum seam at twenty paces.'],
     trouble:['Snapped my long ash pole reaching twenty feet up a spruce for a gold lump. Spliced it with rawhide.','Raccoons got into our spare blueberry basket last night and washed half the berries in the kettle water.'],
     about:['Worked the shanties ten years till a falling branch stiffened my left shoulder. Gathering gum and bark pays gentler and keeps me in the trees.','Never cut deeper than the outer bark; hurt the tree and it stops giving.']}}
  ]
 }
 // ── 45 STOPS (15 road, 15 bush, 15 shore/island; 3 multi-stop chains) ──

 // Chain A: Paymaster's Mileposts (North Railway & Bush)
 ,{id:'milepost-zero',size:'stop',kind:'Railway milepost',on:'road',name:'Milepost Zero',x:-7510,z:-14700,yaw:2.7,r:15,
  text:'A freshly whitewashed cedar post nailed with a tin board that reads "0 MILES TO EVERYWHERE" and a bent brass arrow pointing north into the timber.',
  props:[
   {type:'sign',x:0,z:0,a:0,text:'0 MILES TO EVERYWHERE'},
   {type:'stones',x:-2,z:-1,a:.3},{type:'stump',x:3,z:-2,a:0},{type:'lantern',x:-1.2,z:.6,a:0}
  ],
  paths:[[0,0,0,9,1.0]],
  finds:[
   {id:'arrow',x:0,z:0,y:1.1,label:'Inspect the brass arrow',text:'Scratched on the back of the brass arrow in neat railway copperplate: "Paymaster’s kettle sits in the hollow cedar two-thirds of a mile northeast behind the grade." Two tarnished dimes sit on the nail ledge.',give:{gold:2}}
  ]
 },
 {id:'pay-kettle-stump',size:'stop',kind:'Hollow cedar stump',on:'bush',name:'Pay-Kettle Stump',x:1000,z:-15500,yaw:0,r:15,
  text:'A broad-shouldered cedar stump charred hollow inside, fitted with a soot-black iron kettle and a row of chalk tallies along the bark.',
  props:[
   {type:'stump',x:0,z:0,a:0},{type:'kettle',x:1,z:1,a:.4},{type:'woodpile',x:-3,z:-2,a:.2},{type:'crates',x:3,z:-1,a:-.3}
  ],
  paths:[[0,0,0,6,.9]],
  finds:[
   {id:'tally',x:1,z:1,y:.7,label:'Reach inside the pay kettle',text:'Wrapped in greased oilcloth under a false bottom is a pencil note: "Moved the brass wage tin six miles east along the north road past Brinecourt to the ditched handcar where the grade swings south." A pinch of tea and a coin rattle in the cloth.',give:{gold:3,willowtea:1}}
  ]
 },
 {
  id: "handcar-ditch",
  size: "stop",
  kind: "Ditched handcar",
  on: "road",
  name: "Handcar Ditch",
  x: 2960,
  z: -13380,
  yaw: 0.13,
  r: 15,
  text: "A railway pump-car sits nose-down in the ditch alders with one oval wheel and a chalked warning on the beam.",
  sight: [
   [
    0,
    22,
    8
   ]
  ],
  props: [
   {
    id: "car",
    type: "sign",
    custom: "handcar",
    x: 0,
    z: 0,
    a: 0
   },
   {
    id: "sign",
    type: "sign",
    x: 2.6,
    z: 1.2,
    a: -0.25,
    text: "BRAKE STICKS ON TUESDAYS"
   }
  ],
  paths: [
   [
    0,
    -2,
    0,
    12,
    0.8
   ]
  ],
  doings: [
   {
    id: "pump",
    do: "turn",
    x: 0.8,
    z: 0.8,
    y: 0.9,
    label: "Pump the iron walking-beam",
    flag: "pumped-handcar",
    lines: [
     "The gears groan three teeth forward and lock with a sharp metallic clack.",
     "The bent front wheel lifts an inch out of the mud and settles back."
    ],
    rain: "Rainwater spits out of the axle box with every stroke.",
    winter: "Rime cracks off the gear teeth as the handle moves."
   },
   {
    id: "listen-wheel",
    do: "listen",
    x: -0.6,
    z: 0.9,
    y: 0.6,
    label: "Hold an ear to the oval wheel",
    needs: "pumped-handcar",
    shut: "Work the walking-beam once first to wake the grease in the axle.",
    lines: [
     "A low iron hum still runs down the cast rim, like a freight three miles off.",
     "The spoke pings once in the cold air and goes still."
    ]
   }
  ],
  finds: [
   {
    id: "riddle",
    x: 0,
    z: 0,
    y: 0.8,
    label: "Check under the brake lever",
    text: "A crumpled pay slip is wedged behind the pawl: \"One mile due north of the iron culvert, past the third red cedar and the dry wash. Lift the flat granite cap.\" A grease tin and two iron spikes lie in the tool tray.",
    give: {
     grease: 1,
     spikes: 2
    }
   }
  ]
 },
 {id:'culvert-cache',size:'stop',kind:'Dry stone culvert',on:'bush',name:'Culvert Cache',x:3000,z:-15180,yaw:0,r:15,
  text:'A neatly laid dry-stone railway culvert spanning a long-dry cedar gully, its top capstone scraped clean by someone who knew where to pry.',
  props:[
   {type:'stones',x:0,z:0,a:0},{type:'crates',x:-2,z:1,a:.5},{type:'stump',x:3,z:-2,a:0},{type:'lantern',x:2,z:1,a:0}
  ],
  paths:[[0,-5,0,6,.9]],
  finds:[
   {id:'wagetin',x:0,z:0,y:.6,label:'Pry up the flat capstone',text:'Nested in cedar shavings beneath the granite slab is a dented paymaster’s tin holding a brass watch-key, fourteen silver dollars nobody ever claimed, a bottle of ink, and lamp oil.',give:{gold:14,ink:1,oil:1}}
  ]
 },

 // Chain B: Missing Bell-Buoy Ledger (Shores & Islands)
 {id:'driftwood-buoy',size:'stop',kind:'Washed-up buoy',on:'shore',wild:true,name:'Driftwood Buoy',x:-4560,z:1720,yaw:-1.96,r:15,
  sight:[[0,22,12],[0,-14,12]],
  text:'A red iron-banded spar buoy rolled high on the cobbles, trailing three fathoms of rusted mooring chain.',
  props:[
   {id:'buoy',type:'barrels',custom:'south-buoy',x:0,z:0,a:.2},{id:'cobbles',type:'stones',x:-2,z:-2,a:.2},
   {id:'seat',type:'bench',x:-3.2,z:3.2,a:.45},{id:'driftwood',type:'woodpile',x:-3,z:1,a:.9}
  ],
  paths:[[0,0,0,8,1.0],[0,2,-3.2,3.2,.9]],
  finds:[
   {id:'chart',x:0,z:0,y:.8,label:'Unscrew the buoy’s brass cap',text:'Inside is a rolled half-chart and a surveyor’s pencil stub: "Sight east-northeast five miles across the shoal to Iron Island’s red rock. Ignore your compass once your boots touch shore."',give:{gold:2,peg:2}}
  ],
  doings:[
   {id:'tap-buoy',do:'knock',x:0,z:1.0,y:.8,answer:2,label:'Rap the iron buoy hull',
    lines:['A deep hollow boom rolls out of the dry iron drum, shaking loose dry flakes of lake scale.'],
    again:['The iron answers quicker and higher than before, clear across the cobbles.'],
    rain:['Rain pings sharp off the curved iron rim while the hollow inside hums low.'],
    night:['The hollow knock travels out over the black shoal and comes back thin off the point.'],
    flag:'buoy-rapped'},
   {id:'haul-chain',do:'turn',x:1.4,z:2.2,
    needs:'buoy-rapped',shut:'Rap the iron hull first to hear whether she is still dry inside.',
    label:'Haul two links of mooring chain up the rock',
    lines:['Two rusted links grind up through the wet cobbles, turning pale pebbles underneath. Links pulled ashore: {all}.'],
    again:['You drag another pair up the gravel; the red buoy shifts half an inch toward the pines. Total links pulled: {all}.']}
  ]
 },
 {id:'compass-boulder',size:'stop',kind:'Magnetic boulder',on:'island',wild:true,name:'Compass Boulder',x:2380,z:-1900,yaw:-2.36,r:15,
  sight:[[0,22,12],[0,-14,12]],
  text:'Dark ironstone on the flank of Iron Island. Loose hobnails and a bent pocket knife cling flat to its eastern seam.',
  props:[
   {id:'ironstone',type:'stones',custom:'south-ironstone',x:0,z:0,a:0},{id:'notice',type:'sign',x:3,z:1,a:-.4,text:'IRON ISLAND\nDO NOT TRUST YOUR NEEDLE'},
   {id:'stump',type:'stump',x:-3,z:-2,a:0}
  ],
  paths:[[0,0,0,8,1.0],[0,1,-2,2,.9],[0,0,-3,-2,.9]],
  finds:[
   {id:'seamnote',x:0,z:0,y:.9,label:'Pull the waxed slip from the ironstone seam',text:'A lead-weighted scrap tucked into the magnetic crack reads: "Compass swings forty degrees off true on this rock. Sight two and a quarter miles south-southeast by eye to Sandy Island’s west bell-post." A chunk of heavy iron ore flakes loose beside it.',give:{ore:2,gold:2}}
  ],
  people:[
   {id:'jasper',name:'Jasper Penrose',sex:'m',age:67,craft:'retired chartmaker',
    looks:'brass pocket compass on a watch chain, ink-stained thumbs, faded tweed coat',temper:'dry',
    day:[[6,[1.8,2.1],'tests needle'],[11,'stump','sketches shoals'],[16,[-2.0,2.2],'checks drift'],[20,[1.6,2.3],'watches stars']],
    lines:{
     hello:[
      'Forty-one degrees east of true at three paces. Forty-four at two. Put your pocket watch away if you like keeping noon.',
      'Steamers pass half a mile north and swear the helmsman drank his breakfast. It is only ten thousand tons of iron under our heels.'
     ],
     again:[
      'Still pulling forty-one and a half. Checked it against Polaris at midnight and against the sun at six.',
      'Brought another nail? Press it on the east flank and watch the last quarter-inch.'
     ],
     evening:[
      'Best bearing on Nipissing is a clear star, not a bit of magnetized wire in a brass case.'
     ],
     rain:[
      'Wet ironstone pulls neither harder nor softer. Rain only fogs the compass glass.'
     ],
     winter:[
      'Ice locks the shoal still, so I measure from the shore crack straight out to Sandy Island with a chain.'
     ],
     known:[
      'You read the needle clean last time. Try the upper seam today; it adds two degrees.'
     ],
     trouble:[
      'A surveyor from North Bay argued with this boulder for an hour and left his transit leaning west.'
     ],
     about:[
      'Charted Georgian Bay twenty years and retired here to watch brass needles lose their dignity.'
     ]
    }}
  ],
  doings:[
   {id:'test-needle',do:'measure',x:0,z:1.2,y:.8,label:'Hold a pocket compass to the ironstone',
    lines:['The blued needle snaps forty degrees off north and trembles hard against the glass.'],
    again:['This time the needle settles two degrees further east. Jasper jots reading {n} in his pocket book.'],
    night:['The needle flicks once toward the lamp, then locks dead onto the dark seam.'],
    flag:'iron-tested'},
   {id:'stick-nail',do:'vote',x:1.2,z:.4,y:.9,
    needs:'iron-tested',shut:'Watch what the boulder does to a compass needle first.',
    label:'Press a loose hobnail against the seam',
    lines:['The iron tack jumps the last quarter-inch out of your fingers and clings flat. Nails held by the rock: {all}.'],
    again:['Another tack clicks neatly into line beside the last one, pointing straight toward Sandy Island.']}
  ]
 },
 {id:'sand-bar-bell',size:'stop',kind:'Channel bell-post',on:'island',wild:true,name:'Sand-Bar Bell',x:730,z:1430,yaw:-2.36,r:15,
  sight:[[0,22,12],[0,-14,12]],
  text:'A weathered cedar post braced in beach cobbles. A green bronze clapper swings in every west gust.',
  props:[
   {id:'bellpost',type:'stones',custom:'south-sandbell',x:0,z:0,a:0},{id:'cobbles',type:'stones',x:-1,z:1,a:.5},
   {id:'seat',type:'bench',x:3,z:-1,a:-.3},{id:'casks',type:'barrels',x:-3,z:-1,a:.2}
  ],
  paths:[[0,0,0,8,1.0],[0,0,3,-1,.9]],
  finds:[
   {id:'bottle',x:0,z:0,y:1.0,label:'Untie the bottle wired inside the clapper',text:'The note inside smells of tar and cedar smoke: "October gale snapped the bell yoke. Stashed the spare beacon oil and silver two and a half miles south-southwest under the navigation cairn on the South Channel rock."',give:{gold:3,oil:1}}
  ],
  doings:[
   {id:'ring-sandbell',do:'ring',x:0,z:.9,y:1.1,sound:'bell-ship',label:'Swing the bronze clapper',
    lines:['One flat bronze note rolls low over the sandy shoal. Two gulls lift off the spit and settle back down.'],
    again:['The clapper swings freer on the salt-worn pin, and the note holds twice as long across the open water. Strokes counted: {all}.'],
    rain:['Rain softens the bronze into a slow muffled chime that stays close to the sand.'],
    night:['The single stroke carries across the dark channel and dies slowly among the far reeds.'],
    flag:'sandbell-rung'},
   {id:'sit-spit',do:'sit',x:3,z:-1,y:.48,a:-.3,
    needs:'sandbell-rung',shut:'Swing the clapper once first so the shoal knows you are ashore.',
    label:'Sit and listen for the wind stroke',
    lines:['Wait three breaths and a west puff nudges the clapper by itself, softer than your hand.'],
    again:['The west breeze keeps steady time against the bronze while shallow ripples lap the gravel.']}
  ]
 },
 {id:'channel-cairn-box',size:'stop',kind:'Navigation cairn',on:'island',wild:true,name:'Channel Cairn Box',x:2110,z:5310,yaw:0.39,r:15,
  sight:[[0,22,12],[0,-14,12]],
  text:'Whitewashed granite stacked waist-high on a windward South Channel point, topped with a soot-dark storm lantern.',
  props:[
   {id:'cairn',type:'stones',custom:'south-cairn',x:0,z:0,a:0},
   {id:'locker',type:'crates',x:-2,z:-1,a:.4},{id:'wood',type:'woodpile',x:3,z:-1,a:-.2}
  ],
  paths:[[0,0,0,8,1.0],[0,0,-2,-1,.9]],
  finds:[
   {id:'beaconbox',x:-2,z:-1,y:.6,label:'Open the tarred beacon locker',text:'Dry as a parlour drawer despite ten winters of spray: three cans of clear lamp oil, a flask of spirits for the tender, and twelve silver dollars in a canvas pouch.',give:{gold:12,oil:3,spirit:1}}
  ],
  doings:[
   {id:'trim-cairn',do:'light',x:0,z:1.2,y:1.0,label:'Trim and light the cairn lantern',
    lines:['You scrape the charred wick clean and touch a match to it. Warm yellow glass catches the windward granite.'],
    again:['The chimney is still warm from your last visit, and the flame lifts straight without smoking. Lamps trimmed here: {all}.'],
    rain:['The tin hood hisses gently while the fresh wick burns dry inside the glass.'],
    night:['The steady gold lamp lays a clear path across the black South Channel.'],
    flag:'cairn-lit'},
   {id:'add-stone',do:'sign-on',x:.9,z:-.4,y:.8,feet:41,
    needs:'cairn-lit',shut:'Tend the lantern first; no boatman stacks a dark cairn.',
    label:'Set a white granite stone on the cairn',
    lines:['You wedge a pale granite cobble neatly into the crown. The cairn now stands {feet} stones tall.'],
    again:['You balance a flatter cobble on top. {feet} white stones, plumb in the channel wind.']}
  ]
 },

 // Chain C: Colonization Seed-Swap (South Road & Bush)
 {id:'plough-in-a-birch',size:'stop',kind:'Grown-in plough',on:'road',name:'Plough in a Birch',x:-9880,z:2250,yaw:-0.3,r:15,
  sight:[[0,22,10]],
  text:'An iron breaking plough rides three feet off the ground, gripped fast in the fork of a white birch.',
  props:[
   {id:'birch',type:'stump',custom:'south-birch-plough',x:0,z:0,a:0},{id:'rail',type:'fence',x:-3,z:-1,a:.2},
   {id:'notice',type:'sign',x:2,z:2,a:-.1,text:'FREE TO WHOEVER\nUNGROWS THE TREE'},
   {id:'rocks',type:'stones',x:3,z:-2,a:.5}
  ],
  paths:[[0,0,0,9,1.0],[0,1,-3,-1,.9],[0,0,3,-2,.9]],
  finds:[
   {id:'tintag',x:0,z:0,y:.9,label:'Read the tin tag wired to the share',text:'Stamped with a cold chisel: "McLeod swapped this plough for twelve apple grafts in ’88. Spare roots left in the stone cellar one mile south-southwest in the maple." A leather strap and whetstone hang from the beam.',give:{leather:1,wedge:1}}
  ],
  people:[
   {id:'hector',name:'Hector Dewar',sex:'m',age:62,craft:'fence mender',
    looks:'leather vest, iron staples in his pocket, heavy grey brows',temper:'dry',
    day:[[6,'rail','checks rails'],[11,'birch','checks bark'],[16,'rocks','files staples'],[20,'rail','leans on post']],
    lines:{
     hello:[
      'Still there. Birch wins.',
      'Good iron share too. Try lifting it if you want a sore back.'
     ],
     again:[
      'Up another quarter-inch since May. Slowest hoist in Ontario.',
      'Bring a saw and I will still bet on the birch.'
     ],
     evening:[
      'Quiet road after six. Tree grows mostly at night, I think.'
     ],
     rain:[
      'Wet bark shines white. Iron stays red. Neither complains.'
     ],
     winter:[
      'Snow drifts up to the share in January so it almost looks like it is ploughing again.'
     ],
     known:[
      'You had a fair pull last time. Still did not move it.'
     ],
     trouble:[
      'Two teamsters hitched a mare to the beam in ninety-two. Broke the whiffletree. Tree stayed put.'
     ],
     about:[
      'McLeod leaned it there for lunch in eighty-eight. Longest lunch on the south road.'
     ]
    }}
  ],
  doings:[
   {id:'tug-plough',do:'turn',x:0,z:1.0,y:.9,label:'Try the iron plough handles',
    lines:['You put both shoulders under the ash handles. The white birch does not give a sixteenth of an inch.'],
    again:['You try the left handle first this time; the bark creaks politely and keeps the share. Travellers defeated: {all}.'],
    winter:['Frost makes the iron ring sharp against your mittens while the birch holds fast.'],
    flag:'plough-tugged'},
   {id:'notch-bark',do:'measure',x:-1.1,z:.8,y:.9,feet:40,
    needs:'plough-tugged',shut:'Try lifting the plough first. Everybody thinks they can.',
    label:'Measure how high the birch has lifted it',
    lines:['Forty inches clean off the turf, up half an inch since autumn. Hector nods once.'],
    again:['The white bark has swallowed another slice of the beam: {feet} inches off the grass and still climbing.']}
  ]
 },
 {id:'root-cellar-hatch',size:'stop',kind:'Orphan root cellar',on:'bush',wild:true,name:'Root-Cellar Hatch',x:-9540,z:3800,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A fieldstone cellar mound standing alone in second-growth maple, its cedar hatch bolted tight against porcupines.',
  props:[
   {id:'mound',type:'stones',custom:'south-cellar-mound',x:0,z:0,a:0},{id:'seedbin',type:'crates',x:2,z:1,a:.3},{id:'casks',type:'barrels',x:-2,z:1,a:-.2},
   {id:'notice',type:'sign',x:0,z:3,a:0,text:'SHUT THE HATCH\nSKUNKS DON’T PAY RENT'}
  ],
  paths:[[0,-4,0,6,.9],[0,1,2,1,.9]],
  finds:[
   {id:'slatenote',x:2,z:1,y:.7,label:'Lift the slate off the seed bin',text:'Chalked on the underside of the slate: "Moved the grafted whips six and a half miles southeast onto the high gravel ridge deep in the spruce. Bring a jug in autumn." Two dry oatcakes and a sugar twist sit in a tin.',give:{oatcakes:2,sugar:1,gold:2}}
  ],
  doings:[
   {id:'knock-hatch',do:'knock',x:0,z:1.2,y:.7,answer:1,sound:'wood',label:'Rap the bolted cedar hatch',
    lines:['The dry cedar rings hollow over cold stone. Two heartbeats later, something small taps once against the underside.'],
    again:['One neat answering tap comes back sooner this time, as though the cellar tenant knows your bootstep. Knocks counted: {all}.'],
    rain:['Rain drums steady on the fieldstone mound while a dry scrape answers from beneath the latch.'],
    night:['Your knock drops straight into the dark cellar; a quiet rustle shifts the straw below.'],
    flag:'cellar-knocked'},
   {id:'listen-cellar',do:'listen',x:-.9,z:1.1,y:.6,sound:'squirrel',
    needs:'cellar-knocked',shut:'Rap the cedar hatch first to hear whether the cellar is empty.',
    label:'Put an ear to the cellar crack',
    lines:['Cool root-earth air rises through the seam, along with the tiny dry click of claws settling back into old turnip crates.'],
    again:['Only calm breathing and the smell of cedar bark and frost-sweet dirt. Whatever lives downstairs is staying put.']}
  ]
 },
 {id:'grafted-apple-tree',size:'stop',kind:'Bush orchard',on:'bush',wild:true,name:'Grafted Apple Tree',x:-2460,z:11540,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'Three gnarled apple trees thriving inside a sunlit pocket of black spruce, fenced against deer with woven cedar poles.',
  props:[
   {id:'orchard',type:'garden',custom:'south-apple-trees',x:0,z:0,a:0},{id:'seat',type:'bench',x:3,z:2,a:-.4},
   {id:'casks',type:'barrels',x:-3,z:1,a:.3}
  ],
  paths:[[0,-4,0,6,.9],[0,1,3,2,.9],[0,1,-3,1,.9]],
  finds:[
   {id:'ciderjug',x:-3,z:1,y:.8,label:'Check the cool barrel behind the fence',text:'Tucked in damp moss are two bottles of sharp orchard cordial, three maple cakes, two bags of sugar, and six silver coins left by some grateful traveller who came before you.',give:{gold:6,maple:3,cordial:2,sugar:2}}
  ],
  people:[
   {id:'caleb',name:'Caleb Braddock',sex:'m',age:63,craft:'orchardist',days:[106,97],
    looks:'pruning knife looped to his belt, grey wool waistcoat, twigs caught in his cap band',temper:'warm',
    day:[[6,[1.6,2.4],'checks grafts'],[11,'casks','turns moss'],[15,'seat','whittles scions'],[19,[-1.8,2.4],'mends cedar fence']],
    lines:{
     hello:[
      'Keep the cedar gate shut behind you. Every white-tail in two townships knows these branches drop sweet fruit.',
      'Fameuse scions set onto wild crabapple rootstock back in eighty-six. Nobody believed apples would hold ten miles deep in black spruce.'
     ],
     again:[
      'Back for another windfall? The sun-side limb ripened twice as red since your last walk through.',
      'Take a seat on the tamarack bench. Apples taste better when you do not eat them in a hurry.'
     ],
     evening:[
      'Dusk cools the gravel hollow fast and locks the sugar right into the skins.'
     ],
     rain:[
      'Soft rain swells the late fruit without bruising it. Best afternoon to sit dry under spruce boughs.'
     ],
     winter:[
      'Wrapped every trunk in birch bark against the hares. Come April those buds will wake like nothing happened.'
     ],
     known:[
      'You remembered the latch. Help yourself to a red one off the south bough.'
     ],
     trouble:[
      'A porcupine climbed the eastern tree last autumn and dropped twenty clean apples straight onto my hat.'
     ],
     about:[
      'Cleared no meadow, built no barn, just carried three tin tubes of live twigs in my coat pocket and found warm gravel.'
     ]
    }}
  ],
  doings:[
   {id:'taste-apple',do:'feed',x:.8,z:1.2,y:.9,sound:'food',label:'Pick a frost-sweet windfall from the grass',
    lines:['Crisp skin, sharp green juice, and a sudden smell of late-September sun right in the middle of the black spruce.'],
    again:['Sweeter than the first visit; the cool nights have turned the pips dark. Windfalls shared here: {all}.'],
    winter:['Frozen hard as a marble until you warm a cheek of it in your palm, then pure honeyed cider.'],
    flag:'apple-tasted'},
   {id:'rest-orchard',do:'sit',x:3,z:2,y:.48,a:-.4,
    needs:'apple-tasted',shut:'Try one of Caleb’s apples first; he watches to see if you wince at the tartness.',
    label:'Sit in the pocket of warm sun',
    lines:['Spruce needles hush the wind outside the cedar rails while red apples knock softly overhead.'],
    again:['You sit long enough for a chickadee to drop onto the fence rail and study your boots.']}
  ]
 },

 // 12 Other Roadside Stops
 {id:'double-stump-bridge',size:'stop',kind:'Toll footbridge',on:'road',name:'Double-Stump Bridge',x:-10140,z:-14620,yaw:-2.56,r:15,
  text:'Two squared cedar stringers pinned across a completely dry ditch, guarded by a shingle toll-box nailed to a stump.',
  props:[
   {type:'footbridge',x:0,z:3,to:[0,-3]},{type:'stump',x:2.6,z:3.2,a:0},
   {type:'sign',x:3.2,z:4.5,a:.15,text:'BRIDGE TOLL\nONE BUTTON OR A GOOD LIE'},{type:'stones',x:-2.5,z:2.5,a:.4}
  ],
  paths:[[0,3,0,9,1.1],[0,3,2,2.4,1.0]],
  finds:[
   {id:'tolltin',x:3,z:2,y:.8,label:'Shake the shingle toll-box',text:'Inside are eleven bone buttons, a brass waistcoat pin, and three copper coins wrapped in a paper reading "Bridge is dry, paid anyway."',give:{gold:3,cloth:1}}
  ]
 },
 {id:'iron-rail-anvil',size:'stop',kind:'Roadside rail anvil',on:'road',name:'Iron-Rail Anvil',x:780,z:-9320,yaw:0.02,r:15,
  text:'A six-foot stub of steel railway rail bolted crown-up to a fat pine block, polished bright by passing teamsters straightening wagon tires.',
  props:[
   {type:'stump',x:0,z:0,a:0},{type:'grindstone',x:2,z:-1,a:.5},{type:'woodpile',x:-3,z:-2,a:.1},{type:'trough',x:-2,z:2,a:0}
  ],
  paths:[[0,0,0,9,1.0]],
  finds:[
   {id:'scrapbar',x:0,z:0,y:.8,label:'Check the tool hollow behind the block',text:'Someone left a short billet of good bar iron, two wooden wedges, and a rag soaked in linseed oil for the next man with a bent axle.',give:{bar:1,wedge:2,oil:1}}
  ]
 },
 {id:'frozen-wheelbarrow',size:'stop',kind:'Mortar barrow',on:'road',name:'Frozen Wheelbarrow',x:1740,z:-9080,yaw:-0.98,r:15,
  text:'A contractor’s wooden wheelbarrow brimming with rock-hard Portland mortar and a bricklayer’s trowel set upright like a sword in stone.',
  props:[
   {type:'cart',x:0,z:0,a:.4},{type:'stones',x:-2,z:1,a:.1},{type:'crates',x:2,z:-2,a:-.3},
   {type:'sign',x:2,z:2,a:.2,text:'DINNER BELL RANG AT TWELVE'}
  ],
  paths:[[0,0,0,9,1.0]],
  finds:[
   {id:'trowelbox',x:2,z:-2,y:.6,label:'Rummage the mason’s lime crate',text:'The trowel is staying till the next ice age, but the crate beside it still holds a clean leather apron, a plumb-bob, and a spare iron hammer.',give:{tools:1,leather:1}}
  ]
 },
 {id:'railway-lunch-bench',size:'stop',kind:'High lunch bench',on:'road',name:'Railway Lunch Bench',x:1020,z:-10760,yaw:-2.36,r:15,
  text:'A rough spruce plank spiked five feet off the ground between two trees, plainly built for men who did not want to share dinner with stray dogs.',
  props:[
   {type:'bench',x:0,z:0,a:0},{type:'stump',x:-2,z:1,a:0},{type:'barrels',x:3,z:-1,a:.3},
   {type:'sign',x:2,z:2,a:-.2,text:'SHORT MEN EAT STANDING'}
  ],
  paths:[[0,0,0,9,1.0]],
  finds:[
   {id:'lunchpail',x:0,z:0,y:1.1,label:'Reach down the dented tin lunch pail',text:'Inside is a dry bannock wrapped in butcher paper, a heel of pemmican, and a note: "Take it, I caught the gravel train."',give:{bannock:1,pemmican:1,gold:1}}
  ]
 },
 {
  id: "post-rider-box",
  size: "stop",
  kind: "Three-slot mail post",
  on: "road",
  name: "Post-Rider Box",
  x: 6180,
  z: -14020,
  yaw: 0.32,
  r: 15,
  text: "Three cedar mail boxes hang crookedly from one tamarack post: WEST, EAST, and DON’T BOTHER.",
  sight: [
   [
    0,
    24,
    8
   ]
  ],
  buildings: [
   {
    id: "box-shed",
    type: "leanto",
    x: 0,
    z: -2.4,
    a: 0,
    paint: 9056039,
    seed: 204,
    open: true
   }
  ],
  props: [
   {
    id: "boxes",
    type: "crates",
    x: 0,
    z: -1.4,
    a: 0.1
   },
   {
    id: "lamp",
    type: "lantern",
    x: 2.3,
    z: -0.6,
    a: 0
   },
   {
    id: "sign",
    type: "sign",
    x: 2.6,
    z: 0.9,
    a: -0.2,
    text: "WEST / EAST / DON’T BOTHER"
   },
   {
    id: "hitch",
    type: "hitch",
    x: -2.8,
    z: 0.6,
    a: 0.2
   },
   {
    id: "bench",
    type: "bench",
    x: 3.1,
    z: 2.0,
    a: -0.35
   }
  ],
  beasts: [
   {
    kind: "horse",
    x: -2.8,
    z: 1.6,
    a: 0.4,
    r: 0.75,
    coat: "chestnut"
   }
  ],
  paths: [
   [
    0,
    -1,
    0,
    14,
    0.8
   ]
  ],
  doings: [
   {
    id: "post-slip",
    do: "sign-on",
    x: 0,
    z: 0.9,
    y: 1,
    label: "Slip a pencil note into the EAST box",
    flag: "posted-tamarack",
    shared: true,
    lines: [
     "Your note joins {all} others behind the tin flap. The tethered mare flicks an ear.",
     "The cedar lid claps shut with a dry snap."
    ]
   },
   {
    id: "sort-third",
    do: "return",
    x: 0.9,
    z: 0.7,
    y: 1,
    label: "Move a misdirected letter out of DON’T BOTHER",
    needs: "posted-tamarack",
    shut: "Try the EAST box first before meddling with the bottom slot.",
    lines: [
     "You transfer a rain-spotted bill of lading into WEST. The post leans a fraction straighter.",
     "Inside the bottom slot, a fresh postcard for North Bay waits for somebody braver."
    ]
   }
  ],
  finds: [
   {
    id: "thirdslot",
    x: 0,
    z: 0,
    y: 1,
    label: "Look inside the \"DON’T BOTHER\" box",
    text: "Full of unpaid timber bills, one polite apology from a horse trader in Mattawa, a fresh bottle of ink, and four silver coins taped to a postcard.",
    give: {
     gold: 4,
     ink: 1
    }
   }
  ]
 },
 {id:'stump-puller-tripod',size:'stop',kind:'Timber stump puller',on:'road',name:'Stump-Puller Tripod',x:-7920,z:2320,yaw:3.14,r:15,
  sight:[[0,22,10]],
  text:'A pine A-frame straddles a broad white-pine stump. Two iron chains lie snapped on the grass; a quiet ox chews beside them.',
  props:[
   {id:'stump',type:'stump',custom:'south-tripod',x:0,z:0,a:0},{id:'frame',type:'sawhorse',x:3,z:-1,a:.5},
   {id:'wood',type:'woodpile',x:-3,z:-2,a:-.2},{id:'notice',type:'sign',x:2,z:2,a:.1,text:'STUMP 3, FARMER 0'}
  ],
  beasts:[{kind:'ox',x:-2.2,z:2.0,n:1}],
  paths:[[0,0,0,9,1.0],[0,1,-2.2,2.0,.9]],
  finds:[
   {id:'chainhook',x:3,z:-1,y:.7,label:'Gather the spare gear by the tripod',text:'Coiled beside the broken link are two sound iron spikes, three oak pegs, and a tin of tallow grease left for the next attempt.',give:{spikes:2,peg:3,grease:1}}
  ],
  doings:[
   {id:'heave-tripod',do:'turn',x:0,z:1.1,y:.8,label:'Throw your weight on the winch lever',
    lines:['The pine frame groans, the last chain sings tight, and the white-pine root does not budge a hair.'],
    again:['You take a fresh grip on the oak bar while the ox watches without interrupting his cud. Attempts logged: {all}, stump still undefeated.'],
    rain:['Wet pine creaks loud under the iron ring, and your boots slide an inch in the mud.'],
    flag:'stump-heaved'},
   {id:'pat-ox',do:'feed',x:-2.2,z:2.0,
    needs:'stump-heaved',shut:'Take a turn on the lever first so the ox respects your opinion.',
    label:'Scratch the retired ox behind the horns',
    lines:['He lowers his wide forehead into your palm and lets out a long warm breath over the grass.'],
    again:['He swings his shoulder round to meet you as soon as you step off the lever.']}
  ]
 },
 {id:'ox-yoke-fence',size:'stop',kind:'Yoke-timber road gate',on:'road',name:'Ox-Yoke Fence',x:-7200,z:2200,yaw:0.17,r:15,
  sight:[[0,22,10]],
  text:'Six retired maple ox yokes wired end to end across the gap, hung with a small brass harness bell.',
  props:[
   {id:'gate',type:'fence',custom:'south-yoke-gate',x:0,z:0,a:0},{id:'notice',type:'sign',x:3,z:1,a:-.2,text:'OPEN IF YOU CAN LIFT IT'},
   {id:'trough',type:'trough',x:-3,z:2,a:.1},{id:'hitch',type:'hitch',x:3,z:-2,a:0}
  ],
  paths:[[0,0,0,9,1.0]],
  finds:[
   {id:'yokepin',x:0,z:0,y:.9,label:'Check the wire pocket on the centre yoke',text:'Whoever built the gate tucked a spare leather harness strap, a brass bell, and two silver coins inside the bow slot for anybody who actually shuts it after them.',give:{leather:2,gold:2}}
  ],
  doings:[
   {id:'swing-yokes',do:'turn',x:0,z:1.1,y:.9,sound:'bell-ship',label:'Heave the six-yoke gate open',
    lines:['All six maple yokes groan round on the iron pintle and the brass harness bell clinks once in surprise.'],
    again:['Your hand finds the worn smooth notch in the third bow, and the whole gate swings half a turn easier. Swings counted: {all}.'],
    rain:['Rain-swollen maple takes both shoulders and a planted boot heel to move a foot.'],
    flag:'yoke-swung'},
   {id:'latch-yokes',do:'knock',x:1.2,z:.6,y:.9,
    needs:'yoke-swung',shut:'Lift the gate first before testing the latch.',
    label:'Drop the hickory bow-pin home',
    lines:['The hickory pin thumps cleanly into the socket and the six yokes stand square across the gap again.'],
    again:['One crisp tap seats the pin; somebody has rubbed tallow into the socket since your last crossing.']}
  ]
 },
 {id:'potash-kettle-pit',size:'stop',kind:'Cracked potash kettle',on:'road',name:'Potash-Kettle Pit',x:-3840,z:3180,yaw:-2.67,r:15,
  sight:[[0,22,10]],
  text:'A cracked cast-iron potash cauldron tipped on its cheek to shelter a dry bracken bed. A brindled hound keeps watch beside the rim.',
  props:[
   {id:'cauldron',type:'kettle',custom:'south-potash-kettle',x:0,z:0,a:.6},{id:'wood',type:'woodpile',x:-3,z:-1,a:.3},
   {id:'stones',type:'stones',x:2,z:-2,a:0},{id:'seat',type:'bench',x:3,z:2,a:-.4}
  ],
  beasts:[{kind:'dog',x:1.4,z:1.5,n:1}],
  paths:[[0,0,0,9,1.0],[0,1,3,2,.9]],
  finds:[
   {id:'kennelstash',x:0,z:0,y:.6,label:'Reach behind the dry bracken',text:'No hound is home today, only a neat bundle of dry charcoal, a wrapped heel of salt meat, and a spare iron wedge propped under the rim.',give:{charcoal:2,meat:1,wedge:1}}
  ],
  doings:[
   {id:'knock-kettle',do:'knock',x:0,z:1.0,y:.6,answer:1,label:'Tap the cracked iron rim',
    lines:['A dull deep iron thrum rattles through the bracken; the hound lifts one ear and thumps his tail twice on the dirt.'],
    again:['The hound beats you to it, trotting out from behind the iron rim before your knuckles even touch cast iron.'],
    rain:['Dry straw rustles inside while rain drums hard on the heavy cast-iron roof.'],
    flag:'kettle-tapped'},
   {id:'rest-kettle',do:'sit',x:3,z:2,y:.48,a:-.4,
    needs:'kettle-tapped',shut:'Tap the kettle first so the dog knows you are friendly.',
    label:'Sit on the bench with the hound',
    lines:['The brindled hound leans his warm flank against your boot and watches the south road go by.'],
    again:['He drops a smooth pine cone beside your heel and settles straight across your toes.']}
  ]
 },
 {id:'corduroy-sample',size:'stop',kind:'Bedrock corduroy',on:'road',name:'Corduroy Sample',x:-680,z:2700,yaw:3.14,r:15,
  sight:[[0,22,10]],
  text:'Twelve peeled tamarack logs laid neat as piano keys across ten yards of bone-dry granite bedrock.',
  props:[
   {id:'logs',type:'woodpile',custom:'south-corduroy',x:0,z:0,a:0},{id:'horse',type:'sawhorse',x:-3,z:-1,a:.4},
   {id:'notice',type:'sign',x:3,z:2,a:-.2,text:'CONTRACT PAID BY THE YARD'},{id:'stump',type:'stump',x:3,z:-2,a:0}
  ],
  paths:[[0,0,0,9,1.0],[0,0,3,-2,.9]],
  finds:[
   {id:'tallystick',x:-3,z:-1,y:.7,label:'Inspect the notched contractor’s bundle',text:'Under the end log sits a surveyor’s chalk box, three split cedar pegs, and two fresh timber cuts nobody came back to count.',give:{wood:2,peg:3}}
  ],
  doings:[
   {id:'pace-corduroy',do:'measure',x:0,z:1.2,feet:10,shared:true,label:'Pace the contractor’s ten yards of dry rock',
    lines:['Ten crisp yards of peeled tamarack over solid granite that has not held a puddle since the glaciers left.'],
    again:['You pace it back the other way and come up nine yards and two boots; nobody ever checked the chain. Inspections: {n}.'],
    rain:['Even in a downpour the bare granite drains dry in thirty seconds.'],
    flag:'corduroy-paced'},
   {id:'chalk-log',do:'vote',x:3,z:-1.1,y:.7,
    needs:'corduroy-paced',shut:'Walk the ten yards first so you can judge the workmanship.',
    label:'Chalk a pass or fail on the inspector’s stump',
    lines:['You scratch a neat mark under PASSED DRY. Travellers approving this dry-rock road: {all}.'],
    again:['You add a second tick beside your name; the peeled tamarack bark is still tight as drumskin.']}
  ]
 },
 {id:'mile-stone-argument',size:'stop',kind:'Disputed mile boards',on:'road',name:'Mile-Stone Argument',x:200,z:2740,yaw:3.14,r:15,
  sight:[[0,22,10]],
  text:'Two painted mile boards stand three feet apart: one promises Red Kilns in three miles, the other in five.',
  props:[
   {id:'threeboard',type:'sign',x:-1,z:0,a:.1,text:'RED KILNS 3 MILES\nDEPENDS ON THE HORSE'},
   {id:'fiveboard',type:'sign',x:2,z:0,a:-.1,text:'RED KILNS 5 MILES\nASK THE MARE'},
   {id:'marker',type:'stones',custom:'south-milestone',x:0,z:-2,a:0},{id:'seat',type:'bench',x:0,z:2,a:0}
  ],
  beasts:[{kind:'horse',x:-3.2,z:-1.4,n:1}],
  paths:[[0,0,0,9,1.0],[-1,0,2,0,.9],[0,0,-3.2,-1.4,.9]],
  finds:[
   {id:'wagerjar',x:0,z:-2,y:.6,label:'Unscrew the pickle jar between the posts',text:'Inside is a folded bet between two teamsters over the true chainage, plus four coins left in escrow until someone measures it sober.',give:{gold:4}}
  ],
  doings:[
   {id:'vote-three',do:'vote',x:-1,z:1.2,y:1.0,sound:'wood',label:'Notch the Three-Mile board',
    lines:['You add a crisp knife-tick below THREE MILES. Optimists on record: {all}.'],
    again:['You deepen your notch on the short-road post; the five-mile board looks sulky beside it. Votes for three miles: {all}.'],
    flag:'mile-judged'},
   {id:'vote-five',do:'vote',x:2,z:1.2,y:1.0,sound:'wood',label:'Notch the Five-Mile board',
    lines:['You cut a neat tally under FIVE MILES. Teamsters who walked it in mud: {all}.'],
    again:['Another score for the long count. Every loaded wagon agrees with you by noon. Votes for five miles: {all}.'],
    flag:'mile-judged'},
   {id:'ask-mare',do:'feed',x:-2.6,z:-.5,y:1.0,sound:'horse',
    needs:'mile-judged',shut:'Back one of the two mile boards first before you consult the horse.',
    label:'Offer verge clover to the grey mare',
    lines:['She takes the clover neat off your palm, blows warm air down your sleeve, and nods exactly four times.'],
    again:['The mare chews calmly between both boards and refuses to give either teamster the satisfaction.']}
  ]
 },
 {id:'butter-churn-stump',size:'stop',kind:'Sapling butter churn',on:'road',name:'Butter-Churn Stump',x:2290,z:2830,yaw:-0.09,r:15,
  sight:[[0,22,10]],
  text:'A tall cedar dasher churn lashed to a hollow stump, wired to a springy birch sapling so every breeze does half the work.',
  props:[
   {id:'churn',type:'barrels',custom:'butter-churn-stump',x:0,z:0,a:0},{id:'seat',type:'bench',x:-3.6,z:1.8,a:.5},
   {id:'notice',type:'sign',x:2.6,z:2.2,a:-.2,text:'WAIT FOR A WEST WIND'}
  ],
  paths:[[0,1.6,0,9,1.0],[0,1.6,-3.6,1.8,.8]],
  finds:[
   {id:'churncrock',x:0,z:0,y:.8,label:'Lift the clean cloth beside the churn',text:'The cream is long gone, but the farmer’s cooling box holds two honeyed oatcakes, a twist of maple sugar, and a small glass of berry cordial.',give:{oatcakes:2,maple:1,cordial:1}}
  ],
  doings:[
   {id:'pump-churn',do:'turn',x:.59,z:.76,y:.9,sound:'creak',label:'Pull the birch spring-pole',
    lines:['The supple birch bends and snaps back with a clean wooden thump, sending the cedar dasher dancing three strokes on its own.'],
    again:['The dry rawhide lashings sing smoother now; the dasher rebounds five brisk strokes before resting. Churn strokes lent: {all}.'],
    rain:['Wet bark squeaks loud as the pole springs up, throwing a mist of drops across the stump.'],
    flag:'churn-pulled'},
   {id:'rest-churn',do:'sit',x:-3.6,z:1.8,y:.48,a:.5,sound:'gust',
    needs:'churn-pulled',shut:'Test the birch spring-pole first to see how the rigging works.',
    label:'Sit and wait for a west puff',
    lines:['A gust lifts off the south clearing, bends the birch crown two inches, and gives the churn one polite stroke without you lifting a finger.'],
    again:['Every ten breaths the west wind lends another half-stroke, keeping unhurried country time.']}
  ]
 },
 {id:'tallow-dipping-rack',size:'stop',kind:'Candle-dipping wheel',on:'road',name:'Tallow-Dipping Rack',x:-8760,z:2180,yaw:0,r:15,
  sight:[[0,22,10]],
  text:'A spoked wooden wheel hung with pale tallow candles turns gently above a rendering pot beside the south road.',
  props:[
   {id:'pot',type:'kettle',custom:'tallow-dipping-rack',x:0,z:0,a:0},
   {id:'worktable',type:'table',x:3,z:-1,a:.2},{id:'wood',type:'woodpile',x:-3,z:-1,a:.5}
  ],
  paths:[[0,0,0,9,1.0],[0,1,3,-1,.9]],
  finds:[
   {id:'tallowtin',x:3,z:-1,y:.8,label:'Open the candlemaker’s box',text:'Packed in clean birch bark are two jars of clear rendering grease, a hank of linen wick cloth, and a bright brass snuffing box.',give:{grease:2,cloth:1,gold:2}}
  ],
  people:[
   {id:'agnes',name:'Agnes Fairbairn',sex:'f',age:56,craft:'chandler',
    looks:'wax-speckled linen apron, knitted cuffs, soft grey braid',temper:'calm',
    day:[[6,[-1.8,1.6],'kindles embers'],[10,[1.8,1.6],'dips wicks'],[15,'worktable','trims candles'],[19,'wood','stacks maple']],
    lines:{
     hello:[
      'Mind your sleeves near the warm pot. Twelve dips make a fair supper candle, twenty make one that sees you clean to daylight.',
      'Good mutton tallow smells of sweet clover if you render it slow over dry maple coals instead of rushing the flame.'
     ],
     again:[
      'Welcome back. The breeze off the ridge is cooling the wax nicely today, so every coat sets smooth as cream.',
      'Give the wheel a gentle turn if you like; the outer wicks are ready for their seventh coat.'
     ],
     evening:[
      'Dusk is the honest test of a chandler’s work. Light one at the table and watch whether the bead holds steady.'
     ],
     rain:[
      'A damp afternoon keeps the wicks limp, so I braid fresh linen twine and wait for the wind to shift west.'
     ],
     winter:[
      'Frost is a chandler’s best apprentice. Ten seconds in January air sets a coat that takes three minutes in July.'
     ],
     known:[
      'You have a light hand on the wheel. Take a look at the trimmed candles on the birch table.'
     ],
     trouble:[
      'Red squirrels chew straight through the beeswax nubs if I leave the cooling rack unguarded at noon.'
     ],
     about:[
      'Half the cabins along the south road burn my winter dips. A steady light makes a long February shorter.'
     ]
    }}
  ],
  doings:[
   {id:'dip-wick',do:'turn',x:0,z:1.2,y:.8,label:'Turn the candle wheel one round',
    lines:['The spoked wheel creaks half a circle, carrying twelve pale wicks through the cool breeze to set their coats.'],
    again:['The tallow coats have thickened cleanly since your last turn. Dips added to the rack: {all}.'],
    winter:['Crisp frost sets the fresh wax firm in ten seconds flat.'],
    flag:'wick-dipped'},
   {id:'light-stub',do:'light',x:3,z:-.1,y:.8,
    needs:'wick-dipped',shut:'Give the wheel a turn first so the tallow sets even.',
    label:'Test a finished candle flame',
    lines:['The linen wick catches with a clean steady gold bead, no sputter and hardly a thread of smoke.'],
    again:['Agnes nods at the bright cone of melted wax; a well-dipped candle burns an hour to the inch.']}
  ]
 },

 // 11 Other Bush Stops
 {id:'fire-watcher-ladder',size:'stop',kind:'Fire-watcher perch',on:'bush',name:'Fire-Watcher Ladder',x:-10160,z:-15360,yaw:0,r:15,
  text:'Cedar cleats spiked up a lightning-peeled pine snag to a tiny lookout platform nailed above the spruce tops.',
  props:[
   {type:'stump',x:0,z:0,a:0},{type:'telescope',x:1,z:1,a:.6},{type:'lantern',x:-2,z:1,a:0},{type:'crates',x:2,z:-2,a:-.3}
  ],
  paths:[[0,-4,0,6,.9]],
  finds:[
   {id:'rangerkit',x:2,z:-2,y:.7,label:'Check the fire-ranger’s dry box',text:'Tucked under an oilskin sheet are a brass-bound notebook of smoke bearings, a tin of salve for blackflies, and a pocket flask of spruce beer.',give:{salve:1,sprucebeer:1,gold:3}}
  ]
 },
 {
  id: "bears-beehive-frame",
  size: "stop",
  kind: "Rifled beehives",
  on: "bush",
  name: "Bear’s Beehive Frame",
  x: -3560,
  z: -15300,
  yaw: 0,
  r: 15,
  text: "Three painted pine hive boxes lie clawed open off their trestle, with one lower frame buzzing quietly under a cedar root.",
  sight: [
   [
    0,
    24,
    14
   ]
  ],
  props: [
   {
    id: "hives",
    type: "beehives",
    x: 0,
    z: 0,
    a: 0.2
   },
   {
    id: "wood",
    type: "woodpile",
    x: 3.2,
    z: -1.4,
    a: -0.2
   },
   {
    id: "crates",
    type: "crates",
    x: -3,
    z: -1.4,
    a: 0.6
   },
   {
    id: "sign",
    type: "sign",
    x: 2.4,
    z: 1.6,
    a: -0.15,
    text: "BEES KEPT HERE\nBEAR NOT INVITED"
   }
  ],
  paths: [
   [
    0,
    -2,
    0,
    10,
    1.2
   ]
  ],
  doings: [
   {
    id: "hear-hive",
    do: "listen",
    x: 0,
    z: 0.9,
    y: 0.7,
    label: "Listen beside the spared lower frame",
    flag: "heard-bear-hive",
    lines: [
     "A warm golden hum rises steadily under the cedar root. The colony is busy as June.",
     "Two worker bees circle your cuff and go straight back to clover pollen."
    ]
   },
   {
    id: "clover-smear",
    do: "feed",
    x: -1.1,
    z: 0.8,
    y: 0.6,
    label: "Set a sprig of wild clover on the landing board",
    needs: "heard-bear-hive",
    shut: "Listen at the lower frame first so you do not startle the guards.",
    lines: [
     "Three bees land on the blossom at once, combing pollen onto their hind legs.",
     "Hattie smiles from the crates as the hum settles into a happy purr."
    ]
   }
  ],
  finds: [
   {
    id: "sparedcomb",
    x: 0,
    z: 0,
    y: 0.6,
    label: "Lift the untouched lower frame",
    text: "Still sealed in golden wax and sticky as summer: two pounds of wild clover sweetness, a clean smokers’ tin of pine gum, and a jar of honeyed tonic.",
    give: {
     sugar: 2,
     gum: 2,
     tonic: 1
    }
   }
  ],
  people: [
   {
    id: "zwicker",
    name: "Hattie Zwicker",
    sex: "f",
    age: 57,
    craft: "beekeeper",
    looks: "rolled linen veil around her hat, wax-stained apron, easy warm smile",
    temper: "cheerful",
    day: [
     [
      6,
      "hives",
      "checks frames"
     ],
     [
      11,
      "crates",
      "melts wax"
     ],
     [
      15,
      "wood",
      "stacks supers"
     ],
     [
      19,
      "hives",
      "tends hive"
     ]
    ],
    lines: {
     hello: [
      "Come right up, they are gentle as sheep this afternoon. The bear took the top two boxes on Tuesday and left me the queen and the brood comb, which was very considerate of him.",
      "Smell that warm cedar and clover? Best scent in the whole township."
     ],
     again: [
      "Lovely to see you back in the clearing! They already rebuilt half the corner comb since yesterday.",
      "You are welcome to sit by the woodpile and watch them come in from the raspberry patch."
     ],
     evening: [
      "They tuck themselves in as soon as the sun drops behind the pines. Quietest neighbours a woman could ask for."
     ],
     rain: [
      "Bees stay indoors in a shower and fan the nectar dry. Sounds like a soft kettle inside the wood."
     ],
     winter: [
      "I pack dry cedar shavings all round the brood box and they sleep warm till April."
     ],
     known: [
      "Thank you for that clover on the board. They know your boots now."
     ],
     trouble: [
      "Easy now, put that away. Nobody needs sudden noise round working bees."
     ],
     about: [
      "I painted the sign mostly for my own amusement. Bears do not read, though this one had decent manners about the bottom frame."
     ]
    }
   }
  ]
 },
 {id:'maple-spile-grove',size:'stop',kind:'Forgotten sugarbush',on:'bush',wild:true,name:'Maple-Spile Grove',x:-6300,z:12200,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'Rock maples still wearing tilted birch-bark sap buckets months past thaw, beside a cast kettle sunken in bracken.',
  props:[
   {id:'kettle',type:'kettle',custom:'south-sugar-kettle',x:0,z:0,a:0},{id:'sapcask',type:'barrels',x:-2,z:1,a:.5},
   {id:'cordwood',type:'woodpile',x:3,z:-1,a:-.1},{id:'seat',type:'bench',x:2,z:2,a:-.5}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-2,1,.9],[0,0,2,2,.9]],
  finds:[
   {id:'brassspile',x:-2,z:1,y:.7,label:'Search the upturned sap cask',text:'Dry under the stave bottom sit three cakes of dark maple sugar, a bright brass spile left by a bush sugarer, and a folded cedar tapping mallet.',give:{maple:3,gold:2,tools:1}}
  ],
  doings:[
   {id:'tap-spile',do:'listen',x:-1.5,z:1.6,y:.8,sound:'plop',label:'Listen at the cedar spiles',
    lines:['Inside the shaded birch bucket a single cool drop rings clear against dry bark, sweet as spring thaw.'],
    again:['Two maples answer in uneven thirds now, slow and bright under the high green leaves.'],
    winter:['Frost locks the spiles in thin glass icicles that chime faint when the ridge wind shifts.'],
    flag:'spile-heard'},
   {id:'stir-kettle',do:'turn',x:0,z:1.1,y:.7,sound:'metal',
    needs:'spile-heard',shut:'Check the birch buckets first to see whether the grove still drips.',
    label:'Sweep the maple kettle rim',
    lines:['You brush dry pine needles off the black iron belly; a warm smell of scorched sugar still clings to the cast rim.'],
    again:['The wide iron basin shines cleaner under your hand, ready whenever the next thaw brings a crew back. Clearings made: {all}.']}
  ]
 },
 {id:'birch-hearth-ring',size:'stop',kind:'Collier’s hearth ring',on:'bush',wild:true,name:'Charcoal-Pit Ring',x:7200,z:12200,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A wide black circle of packed turf and birch ash on the southeast upland where forty cords slow-burned into smithing coal.',
  props:[
   {id:'ring',type:'fire',custom:'south-collier-mound',x:0,z:0,a:0},{id:'cordwood',type:'woodpile',x:-3,z:-2,a:.4},
   {id:'ashcask',type:'barrels',x:3,z:1,a:-.3},{id:'turf',type:'stones',x:-2,z:2,a:.1}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-2,2,.9],[0,0,3,1,.9]],
  finds:[
   {id:'colliercache',x:3,z:1,y:.7,label:'Open the collier’s ash-proof barrel',text:'Packed tight with hard smithing charcoal, a dry flint-and-steel pouch, and two stout iron wedges left beside the raking pole.',give:{charcoal:4,wedge:2}}
  ],
  people:[
   {id:'maren',name:'Maren Trelawney',sex:'f',age:46,craft:'collier',
    looks:'soot-dark woollen sleeves, iron raking hook over one shoulder, sharp grey eyes',temper:'brisk',
    day:[[5,[1.9,2.4],'checks vents'],[10,'cordwood','stacks birch'],[15,'ashcask','sifts coal'],[20,[-1.8,2.4],'banks turf']],
    lines:{
     hello:[
      'Keep your boots off the turf skirt. One crack lets in a draft, and three weeks of good birch turns to worthless white ash.',
      'A blacksmith only hears his anvil, never the quiet week it took to turn green hardwood into singing black coal.'
     ],
     again:[
      'Smoke stayed thin and blue since you were here last. Best colour a collier ever asks for.',
      'Lend a hand with a sod if you see an amber leak on the lee side.'
     ],
     evening:[
      'Night shows every pinhole glow that daylight hides. That is when a pit earns its keep.'
     ],
     rain:[
      'Steady rain keeps the sod cap heavy and tight. Best friend a slow burn ever had.'
     ],
     winter:[
      'Snow melts ten feet clean around my hearth ring. Half the foxes in the bush sleep on the warm rim.'
     ],
     known:[
      'Good eye for a draft. You did not stamp once near the skirt.'
     ],
     trouble:[
      'A teamster wanted fast coal last month and poked the crown open. Cost him a scorched eyebrow and me four cords.'
     ],
     about:[
      'Learned pit-burning from my grandfather near Marmora. Patience is nine-tenths of the trade; damp turf is the rest.'
     ]
    }}
  ],
  doings:[
   {id:'rake-ring',do:'turn',x:0,z:1.3,y:.6,sound:'sizzle',label:'Pack a damp sod over a smoking seam',
    lines:['The thin orange slit hisses once under the cool turf and settles back to a lazy thread of blue smoke.'],
    again:['Maren nods across the ring; the seam holds tight without a flicker. Seams stopped here: {all}.'],
    night:['The tiny ember eye winks shut under the sod, leaving only warm black earth under the stars.'],
    flag:'pit-banked'},
   {id:'check-smoke',do:'listen',x:-1.6,z:1.6,y:.6,sound:'hiss',
    needs:'pit-banked',shut:'Stop the open seam in the turf first before the stack catches.',
    label:'Listen to the slow burn beneath the turf',
    lines:['Deep inside the mound, stacked birch billets tick softly as they shrink into hard ringing charcoal.'],
    again:['The hidden timber breathes steady and even, smelling faintly of toasted bark and damp moss.']}
  ]
 },
 {id:'surveyors-stone-pile',size:'stop',kind:'Granite survey cairn',on:'bush',wild:true,name:'Surveyor’s Stone Pile',x:-10900,z:8200,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A four-sided pyramid of split granite stacked beneath a stripped birch tripod where a meridian line ended in spruce.',
  props:[
   {id:'cairn',type:'stones',custom:'south-survey-tripod',x:0,z:0,a:0},{id:'transit',type:'telescope',x:2,z:1,a:-.5},{id:'stump',type:'stump',x:-3,z:-1,a:0},
   {id:'notice',type:'sign',x:0,z:3,a:0,text:'CONCESSION IV\nDO NOT MOVE ROCKS'}
  ],
  paths:[[0,-4,0,6,.9],[0,1,2,1,.9]],
  finds:[
   {id:'plumbtin',x:0,z:0,y:.7,label:'Unscrew the brass tube at the cairn’s foot',text:'Contains a stamped copper township washer, a stick of red survey chalk, and five silver coins sealed inside for the next chainman who checks the blazed line.',give:{gold:5,ink:1,peg:2}}
  ],
  doings:[
   {id:'sight-line',do:'measure',x:2,z:1.8,y:1.1,sound:'metal',label:'Sight south through the brass transit',
    lines:['Through the spider-hair glass, three axe-blazes line up dead true down a narrow green corridor of black spruce.'],
    again:['Not a single blaze has drifted off the hair since last visit. Bearing check {n} matches Concession IV to the second.'],
    rain:['Rain beads on the hood, yet the blazed spruce trunks gleam bright as chalk down the cut.'],
    flag:'line-sighted'},
   {id:'check-plumb',do:'sign-on',x:.8,z:.9,y:.8,feet:18,sound:'stone',
    needs:'line-sighted',shut:'Sight the blazed line through the brass transit first.',
    label:'Check the plumb bob and tally the cairn',
    lines:['The brass weight hangs dead centre over the chipped granite cross. Chainmen tallied at this corner: {feet}.'],
    again:['Plumb and unmoved by frost or bear. Tally stands at {feet} honest checks.']}
  ]
 },
 {
  id: "abandoned-sleigh-runners",
  size: "stop",
  kind: "Stranded logging sleigh",
  on: "bush",
  name: "Abandoned Sleigh Runners",
  x: -400,
  z: -14620,
  yaw: 0,
  r: 15,
  text: "Two twelve-foot iron-shod logging runners lean against a cedar windfall, miles from any winter haul road.",
  sight: [
   [
    0,
    24,
    14
   ]
  ],
  props: [
   {
    id: "sledge",
    type: "sledge",
    custom: "sleigh-runners",
    x: 0,
    z: 0,
    a: 0
   },
   {
    id: "sawhorse",
    type: "sawhorse",
    x: 3.2,
    z: -1.2,
    a: -0.3
   },
   {
    id: "bench",
    type: "bench",
    x: -2.8,
    z: 1.4,
    a: 0.4
   }
  ],
  paths: [
   [
    0,
    -2,
    0,
    10,
    1.2
   ]
  ],
  doings: [
   {
    id: "pace-runners",
    do: "measure",
    x: 0,
    z: 1.8,
    sound: "clatter",
    feet: 12,
    shared: true,
    label: "Pace the iron sleigh runners",
    flag: "paced-runners",
    lines: [
     "Twelve clean feet of forged shoeing, counted by {all} passing woodsmen. Still straight as a rifle barrel.",
     "Your boot heel taps frost-hardened ash. Not a split in either knee."
    ]
   },
   {
    id: "sit-bolster",
    do: "sit",
    x: -2.8,
    z: 1.4,
    a: 0.4,
    y: 0.48,
    label: "Rest on the spruce bolster bench",
    needs: "paced-runners",
    shut: "Pace the runners first to see what size team hauled them up here.",
    lines: [
     "Warm pine sun filters through the windfall. Hard to picture three feet of January snow under these runners.",
     "A chickadee hops straight onto the iron shoe and inspects your laces."
    ]
   }
  ],
  finds: [
   {
    id: "sleighbox",
    x: 2.8,
    z: -0.6,
    y: 0.6,
    label: "Lift the lid of the teamster’s chest",
    text: "Still dry inside the sleigh box: a heavy iron chain bar, a bottle of pine-tar hoof dressing, and a roll of oiled woollen cloth.",
    give: {
     bar: 1,
     dressing: 2,
     cloth: 1
    }
   }
  ]
 },
 {id:'wolfer-deadfall-row',size:'stop',kind:'Sprung deadfalls',on:'bush',wild:true,name:'Wolfer’s Deadfall Row',x:-8100,z:14900,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'Heavy log deadfalls along a southwest deer runway, every trigger wedged harmless with a dry white-pine cone.',
  props:[
   {id:'deadfall-a',type:'trap',custom:'south-deadfalls',x:0,z:0,a:0},
   {id:'logs',type:'woodpile',x:-3,z:1,a:.5},{id:'stump',type:'stump',x:-1,z:-2,a:0},
   {id:'seat',type:'bench',x:-2.4,z:-2.2,a:.6}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-2.4,-2.2,.9]],
  finds:[
   {id:'trapperpack',x:-1,z:-2,y:.7,label:'Check the canvas bag hung out of reach',text:'Left behind when the wolfer packed out for good: two unused steel snares, a cured pelt, and a note pinned to a cone reading "Try farming."',give:{snare:2,pelt:1,gold:2}}
  ],
  doings:[
   {id:'wedge-cone',do:'turn',x:0,z:1.2,y:.7,sound:'snap',label:'Wedge a fresh pine cone under the trigger',
    lines:['The dry cone snaps tight beneath the notched stick, keeping the heavy spruce log safely down on the moss.'],
    again:['Moss is already creeping over the old trap beam. Cones wedged along this runway: {all}.'],
    flag:'trap-sprung'},
   {id:'listen-runway',do:'listen',x:-2.4,z:-2.2,y:.5,sound:'wolf',
    needs:'trap-sprung',shut:'Make sure the trigger log is wedged safe first.',
    label:'Sit quiet beside the deer runway',
    lines:['Far down the cedar swale a single low howl rises, pauses, and is answered from the western ridge.'],
    again:['Fresh doe prints cross cleanly right over the moss-grown beam; nobody hunts this draw now.'],
    night:['Two long notes carry across the cold stars from the spruce hollow, closer than by day, and fade without hurry.']}
  ]
 },
 {id:'piano-in-the-alders',size:'stop',kind:'Stranded parlour piano',on:'bush',wild:true,name:'Piano in the Alders',x:5400,z:14000,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A walnut upright standing square on cedar skids in an alder swale where a winter tote road thawed out from under it.',
  props:[
   {id:'upright',type:'piano',custom:'south-alder-piano',x:0,z:0,a:.15},{id:'stool',type:'bench',x:0,z:2,a:.3},
   {id:'packing',type:'crates',x:-3,z:-1,a:-.2}
  ],
  paths:[[0,-4,0,6,.9],[0,1,2,0,.9]],
  finds:[
   {id:'pianobench',x:0,z:2,y:.6,label:'Lift the hinged piano stool',text:'Dry under a sheet of green baize sit a book of Scots reels, a tuning wrench, a small bottle of cordial, and six silver coins tucked inside a hymnal.',give:{gold:6,cordial:1,tools:1}}
  ],
  doings:[
   {id:'key-low',do:'play',x:-.9,z:1.1,y:.85,note:0,order:1,label:'Strike low C on the walnut upright',
    lines:['The damp felt hammer lifts slow and sends a warm round C rolling into the wet alders.'],
    again:['The bass string speaks clearer after being woken; dry alder leaves shiver on the lid.']},
   {id:'key-mid',do:'play',x:0,z:1.1,y:.85,note:4,order:2,label:'Strike middle E',
    lines:['Middle E rings sweet and bright, holding almost as true as a parlour in Kingston.'],
    again:['Middle E answers the bass note cleanly, lifting right above the brook hush.']},
   {id:'key-high',do:'play',x:.9,z:1.1,y:.85,note:7,order:3,label:'Strike high G',
    lines:['High G pings thin and silver among the spruce tops.'],
    again:['The top wire wakes clear and steady. Notes played in the swale: {all}.'],
    finish:'Low C, E and G bloom together out across the alder swale, and a white-throated sparrow answers from the spruce on the very same fifth.'},
   {id:'rest-piano',do:'sit',x:0,z:2,y:.48,a:.3,label:'Sit at the stranded piano bench',
    lines:['Wet alder branches frame the walnut music desk while the last bass overtone hums out across the swale.'],
    again:['You sit facing the yellowed ivory keys in the quiet bush; a sparrow answers from the spruce crown.'],
    night:['Moonlight catches the white keys on their cedar skids like a parlour left open to the sky.']}
  ]
 },
 {id:'kettle-on-a-tripod',size:'stop',kind:'Walnut-dye kettle',on:'bush',name:'Kettle on a Tripod',x:-10540,z:-12940,yaw:0,r:15,
  text:'A verdigris copper kettle suspended from three lashed spruce poles above cold ashes, with a stained maple paddle and one brown wool mitten pinned to a twig.',
  props:[
   {type:'kettle',x:0,z:0,a:0},{type:'fire',x:0,z:1,a:0},{type:'washing',x:-3,z:-1,a:.4},{type:'barrels',x:3,z:1,a:-.2}
  ],
  paths:[[0,-4,0,6,.9]],
  finds:[
   {id:'dyebundle',x:3,z:1,y:.7,label:'Check the dry cloth cask',text:'Inside are two bolts of homespun dyed clean walnut brown, a pinch of yarrow for fixing colour, and a stoneware vial of dark ink.',give:{cloth:2,yarrow:2,ink:1}}
  ]
 },
 {id:'split-cedar-maze',size:'stop',kind:'Enclosed boulder',on:'bush',wild:true,name:'Split-Cedar Maze',x:0,z:11300,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A neat snake-rail cedar fence laid in a tight spiral on a pine flat, enclosing nothing at all except one stubborn pink boulder.',
  props:[
   {id:'boulder',type:'stones',custom:'south-boulder-jail',x:0,z:0,a:0},
   {id:'notice',type:'sign',x:2,z:3,a:-.2,text:'IF IT WON’T LEAVE\nFENCE IT IN'}
  ],
  paths:[[0,-4,0,6,.9],[0,0,2,3,.9],[0,0,-2.2,1.2,.9]],
  finds:[
   {id:'rockprize',x:0,z:0,y:.8,label:'Check the tin wired to the boulder’s crown',text:'A dry biscuit tin holds a folded poem cursing Ontario glacial stone, four silver coins, and a small soapstone carving of a cow.',give:{gold:4,soapstone:1}}
  ],
  people:[
   {id:'oswald',name:'Oswald Kettlewell',sex:'m',age:69,craft:'stone fencer',days:[106,97],
    looks:'stubby white whiskers, cedar splinters stuck in his wool braces, pocket chalk in hand',temper:'stubborn',
    day:[[6,[0,3.8],'checks rails'],[10,[2.2,3.4],'measures chalk line'],[15,[-2.4,3.4],'wedges stakes'],[19,'notice','reads his own sign']],
    lines:{
     hello:[
      'Three teams of oxen broke two chains trying to roll that pink lump off my claim in ninety-one. So I fenced the brute instead.',
      'Step clean over the bottom rail if you want to inspect the prisoner. It has not gained half an inch on me in twelve years.'
     ],
     again:[
      'Still right where I left it. Checked my chalk mark on the west stake at sunrise and again at noon.',
      'People laugh till they try ploughing Shield granite. Good cedar rails beat bad language every time.'
     ],
     evening:[
      'Warm rock holds the sun till nine o’clock. Only useful thing that boulder has done since the glaciers dropped it.'
     ],
     rain:[
      'Wet pink feldspar shines like a parlour mantel, which only makes it look smugger inside my fence.'
     ],
     winter:[
      'Frost heaves half the posts in the township, so I reset the spiral every May just to show the stone who runs this flat.'
     ],
     known:[
      'Back to check the prisoner? Give it a knock and see if it has thought better of sitting here.'
     ],
     trouble:[
      'A grouse nested behind the east rail last spring and acted like she owned the whole jail.'
     ],
     about:[
      'Twelve split-cedar panels, twenty-four stakes, and one thirty-ton trespasser kept strictly within bounds.'
     ]
    }}
  ],
  doings:[
   {id:'knock-boulder',do:'knock',x:0,z:1.2,y:.8,sound:'stone',label:'Rap the fenced pink boulder',
    lines:['Dead solid granite. Not a tremor, not an echo, and not an eighth of an inch closer to leaving Oswald’s flat.'],
    again:['Oswald checks his chalk mark on the nearest rail and nods grimly: still zero movement. Inspections logged: {all}.'],
    flag:'rock-checked'},
   {id:'pace-spiral',do:'measure',x:2.2,z:2.2,y:.8,feet:12,sound:'wood',
    needs:'rock-checked',shut:'Inspect the prisoner in the middle first.',
    label:'Check the cedar spiral rails',
    lines:['Every split rail sits tight in its notches. {feet} panels standing plumb around one unrepentant rock.'],
    again:['You tap a loose cedar rider back into its fork; {feet} panels squared up tight for another season.']}
  ]
 },
 {id:'tamarack-whistle-bench',size:'stop',kind:'Echo bench',on:'bush',wild:true,name:'Tamarack Whistle Bench',x:3600,z:13100,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A hand-adzed tamarack bench set above a quiet south timber draw, with a wooden horn chained to the armrest.',
  props:[
   {id:'seat',type:'bench',custom:'south-echo-bench',x:0,z:0,a:0},{id:'boxstump',type:'stump',x:-2,z:1,a:0},
   {id:'notice',type:'sign',x:2,z:1,a:-.2,text:'BLOW ONCE · WAIT 3 SEC\nHEAR YOURSELF BACK'}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-2,1,.9]],
  finds:[
   {id:'hornbox',x:-2,z:1,y:.7,label:'Open the weatherbox beneath the bench',text:'A notebook tallies echo times in rain, frost, and fog, alongside a spruce-beer bottle, a hand-carved whistle, and two coins for upkeep.',give:{gold:2,sprucebeer:1,gum:1}}
  ],
  doings:[
   {id:'blow-horn',do:'call',x:0,z:1.0,y:.9,sound:'horn',label:'Blow the chained wooden horn',
    lines:['One low pine-wood note sails out across the draw. Count three quiet heartbeats, and the far ridge hands your own voice cleanly back.'],
    again:['The echo returns rounder and clearer on the second try, lingering in the hemlocks. Calls timed from this ridge: {all}.'],
    winter:['Frost tightens the air; your note snaps back half a second faster off the frozen granite wall.'],
    rain:['Wet spruce needles soften the answer into a warm muffled hum that hangs above the mist.'],
    flag:'horn-blown'},
   {id:'rest-echo',do:'sit',x:0,z:0,y:.48,a:0,sound:'echo-wake',
    needs:'horn-blown',shut:'Try the wooden horn chained to the armrest first.',
    label:'Sit and let the timber draw settle',
    lines:['You sit back on the adzed tamarack while the last thin ring fades between the spruce ridges.'],
    again:['Warm wood, cool pine air, and three clean seconds of silence between every breeze.']}
  ]
 },

 // 11 Other Shore & Island Stops
 {id:'sandy-drift-arch',size:'stop',kind:'Pine-root arch',on:'bush',wild:true,name:'Pine-Drift Arch',x:3450,z:9000,yaw:2.618,r:15,
  sight:[[0,22,12]],
  text:'Two bleached red-pine root knees propped into a clean arch on a granite knoll, weighted at the base with river cobbles.',
  props:[
   {id:'arch',type:'woodpile',custom:'south-root-arch',x:0,z:0,a:0},{id:'cobbles',type:'stones',x:-2,z:1,a:.2},
   {id:'seat',type:'bench',x:-3,z:-1,a:.5}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-3,-1,.9],[0,0,2,2,.9]],
  finds:[
   {id:'berrytin',x:-2,z:1,y:.6,label:'Lift the blue enamel tin in the root hollow',text:'Packed dry under the curved roots: a pail of sweet ridge blueberries, two bannocks wrapped in wax paper, and a polished garnet pebble.',give:{berries:3,bannock:2,garnet:1}}
  ],
  doings:[
   {id:'stack-cobble',do:'sign-on',x:-1.4,z:1.2,y:.7,feet:32,sound:'stone',label:'Wedge a river cobble under the pine arch',
    lines:['You tuck a smooth pale pebble snug against the bleached knee. Cobbles steadying the arch: {feet}.'],
    again:['Another flat stone locks in without a wobble; the old root knees look good for twenty more winters. Count: {feet}.'],
    flag:'arch-stacked'},
   {id:'rest-arch',do:'sit',x:-3,z:-1,y:.48,a:.5,
    needs:'arch-stacked',shut:'Set one cobble against the bleached pine roots first.',
    label:'Sit beside the pine root arch',
    lines:['Sun-warmed granite and dry pine resin rise off the knoll while the wind combs soft through the jack-pines.'],
    again:['You rest your shoulders against the rough bench; a cedar waxwing drops onto the arch and tilts its crest.'],
    night:['Low embers blink orange beneath the pale curved roots while crickets keep slow time among the rock.']}
  ]
 },
 {id:'ice-saw-trestle',size:'stop',kind:'Winter saw trestle',on:'bush',wild:true,name:'Ice-Saw Trestle',x:5700,z:9000,yaw:0.524,r:15,
  sight:[[0,22,12]],
  text:'A heavy timber sawhorse bolted to flat granite, racked with a six-foot steel ice-saw hauled up from the winter ponds.',
  props:[
   {id:'trestle',type:'sawhorse',custom:'south-ice-saw',x:0,z:0,a:0},{id:'locker',type:'crates',x:-2,z:-1,a:.3},
   {id:'greasecask',type:'barrels',x:3,z:1,a:-.2},{id:'blocks',type:'woodpile',x:2,z:-2,a:.5}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-2,-1,.9]],
  finds:[
   {id:'icegear',x:-2,z:-1,y:.7,label:'Open the winter crew locker',text:'Wrapped in greased flannel against rust sit a sharp iron bar, two wooden wedges, and a tin of stout winter salve for cracked hands.',give:{bar:1,wedge:2,salve:1}}
  ],
  doings:[
   {id:'ring-saw',do:'ring',x:0,z:1.1,y:.9,sound:'metal',label:'Thrum the six-foot ice-saw blade',
    lines:['A low cold shiver runs the full length of the heavy steel, ringing like a frozen pond settling at dusk.'],
    again:['The wide toothed blade holds its pitch longer this time, humming straight into the granite shelf. Tests counted: {all}.'],
    winter:['In frost the steel sings high and clear, eager for twenty-inch blue lake ice.'],
    flag:'saw-rung'},
   {id:'oil-teeth',do:'turn',x:-1.2,z:.4,y:.8,sound:'saw',
    needs:'saw-rung',shut:'Test the steel blade first to hear whether frost has cracked it.',
    label:'Wipe the saw teeth with tallow rag',
    lines:['You draw the greased flannel down both rows of wide teeth; dull grey steel brightens clean against the pines.'],
    again:['Every tooth shines dry and dark with tallow, ready whenever February brings the sleigh crews back.']}
  ]
 },
 {
  id: "iron-cairn-vane",
  size: "stop",
  kind: "Sheet-iron wind vane",
  on: "island",
  name: "Iron Cairn Vane",
  x: 1656,
  z: -2430,
  yaw: 5.24,
  r: 15,
  text: "A granite cairn on the rocky island point holds a sheet-iron pike that swings with every change of wind off the lake.",
  sight: [
   [
    0,
    22,
    8
   ],
   [
    0,
    -18,
    8
   ]
  ],
  props: [
   {
    id: "vane",
    type: "sign",
    custom: "pike-vane",
    x: 0,
    z: 0,
    a: 0
   },
   {
    id: "bench",
    type: "bench",
    x: -2.8,
    z: -0.4,
    a: 0.4
   }
  ],
  paths: [
   [
    0,
    -4,
    0,
    6,
    0.8
   ]
  ],
  doings: [
   {
    id: "spin-vane",
    do: "turn",
    x: 0,
    z: 1.2,
    y: 1.1,
    label: "Spin the sheet-iron pike into the wind",
    flag: "spun-iron-vane",
    lines: [
     "The tin pike shrieks twice, swings three quarters round, and locks dead into the west breeze.",
     "Rust flakes off the spindle and blows straight out across the channel."
    ]
   },
   {
    id: "sit-cairn",
    do: "sit",
    x: -2.8,
    z: -0.4,
    label: "Sit on the leeward bench and watch the iron pike",
    needs: "spun-iron-vane",
    shut: "Spin the sheet-iron pike first so you can tell which breeze holds.",
    lines: [
     "The iron fish settles nose-into the lake chop while whitecaps comb the gravel shoal below.",
     "From the bench you can read every squall line crossing the south channel."
    ]
   }
  ],
  finds: [
   {
    id: "vanetin",
    x: 0,
    z: 1,
    y: 0.7,
    label: "Reach into the stone collar under the vane",
    text: "A grease-proof tobacco tin holds two lumps of native iron ore, a brass fishhook kit, and a slip reading \"Grease the spindle if you value your ears.\"",
    give: {
     ore: 2,
     grease: 1,
     gold: 2
    }
   }
  ]
 },
 {id:'pike-spearing-stand',size:'stop',kind:'Cedar spearing stand',on:'shore',name:'Pike-Spearing Stand',x:-9640,z:-10200,yaw:4.45,r:15,
  text:'A three-legged cedar viewing perch planted at the edge of Cache Bay’s reedy west shallows, worn smooth by fishermen watching northern pike cruise the weeds.',
  props:[
   {type:'fishrack',x:0,z:0,a:.2},{type:'nets',x:2,z:2,a:-.3},{type:'stump',x:-2,z:0,a:0},{type:'crates',x:-3,z:-1,a:.4}
  ],
  paths:[[0,0,0,8,1.0]],
  finds:[
   {id:'spearbox',x:-3,z:-1,y:.7,label:'Check the fisherman’s cedar bait box',text:'Inside sit two smoked fillets of split fish, three forged bodkin spearheads wrapped in rag, and a pinch of pine pitch for whipping shafts.',give:{spitfish:2,bodkin:3,gum:1}}
  ]
 },
 {id:'net-drying-reels',size:'stop',kind:'Island net reels',on:'island',name:'Net-Drying Reels',x:-6600,z:-5760,yaw:3.14,r:15,
  sight:[[0,44,14]],
  text:'A pair of tall wooden net-drying wheels creaking gently in the Cache Bay breeze, festooned with hand-whittled cedar floats and lead sinkers.',
  props:[
   {id:'reels',type:'nets',custom:'net-drying-reels',x:0,z:0,a:0},{id:'casks',type:'barrels',x:-4.3,z:1.5,a:-.2},{id:'boat',type:'canoe',x:3.6,z:4.8,a:.5}
  ],
  paths:[[0,2.2,0,18,.8],[0,2.2,-2.4,1.6,.8],[-2.4,1.6,-4.3,1.5,.8]],
  finds:[
   {id:'reelbasket',x:-4.3,z:1.5,y:.7,label:'Search the net-mender’s willow basket',text:'Neatly coiled beside two bone netting shuttles are heavy linen cord, three dry whitefish packed in coarse salt, and two silver coins.',give:{cloth:1,whitefish:3,gold:2}}
  ],
  doings:[
   {id:'crank-reels',do:'turn',x:-2.4,z:1.6,y:.9,sound:'creak',label:'Turn the net-drying reel',
    lines:['The tall spoked drums groan into motion, lifting damp linen mesh and rattling a line of dry cedar floats in the island wind.'],
    again:['The oiled cedar axle turns easier on the second round, shaking silver lake spray off the lower lead sinkers. Turns lent: {all}.'],
    rain:['Wet twine hangs heavy on the spokes; the reels heave half a circle and settle with a long wooden sigh.'],
    flag:'reels-turned'},
   {id:'mend-mesh',do:'measure',x:-4.3,z:1.5,y:.7,
    needs:'reels-turned',shut:'Give the twin reels a turn first to bring the torn seam down.',
    label:'Check the cedar floats and mesh',
    lines:['Every cedar float carries the same small burnt notch, and the mended pocket holds clean against a pull.'],
    again:['Dry linen smells of pine pitch and Cache Bay weed; the net is ready for the evening set.']}
  ]
 },
 {id:'barge-capstan-rock',size:'stop',kind:'Log-boom capstan',on:'river',name:'Barge Capstan Rock',x:-3900,z:-9960,yaw:1.05,r:15,
  text:'A weathered oak timber capstan pinned straight into riverside granite with four iron ringbolts, once turned by horses to haul pine booms clear of the narrows.',
  props:[
   {type:'stump',x:0,z:0,a:0},{type:'stones',x:-2,z:1,a:.3},{type:'woodpile',x:3,z:-1,a:.2},{type:'barrels',x:2,z:2,a:-.4}
  ],
  paths:[[0,0,0,8,1.0]],
  finds:[
   {id:'capstantin',x:2,z:2,y:.7,label:'Check the river-driver’s grease cask',text:'Wedged above the tar bucket are a heavy iron peavey spike, four cedar pegs, and a dry tin of pemmican left for the rear-guard sweep boat.',give:{spikes:2,peg:4,pemmican:1}}
  ]
 },
 {id:'lonely-bay-boathook',size:'stop',kind:'Cleft pike-pole',on:'bush',wild:true,name:'Lonely Bay Boathook',x:-10050,z:9350,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A twelve-foot ash pike-pole jammed upright in a granite cleft like a mast, wearing one tarnished brass ring on its iron hook.',
  props:[
   {id:'cleft',type:'stones',custom:'south-boathook',x:0,z:0,a:0},
   {id:'fuel',type:'woodpile',x:-3,z:1,a:.6},
   {id:'seat',type:'bench',x:-2.6,z:-1.6,a:.5}
  ],
  paths:[[0,-4,0,6,.9],[0,0,2,2,.9],[0,0,-2.6,-1.6,.9]],
  finds:[
   {id:'cleftpouch',x:0,z:0,y:.8,label:'Pull the oiled pouch out of the rock cleft',text:'A weathered logbook is mostly pulp, but its brass clasp, three silver coins, and a dry bottle of juniper tonic survived intact.',give:{gold:3,tonic:1,juniper:2}}
  ],
  doings:[
   {id:'ring-hook',do:'ring',x:0,z:.9,y:1.1,sound:'bell',label:'Tap the brass ring on the pike-pole',
    lines:['A crisp bright bell-note slips off the tarnished hoop and carries over the ridge, miles from any wharf.'],
    again:['The brass ring spins twice on the iron hook and answers brighter than before. Signals struck here: {all}.'],
    night:['The high metallic chime cuts clean through the dark spruce like an anchor watch out at sea.'],
    flag:'ring-tapped'},
   {id:'sit-cleft',do:'sit',x:-2.6,z:-1.6,y:.48,a:.5,sound:'gust',
    needs:'ring-tapped',shut:'Strike the brass ring on the pike-pole first.',
    label:'Sit beside the split-granite mast',
    lines:['The ridge wind nudges the tarnished brass hoop on the tall ash pole until it gives one soft answering clink.'],
    again:['Miles from any wharf, the upright pike-pole watches the pine tops like a mast in calm water.']}
  ]
 },
 {id:'channel-skiff-ribs',size:'stop',kind:'Bush skiff ribs',on:'bush',wild:true,name:'Channel Skiff Ribs',x:-1500,z:9000,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'Fourteen steam-bent white-oak skiff ribs laid out in exact order on warm upland granite, five miles from the French River.',
  props:[
   {id:'ribs',type:'rowboat',custom:'south-skiff-ribs',x:0,z:0,a:.2},{id:'horse',type:'sawhorse',x:-3,z:-1,a:.2},
   {id:'oakstack',type:'woodpile',x:3,z:-1,a:-.3},{id:'chest',type:'crates',x:2,z:2,a:.1}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-3,-1,.9],[0,0,2,2,.9]],
  finds:[
   {id:'boatbuilderbox',x:2,z:2,y:.7,label:'Open the shipwright’s tool box',text:'Dry oak trunnels, a sharp block plane, two tins of boat pitch, and a pencil drawing of a sixteen-foot Nipissing skiff.',give:{peg:5,gum:2,tools:1}}
  ],
  people:[
   {id:'duncan',name:'Duncan Cranshaw',sex:'m',age:54,craft:'boatbuilder',
    looks:'white-oak curls caught in his grey beard, folded brass rule in his breast pocket, scarred thumbs',temper:'patient',
    day:[[6,'oakstack','selects oak'],[10,[0,2.2],'checks sheer'],[15,'horse','planes trunnels'],[19,'chest','oils planes']],
    lines:{
     hello:[
      'People ask why I bend skiff ribs five miles uphill from water. Because the straightest white oak in the district grows right on this ledge, and snow hauls easier than green logs.',
      'Sight down the third rib from the bow. Not a knot, not a check, and sweet as a fiddle back.'
     ],
     again:[
      'Still waiting for good sledding snow to haul her down to the French. No harm in letting white oak cure one extra autumn.',
      'Run your thumb down the gunwale line. You can feel a fair curve faster than you can measure it.'
     ],
     evening:[
      'Low sun shows every bump a hand plane missed at noon. Best hour to finish a sheer strake.'
     ],
     rain:[
      'A damp afternoon keeps the oak supple while I shave pegs under the spruce boughs.'
     ],
     winter:[
      'Wait for two feet of crusted February snow, lash her on birch skids, and she will glide down to the river like a swan.'
     ],
     known:[
      'Good eye for a clean curve. Care to drive a cedar peg while the glue is warm?'
     ],
     trouble:[
      'Porcupines keep licking the salt off my steam-box staves. Nearly chewed a bevel right out of the sternpost.'
     ],
     about:[
      'Built twenty-seven skiffs between Callander and the French mouth. Every single one still floats dry.'
     ]
    }}
  ],
  doings:[
   {id:'sight-ribs',do:'measure',x:0,z:1.5,y:.8,sound:'wood',label:'Sight along the fourteen steam-bent ribs',
    lines:['Every pale oak curve falls into an unbroken sweep from stem to transom, fair as a drawn line.'],
    again:['Duncan squints beside you and nods: not a single rib has sprung a hair out of true. Inspections counted: {all}.'],
    flag:'ribs-sighted'},
   {id:'drive-trunnel',do:'turn',x:-2.3,z:-.4,y:.8,sound:'hammer',
    needs:'ribs-sighted',shut:'Sight the curve of the oak ribs first so you know her sheer.',
    label:'Tap an oak trunnel snug on the horse',
    lines:['Three crisp mallet blows seat the seasoned oak pin tight in its mortise with a solid wooden ring.'],
    again:['Clean cedar and oak shavings curl off the bench; the frame stands one peg closer to the French River.']}
  ]
 },
 {id:'granite-bake-oven',size:'stop',kind:'Shanty bake oven',on:'bush',wild:true,name:'Granite Bake Oven',x:-5950,z:8550,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A low domed clay-and-granite bread oven built by winter shanty crews on a dry south ridge, its iron door propped ajar.',
  props:[
   {id:'oven',type:'stones',custom:'south-bake-oven',x:0,z:0,a:0},
   {id:'birchwood',type:'woodpile',x:-3,z:0,a:.3},{id:'board',type:'table',x:3,z:1,a:-.2}
  ],
  paths:[[0,-4,0,6,.9],[0,1,3,1,.9],[0,0,-3,0,.9]],
  finds:[
   {id:'ovencrock',x:3,z:1,y:.8,label:'Check the stoneware crock under the table',text:'Sealed tight with beeswax: a sack of clean grain, two dry oatcakes, a chunk of maple sugar, and a cast-iron bread peel.',give:{grain:2,oatcakes:2,maple:1}}
  ],
  people:[
   {id:'flora',name:'Flora Wetherby',sex:'f',age:51,craft:'camp baker',
    looks:'flour dusted across her wool sleeves, iron bread peel propped near her boot, merry hazel eyes',temper:'brisk',
    day:[[5,[0,2.3],'fires maple'],[10,[1.6,2.1],'checks heat'],[15,'board','kneads dough'],[19,'birchwood','stacks kindling']],
    lines:{
     hello:[
      'Stand clear of the mouth till I draw the coals. Dry sugar-maple embers turn that stone dome hot enough to bake forty loaves before supper.',
      'No thermometer needed out here. Hold your bare wrist inside for five counts: if you pull back on four, the bread goes in.'
     ],
     again:[
      'Smell the birch smoke and toasted crust? Best perfume in the south bush, and half the cruisers follow it two miles off trail.',
      'The stone hearth is still warm from this morning’s batch if you want to try the iron peel.'
     ],
     evening:[
      'When the last loaves come out brown, I slide a pot of beans in and let the dying granite cook them till dawn.'
     ],
     rain:[
      'Clay dome sheds rain like a turtle shell. Only my apron gets damp running between the table and the door.'
     ],
     winter:[
      'Twenty below and a hot bake oven on a pine ridge makes every teamster on the tote road remember his manners.'
     ],
     known:[
      'You have a clean hand with a fire. Help me dust the board before the next rising.'
     ],
     trouble:[
      'A red fox tried to steal a cooling loaf straight off the cedar table last week and burned his whiskers on the tin.'
     ],
     about:[
      'Baked for three river camps on the French before I claimed this ridge. Good stone never forgets how to hold heat.'
     ]
    }}
  ],
  doings:[
   {id:'test-oven',do:'light',x:0,z:1.3,y:.8,sound:'match',label:'Rake maple embers clear of the oven floor',
    lines:['Glowing hardwood coals spill out onto the hearth apron, leaving the granite dome radiating clean dry baking heat.'],
    again:['Flora taps the hot clay crown with her knuckle: evenly fired right to the back wall. Batches fired here: {all}.'],
    winter:['Warm bread-stone heat wraps your cold knuckles the instant the iron door swings wide.'],
    flag:'oven-warm'},
   {id:'slide-peel',do:'turn',x:2.3,z:1.1,y:.8,sound:'wood',
    needs:'oven-warm',shut:'Draw the maple coals off the stone floor first.',
    label:'Dust the bread peel on the kneading table',
    lines:['A soft cloud of white flour settles across the iron paddle; the warm granite smell makes you hungry on the spot.'],
    again:['You slide the dusted peel smooth across the warm stone floor like a shanty baker of ten winters.']}
  ]
 },
 {id:'whitefish-salt-barrel',size:'stop',kind:'Stencilled bush barrel',on:'bush',wild:true,name:'Whitefish Salt Barrel',x:-2860,z:9850,yaw:0,r:15,
  sight:[[0,22,12]],
  text:'A cedar fish cask wedged between two mossy boulders, stencilled in faded lampblack: "FIRST CATCH OF ’89. NOT FOR THE INSPECTOR."',
  props:[
   {id:'cask',type:'barrels',custom:'south-salt-cask',x:0,z:0,a:0},{id:'box',type:'crates',x:1,z:2,a:.1},
   {id:'seat',type:'bench',x:-2.6,z:2.2,a:.5}
  ],
  paths:[[0,-4,0,6,.9],[0,0,-2.6,2.2,.9]],
  finds:[
   {id:'falsehead',x:0,z:0,y:.8,label:'Tap out the barrel’s false head',text:'No fish left after all these seasons, only a stoneware bottle of contraband spirits, two tins of spiced fish chowder, and five silver dollars.',give:{spirit:1,chowder:2,gold:5}}
  ],
  doings:[
   {id:'knock-cask',do:'knock',x:0,z:1.1,y:.8,answer:1,sound:'wood',label:'Rap the stencilled cedar staves',
    lines:['The top half rings drum-hollow, the bottom half thuds flat. Something loose inside shifts and knocks once back against the wood.'],
    again:['Definitely a false head three inches above the chimes. Travellers who checked the smuggling cask: {all}.'],
    flag:'cask-rapped'},
   {id:'snug-hoop',do:'turn',x:1.1,z:1.4,y:.7,sound:'metal',
    needs:'cask-rapped',shut:'Sound the cedar staves first to hear where the false head sits.',
    label:'Tap the loose iron hoop back tight',
    lines:['Two sharp blows seat the rusted band snug around the salt-cured cedar so the rain stays out of the secret compartment.'],
    again:['The old cask sits tight as a cellar keg between the mossy boulders, keeping its joke dry.']}
  ]
 },
 {id:'lantern-perch-point',size:'stop',kind:'Ridge beacon pole',on:'bush',wild:true,name:'Lantern-Perch Point',x:7050,z:9700,yaw:2.094,r:15,
  sight:[[0,22,12]],
  text:'A tall peeled spruce spar guyed to highland rock, rigged with a creaking pulley rope and an iron storm-lantern basket.',
  props:[
   {id:'beacon',type:'lantern',custom:'south-beacon-spar',x:0,z:0,a:0},
   {id:'oilchest',type:'crates',x:2,z:1,a:.3},{id:'fuel',type:'woodpile',x:-2,z:1,a:-.2}
  ],
  paths:[[0,-4,0,6,.9],[0,0,2,1,.9]],
  finds:[
   {id:'pulleybox',x:2,z:1,y:.7,label:'Unlock the tender’s oil chest',text:'Stocked for a week of autumn fog: two full cans of lamp oil, a spare hurricane wick, a bottle of warming nightdrops, and three coins left by passing cruisers.',give:{oil:2,nightdrops:1,gold:3}}
  ],
  doings:[
   {id:'hoist-beacon',do:'turn',x:0,z:1.0,y:1.0,sound:'rope',label:'Haul the storm-lantern pulley line',
    lines:['The ash block squeaks overhead as the iron basket climbs clear above the spruce crown and swings gently in the highland wind.'],
    again:['The hemp halyard runs cleaner on the greased sheave; you belay it firm on the granite eye-bolt. Hoists made here: {all}.'],
    rain:['Wet hemp bites tight in your palms as the iron basket rises above the dripping boughs.'],
    flag:'beacon-hoisted'},
   {id:'light-beacon',do:'light',x:1.1,z:.6,y:.9,sound:'lantern',
    needs:'beacon-hoisted',shut:'Haul the pulley rope first so the storm-lantern basket hangs clear.',
    label:'Strike a match to the hurricane wick',
    lines:['Warm golden light blooms inside the thick storm glass, throwing tall spruce shadows across the bare rock.'],
    again:['The trimmed wick catches clean without a flicker, steady enough to mark the ridge through fog.'],
    night:['A clean yellow eye lifts above the black highland pines, visible for miles across the south bush.']}
  ]
 },
 {
  id:'ice-hut-hamlet',size:'cluster',kind:'Barrel-lashed ice-hut hamlet',on:'water',floating:true,
  name:'The Spring-Refuser Ice-Hut Hamlet',x:-3200,z:-2800,y:.56,yaw:.18,r:30,view:1550,
  text:'Four brightly painted cedar ice-fishing shanties that refused to haul off before spring thaw, now lashed onto yellow flotation barrels and timber catwalks five kilometres west of Iron Island. Wooden sleigh runners still drip green lake-weed beneath every floor, stove smoke curls over summer waves, and Iron Island’s magnetic ore keeps a giant brass weather-vane needle twitching east atop a crooked spruce mast.',
  decks:[
   {x:0,z:0,w:7.8,d:7.8,y:0},
   {x:0,z:6.1,w:4.4,d:5.0,y:-.14},
   {x:-5.3,z:.4,w:3.4,d:2.4,y:0},
   {x:-8.4,z:.2,w:4.4,d:5.0,y:0},
   {x:0,z:-5.2,w:2.8,d:3.2,y:0},
   {x:0,z:-8.6,w:5.8,d:4.4,y:0},
   {x:5.3,z:.4,w:3.4,d:2.4,y:0},
   {x:8.4,z:.2,w:4.4,d:5.0,y:0},
   {x:-4.6,z:-4.6,w:3.2,d:2.2,y:0},
   {x:-7.6,z:-6.4,w:4.2,d:4.0,y:0}
  ],
  beacons:[
   {x:2.9,z:-2.8,y:10.9,colour:0xffc966,size:17,night:true,far:true,reach:1650},
   {x:-1.8,z:8.1,y:2.4,colour:0xffaa50,size:4.6,night:true,flame:true},
   {x:1.8,z:8.1,y:2.4,colour:0xffaa50,size:4.6,night:true,flame:true},
   {x:0,z:-8.1,y:2.1,colour:0xff8f3d,size:4.2,night:true,flame:true}
  ],
  buildings:[],
  props:[
   {id:'ice-hut-hamlet',type:'raft',custom:'ice-hut-hamlet',x:0,z:0,a:0,fixed:true}
  ],
  paths:[
   [0,8.1,0,-7.4,1.5],
   [-7.0,.4,7.0,.4,1.4],
   [-1.8,-1.8,-6.4,-5.4,1.3]
  ],
  finds:[
   {
    id:'runner-grease-tin',x:7.0,z:1.5,y:.5,
    label:'Pry open Ernie’s runner-grease tin',
    text:'A dented lard pail packed with tallow, four silver dollars saved for December axle bolts, a bottle of lamp oil, and a pencilled note: DO NOT WASH THE ASH RUNNERS. WINTER COMES FAST.',
    give:{gold:4,oil:1}
   }
  ],
  doings:[
   {
    id:'iron-dip-reel',do:'work',x:.4,z:-.2,reach:3.6,fixed:true,sound:'creak',
    label:'Crank the brass dip-reel and sight the crazy-compass mast',
    pair:{
     kind:'work',stateKey:'reel',wait:10,reach:8,leave:9,
     resident:'nora',residentName:'Nora Lindqvist',
     verb:'work the magnetic dip-reel and compass lanyard with',
     solo:'heave the brass dip-reel with Nora Lindqvist',
     secs:22,soloSecs:7,sound:'bell-ship',
     tale:'ice-hut-lodestone-haul',keep:'ice-hut-lodestone',good:'ore',
     waitMsg:'Steadying the brass dip-reel over the summer ice-hole. Waiting up to {wait} s for a second hand on the compass-mast lanyard, or press again to {solo}.',
     hostMsg:'You wind the brass dip-reel smooth and steady while {partner} hauls the iron mast lanyard taut against Iron Island’s pull! The giant red needle locks dead east, a weed-wrapped lump of Nipissing magnetite breaks the square floor-hole with two fishhooks stuck to its belly, and Nora lets you keep the Iron Island Pocket Lodestone!',
     guestMsg:'You haul the compass-mast lanyard tight just as {partner} cranks the brass dip-reel up through the open floor-hole! The crazed weather-vane steadies dead east toward Iron Island, a heavy black magnetite stone clears the boards dripping lake-weed, and Nora presses an Iron Island Pocket Lodestone into your palm!',
     bonusLine:'Clovis grudgingly tosses a lump of raw bottom iron into your pack for keeping the line clear of his yellow barrels.',
     soloMsg:'You and Nora Lindqvist heave together on the brass dip-reel while the red vane overhead spins wild toward Iron Island. Halfway up the iron plumb-line snags a barrel hoop and slips back down; Nora says it takes two live hands, one cranking the reel and one steadying the mast lanyard, to bring the heavy lodestone clear.'
    },
    lines:[
     'The brass drum chatters as iron wire drops straight through the open floor-hole into fourteen metres of dark lower-lake water.',
     'Overhead the red compass needle twitches east toward Iron Island like a setter sniffing partridge.'
    ]
   },
   {
    id:'fish-icehole',do:'work',x:-1.4,z:.7,reach:2.8,fixed:true,sound:'water',
    label:'Jig a winter tip-up through the open floor-hole',
    lines:[
     'You drop a red-beaded winter spoon through a square ice-hole into warm open July water. A yellow perch rises, examines your snow-boot toes through the hole, and leaves in disgust.',
     'The birch tip-up flag snaps upright! You haul hand over hand and bring up a rusted sardine tin welded tight to a sliver of Iron Island ore.',
     'Clovis watches from under his fur-flap cap and nods once: see, same depth as February, only the augering goes quicker.'
    ]
   },
   {
    id:'read-thaw-board',do:'read',x:-2.4,z:3.0,reach:3.0,fixed:true,
    label:'Read the crossed-out thaw notice',
    lines:[
     'Thick white letters once announced ICE STILL SAFE. Someone painted a red tar stripe through ICE and lettered BARRELS STILL SAFE underneath in bright mustard.',
     'Pencilled along the bottom edge in Clovis Gauthier’s cramped fist: Spring is a rumour put about by shore boat-sheds. Our runners stay greased till December.'
    ]
   },
   {
    id:'warm-stove-coffee',do:'drink',x:0,z:-7.6,reach:3.0,fixed:true,sound:'fire',
    label:'Pour a tin mug from Nora’s potbelly stove',
    lines:[
     'Black chicory coffee hot enough to blister paint, brewed over split birch while summer waves slap yellow barrels six inches beneath the floorboards.',
     'Nora slides the enamel pot back over the glowing firebox grate: strong enough to float a ten-penny nail, and cheaper than rowing five miles to Harrow Cove.'
    ]
   }
  ],
  people:[
   {
    id:'clovis',name:'Clovis Gauthier',sex:'m',age:64,craft:'ice-hut elder',
    looks:'red-plaid Mackinaw wool coat left unbuttoned over flannel, fur-flap trapper cap pushed high on his brow, rubber swamp boots, wooden tip-up stick in hand',temper:'stubborn',
    day:[[6,[-1.5,.9],'watches the floor-hole'],[11,[-6.8,.8],'checks the red hut lashings'],[15,[-1.1,-7.2],'warms coffee by the stove'],[19,[-1.5,.9],'jigs by lantern light'],[22,[-6.8,.8],'tests the barrel ropes']],
    trade:{sells:{fish:18,oil:32,wood:14},buys:{spirit:42,cloth:38,peg:24}},
    lines:{
     hello:[
      'Keep your boots off the red paint. We are not moving ashore just because the lake had a warm week.',
      'Clovis Gauthier. Four winter shanties, twenty-eight yellow barrels, and not one cent of shore-lease paid since March.',
      'You laugh at the wooden runners underneath. Laugh again in January when you are dragging your shack out from scratch and we are already parked over the deep hole.'
     ],
     again:[
      'Still here, still floating, still waiting for the wind to turn north. That harbour-master owes me a bottle of rye if we last till frost.',
      'Step light near the centre hole. Ernie swapped two oak barrels out before breakfast and the boards still sit a fraction lively.'
     ],
     evening:[
      'Lanterns are up on the mast and Nora has the stove roaring. Tell me where else on Nipissing you get a stove fire and a cool lake breeze in the same chair.'
     ],
     rain:[
      'Corrugated tin beats a spruce bough every time. Sit on a pail and wait it out.'
     ],
     winter:[
      'Ha! Told every last man in Harrow Cove! Now watch who has the best corner of the ice without lifting a crowbar.'
     ],
     known:[
      'You do not lecture a man about his barrels. I respect that. Take fair prices on fish and lamp oil.'
     ],
     trouble:[
      'Put that iron away before you knock a bung out of my starboard puncheon!',
      'Start trouble on a barrel raft and we untie your skiff while you are still blinking.'
     ],
     about:[
      'In April the ice got soft three weeks early and the township sent a tug to tell us off. Ernie happened to have twenty-eight empty vinegar barrels in the barge, so we lashed the runners right across them and stayed put.',
      'The red shanty is mine. Built her in eighty-seven out of cedar fence rails and she has not missed a winter or a summer since.'
     ]
    }
   },
   {
    id:'nora',name:'Nora Lindqvist',sex:'f',age:52,craft:'stove-shanty cook',
    looks:'knitted teal cardigan, waxed canvas apron over dark wool skirt, brass pocket compass hung on a leather bootlace around her neck',temper:'dry',
    day:[[6,[.25,-7.65],'stokes the potbelly stove'],[11,[2.2,-2.1],'reads the crazy compass mast'],[15,[.25,-7.65],'simmers pickerel chowder'],[19,[1.2,5.2],'hangs the landing lamps'],[22,[.25,-7.65],'banks the stove coals']],
    trade:{sells:{chowder:26,oil:30,tools:48},buys:{fish:22,ore:36,wedge:28}},
    lines:{
     hello:[
      'Coffee is on the back lid, chowder is on the front, and yes, the men know it is summer. Do not waste your breath reminding them.',
      'Nora Lindqvist. I keep the stove shanty dry and the bait pails topped. Out here nobody drops by uninvited to borrow my skillet.',
      'Look up at that brass vane on the mast. Five kilometres east sits Iron Island, solid magnetic ore under the pines, and it pulls every needle on this raft crooked.'
     ],
     again:[
      'Back across the empty basin? Grab a friend and work the brass dip-reel with me; two live hands steady the mast lanyard and haul the real magnetite lumps off the mud.',
      'Clovis tried to tell a passing steamer yesterday that this was just very thin black ice. The captain nearly choked on his whistle.'
     ],
     evening:[
      'Our mast lamp shows clear across four miles of open lower lake once the sun drops. Half the skiffs out here steer by it now.'
     ],
     rain:[
      'Step under the mustard porch and pull up a birch round. The firebox dries wool socks in ten minutes.'
     ],
     winter:[
      'When the water finally locks hard around the barrels, Clovis is going to be unbearable until May.'
     ],
     known:[
      'Good steady hands on the reel. Help yourself to a mug anytime, and I pay honest coin for raw iron ore.'
     ],
     trouble:[
      'Do not wave steel near my stove pipe or I will pour cold minnow water down your collar.',
      'We live on floating barrels, friend. Keep your temper on dry land.'
     ],
     about:[
      'My husband built the mustard shanty wide enough for a real cast-iron stove because he hated cold beans. When the ice melted out from under us, I figured the soup tasted just as good over fourteen metres of blue water.',
      'If two of you work the dip-reel and the compass lanyard together, the needle stops dancing long enough to pull iron curios straight off the shoal.'
     ]
    }
   },
   {
    id:'ernie',name:'Ernie Pottle',sex:'m',age:41,craft:'barrel-lasher',
    looks:'yellow oilskin bibs rolled to the calves, faded red wool tuque, coil of tarred hemp over one shoulder, tin bailer clipped to his belt',temper:'cheerful',
    day:[[6,[6.9,.6],'checks the blue hut barrels'],[10,[-1.6,2.8],'touches up the thaw board'],[14,[-6.4,-4.9],'tightens the catwalk cribbing'],[18,[6.9,.6],'greases the ash runners'],[22,[-1.6,2.8],'checks the mooring bollards']],
    lines:{
     hello:[
      'Morning! Notice how level she rides? Secret is alternating fat vinegar barrels with tight cedar hoops and never letting Clovis stack firewood all on one side.',
      'Ernie Pottle, chief flotation engineer and runner-greaser. Folks think wooden sleigh runners look daft in summer, right up till freeze-up hits and we glide off first try.',
      'If you hear a dull hollow thump under your heels, do not panic. That is just Barrel Number Nine saying hello to a west swell.'
     ],
     again:[
      'Added two fresh lashings on the Perch Palace this morning! She barely dips an inch when Babe leans over with his bucket.',
      'Check my lard pail over by the blue hut porch if you need runner tallow. Well, mostly tallow. Maybe a few coins I hid from card night.'
     ],
     evening:[
      'Best part of twilight is watching the reflections of all four painted shanties wobble in the swells. Looks like a little carnival drifted off shore.'
     ],
     rain:[
      'Free fresh-water rinse for the barrel hoops! Keeps the cedar swollen tight as a drum.'
     ],
     winter:[
      'Hear that crunch? Ice grabbing the yellow staves! By Tuesday I am taking the barrels off and waxing the runners.'
     ],
     known:[
      'You have got real barrel-walk balance now. Hardly even reached for the rope rail.'
     ],
     trouble:[
      'Hey now! Poke a hole in my yellow drums and we all take a fourteen-metre bath together!'
     ],
     about:[
      'Everybody told me four ice huts would sink the second the pan broke. Showed them! Buoyancy is simple arithmetic: one tight puncheon lifts three hundred pounds, and Clovis only weighs two hundred even in his Mackinaw.'
     ]
    }
   },
   {
    id:'babe',name:'Babe Thibodeau',sex:'m',age:71,craft:'tip-up watcher',
    looks:'faded moss-green winter parka with one brass button missing, oversized knitted mittens clipped to his cuffs on string, five-gallon bait pail at his boot',temper:'quiet',
    day:[[6,[4.8,.6],'watches the east catwalk line'],[12,[1.9,1.4],'sits by the centre floor-hole'],[17,[4.8,.6],'checks his tip-up flag'],[21,[-.8,-7.4],'warms his mittens by the stove']],
    lines:{
     hello:[
      'Shh. Flag twitched.',
      'Not a perch. Iron ore again. Stole my best brass spoon Tuesday.',
      'Mittens stay clipped to the cuffs. Lose one in April, your hands freeze in November. Simple.'
     ],
     again:[
      'Still pulling east. Whole lakebed down there is a magnet.',
      'Nora says I ought to use a wooden hook. Tried it. Floated.'
     ],
     evening:[
      'Quiet water after sundown. Good for watching a red flag.'
     ],
     rain:[
      'Parka sheds rain fine. Kept me dry in sixty-eight, keeps me dry now.'
     ],
     winter:[
      'Good. Now the pail does not slide when a swell rolls under.'
     ],
     known:[
      'Quiet boots. Good fisherman.'
     ],
     trouble:[
      'Scaring the fish. Put it away.'
     ],
     about:[
      'Caught a nine-pound pickerel through this exact spot three winters back. Hole is still here. Water is still here. Why should I move?'
     ]
    }
   }
  ]
 },
 {
  id:'glass-well-scow',size:'cluster',kind:'Glass-bottom mill-race observation scow',on:'water',floating:true,
  name:'The Glass-Well Scow',x:-8080,z:12880,y:1.84,yaw:.42,r:28,view:1550,
  text:'A heavy tarred-oak observation scow moored directly above a flooded 1864 granite sawmill and broken overshot waterwheel in the Upper French River. A wide brass-framed glass floor-well cut straight through the raised deck lets you look down into the lit submerged arches and slowly turning timber wheel below, while mossy mill-dam pier tops break the swirling river current right off the bow.',
  decks:[
   {x:0,z:0,w:10.6,d:14.4,y:0},
   {x:0,z:7.55,w:2.8,d:.76,y:-.36},
   {x:0,z:8.25,w:2.8,d:.76,y:-.72},
   {x:0,z:8.95,w:2.8,d:.76,y:-1.08},
   {x:0,z:10.6,w:4.8,d:2.9,y:-1.44}
  ],
  beacons:[
   {x:0,z:-1.6,y:12.6,colour:0xffcb68,size:17,night:true,far:true,reach:1650},
   {x:-2.0,z:11.6,y:.5,colour:0xffad52,size:4.2,night:true,flame:true},
   {x:2.0,z:11.6,y:.5,colour:0xffad52,size:4.2,night:true,flame:true}
  ],
  buildings:[],
  props:[
   {id:'glass-well-scow',type:'raft',custom:'glass-well-scow',x:0,z:0,a:0,fixed:true}
  ],
  paths:[
   [0,10.6,0,4.8,1.5],
   [-3.7,5.2,-3.7,-4.6,1.3],
   [3.7,5.2,3.7,-4.6,1.3],
   [-3.7,4.8,3.7,4.8,1.3]
  ],
  finds:[
   {
    id:'salvage-tray',x:3.7,z:-2.2,y:.6,
    label:'Search Hector’s wet brass salvage tray',
    text:'A copper sorting pan half full of river gravel, two stamped 1864 sawmill bolts, four tarnished silver dollars, and a bottle of dry sperm-oil for the drop-lantern seal.',
    give:{gold:4,oil:1}
   },
   {
    id:'chart-locker',x:-3.5,z:-4.8,y:.8,
    label:'Inspect the bow chart-house instrument drawer',
    text:'Waterproof India ink, a folding brass sighting rule, and Bea’s furious margin note reading: GREAT-UNCLE BUILT A SAW-MILL SIX METRES TOO LOW FOR SPRING WATER.',
    give:{ink:1,gold:3}
   }
  ],
  doings:[
   {
    id:'mill-grapple-winch',do:'work',x:3.55,z:-.2,reach:3.6,fixed:true,sound:'creak',
    label:'Work the brass sighting-tiller and gantry grapple over the drowned mill-race',
    pair:{
     kind:'work',stateKey:'grapple',wait:10,reach:9,leave:10,
     resident:'hector',residentName:'Hector Pelletier',
     verb:'aim the glass-well sighting-tiller and heave the brass grapple with',
     solo:'heave the brass grapple winch with Hector Pelletier',
     secs:24,soloSecs:8,sound:'bell-ship',
     tale:'glass-well-sluice-key',keep:'mill-race-key',good:'ore',
     waitMsg:'Lowering the brass grapple jaws over the 1864 wheel-pit. Waiting up to {wait} s for a second hand on the sighting-tiller, or press again to {solo}.',
     hostMsg:'You lean on the iron-red gantry winch while {partner} calls bearings straight through the glass floor-well! The brass claws bite past a mossy timber bucket, the copper drop-lantern swings bright gold across the 1864 keystone, and up comes the heavy cast-brass Drowned Miller’s Sluice-Key!',
     guestMsg:'You sight straight through the lit emerald glass well and guide {partner}’s grapple claws past the broken overshot wheel! The winch groans, a shower of river silt drifts clear, and Hector drops the heavy cast-brass Drowned Miller’s Sluice-Key into your pack!',
     bonusLine:'Bea Corbeau slips a chunk of iron-bound millstone ore into your satchel for keeping the grapple claws clear of her glass pane.',
     soloMsg:'You and Hector crank the brass grapple together, dragging up a tangled beard of river-weed and one soggy cedar shingle. Hector wipes his brow: you need a second pair of eyes sighting straight through the glass floor while the winch turns to thread the claws into the 1864 strongbox notch.'
    },
    lines:[
     'The iron-red overhead winch ticks as brass claws descend past the riveted glass mullions into the sunlit green water below.',
     'Far down in the lit granite wheel-pit, the broken timber paddles stir in the French River current.'
    ]
   },
   {
    id:'copper-drop-lantern',do:'work',x:-3.55,z:-.2,reach:3.4,fixed:true,sound:'creak',
    label:'Lower the waterproof copper drop-lantern into the glass well',
    lines:[
     'You pay out brass chain and lower the sealed copper drop-lantern right beside the sunken granite sluice arch. Warm gold light blooms across the mossy 1864 keystone and makes the drowned oak waterwheel glow against the emerald water.',
     'Hector taps the pressure glass with a knuckle: only two bubbles a minute today, practically watertight!'
    ]
   },
   {
    id:'read-mill-sign',do:'read',x:-3.2,z:4.8,reach:3.2,fixed:true,
    label:'Read the painted mill-race signboard',
    lines:[
     'Bold gold-and-cream lettering on tarred cedar: DROWNED MILL-RACE (1864) - LOOK DOWN, MIND THE GLASS.',
     'Added underneath in smaller red paint by Beatrice Corbeau: No stomping on the mullions, no dropping boots in the wheel-pit, and yes, it really was my great-uncle’s sawmill.'
    ]
   },
   {
    id:'peer-glass-well',do:'look',x:0,z:3.5,reach:3.4,fixed:true,sound:'water',
    label:'Lean over the brass rail and study the 1864 waterwheel below',
    lines:[
     'Through the clear riveted glass floor, two mossy cut-granite arches frame a tilted overshot timber waterwheel still rocking gently in the Upper French River current.',
     'A tarnished brass mill-bell and iron bevel gears glint in the amber beam of Hector’s drop-lantern six metres down.'
    ]
   }
  ],
  people:[
   {
    id:'bea',name:'Beatrice Corbeau',sex:'f',age:54,craft:'glass-well hydrographer',
    looks:'brass magnifying loupe on a leather lanyard, dark green oilskin coat over tartan wool skirt, ink-stained drafting gloves',temper:'brisk',
    day:[[6,[-3.6,1.4],'measures the glass-well bearing'],[11,[-3.4,-3.8],'checks the chart-house log'],[15,[3.6,1.8],'surveys the drowned granite arch'],[19,[-3.6,1.4],'watches the lit wheel-pit at dusk'],[22,[-3.4,-3.8],'inks the evening sounding book']],
    trade:{sells:{ink:22,cloth:34,oil:28},buys:{ore:38,fish:20,wood:16}},
    lines:{
     hello:[
      'Wipe your heels before you step over the glass mullions. Thick plate glass costs more than a steam launch up here.',
      'Beatrice Corbeau. Look straight down between your boots: that mossy stone arch is my great-uncle’s 1864 sawmill, built six metres below high-water mark because he refused to listen to my grandmother.',
      'Do not lean on the brass rail with an anchor in your pocket. We are floating over the cleanest submerged masonry on the French River.'
     ],
     again:[
      'Back up the French River? Bring a partner to the brass grapple and the sighting-tiller. One pair of eyes on the glass and one hand on the winch will fetch up the 1864 sluice-key.',
      'Toby drew seventeen stones on the south arch before lunch and still refuses to take off his cork life-belt.'
     ],
     evening:[
      'Wait till dusk when Hector drops the copper lantern low beside the wheel. Every granite joint lights up like a drowned church.'
     ],
     rain:[
      'Step under the striped canvas awning! Keeps rain off the plate glass so you can still read the date stone down in the flume.'
     ],
     winter:[
      'When anchor-ice packs the weir piers we haul the glass shutters shut and wait for April.'
     ],
     known:[
      'You have got a steady eye through clear water. Fair coin here for ore or fresh river fish.'
     ],
     trouble:[
      'Drop that steel near my observation glass and I will have Hector winch you over the stern by your collar!',
      'Mind your manners on a glass-bottomed scow, traveller.'
     ],
     about:[
      'Great-Uncle Octave swore the granite weir would hold back the whole Nipissing outlet. Lasted four months before the spring melt put six metres of green river clean over his chimney.',
      'Two years ago I bolted three plate-glass panes into a timber scow and moored right over his wheel-pit. Half the river crews thought I was mad until they looked down at night.'
     ]
    }
   },
   {
    id:'hector',name:'Hector Pelletier',sex:'m',age:46,craft:'grapple and lantern winchman',
    looks:'rolled flannel sleeves, grease-streaked canvas apron, brass wrench tucked in his leather belt, cheerful soot smudge across one cheek',temper:'cheerful',
    day:[[6,[3.6,-.4],'oils the brass grapple winch'],[11,[-3.5,-.4],'seals the copper drop-lantern'],[15,[3.6,-.4],'tests the overhead gantry chain'],[19,[-3.5,-.4],'lowers the evening drop-lantern'],[22,[3.6,3.4],'checks the stern mooring lines']],
    trade:{sells:{oil:26,tools:46,peg:22},buys:{ore:34,fish:22,furs:40}},
    lines:{
     hello:[
      'Morning! Careful by the copper drum, I just packed the lantern seal with beeswax and tallow. Down to only two bubbles a minute now!',
      'Hector Pelletier, chief winchman and underwater lamp-tender. If it fell in the French River since sixty-four, my brass claws can scratch its roof.',
      'Want to try the big grapple? Grab a friend to call directions through the glass floor while I work the brake, or give it a solo pull with me first.'
     ],
     again:[
      'Lowered the copper lantern half a fathom deeper this morning and spotted a whole brass mill-bell wedged behind the bottom paddle!',
      'Check my wet salvage tray over on the starboard side if you want to see what came up yesterday.'
     ],
     evening:[
      'Best hour on the river! One warm copper lamp down in six metres of dark water turns the whole wheel-pit pure gold.'
     ],
     rain:[
      'Rain makes the deck slick, so grab the brass rail. Under the waterwheel nothing ever notices a shower.'
     ],
     winter:[
      'Cold water shrinks my rubber gasket a hair, so I double-wrap the lantern collar with oiled hemp.'
     ],
     known:[
      'Smooth hand on the winch! You ever want spare lamp oil or iron tools out here, I keep honest stock.'
     ],
     trouble:[
      'Easy now! Swing a blade near my gantry chains and you will snag your own coat!'
     ],
     about:[
      'Built the copper drop-lantern out of an old steamer binnacle, three brass bolts, and a pickled-egg jar lid. Bea laughed for a week until it lit up the entire 1864 waterwheel.'
     ]
    }
   },
   {
    id:'toby',name:'Toby Marceau',sex:'m',age:29,craft:'dry-boots river draftsman',
    looks:'oversized canvas cork life-belt strapped firmly over a buttoned tweed vest, charcoal smudges on his chin, linen sketchbook clipped to a cedar board',temper:'earnest',
    day:[[6,[1.8,4.6],'sketches the south weir piers'],[11,[-3.4,2.8],'draws the sunken waterwheel through the glass'],[15,[3.4,3.4],'measures the river current drift'],[19,[-2.6,4.8],'checks the dusk lantern shadows'],[22,[-3.4,-3.2],'tucks his sketchbooks dry']],
    lines:{
     hello:[
      'Do not mind the cork life-belt. I cannot swim a stroke, and I see no shame in dressing for six metres of moving river.',
      'Toby Marceau. I am drawing every stone of the 1864 mill-race without once getting my socks damp. Modern engineering is a miracle.',
      'Stand right over the north pane and watch the seventh bucket on the big wheel. When the current shifts it rocks half an inch!'
     ],
     again:[
      'Counted forty-two cut granite blocks so far, plus one iron wrench somebody dropped in seventy-one.',
      'Hector keeps offering to lower me down in a diving helmet. I told him I prefer glass two inches thick between me and pickerel.'
     ],
     evening:[
      'When the copper lamp glows underneath the glass, I can trace the woodgrain on the drowned wheel spokes from right here.'
     ],
     rain:[
      'Rain dots my charcoal paper, so I tuck right under the striped awning and draw from the dry rail.'
     ],
     winter:[
      'Honestly I like winter best. Solid ice makes a man with a cork life-belt look downright sensible.'
     ],
     known:[
      'Look at this new sheet: I finally got the iron bevel-gear teeth lined up with the granite arch!'
     ],
     trouble:[
      'Please do not rock the scow! My ink bottle is uncorked and I am very buoyant if provoked!'
     ],
     about:[
      'Hired on in Ottawa to draw bridges, then heard about a glass-bottomed scow anchored over a whole drowned sawmill on the French River. Never looked back, except straight down.'
     ]
    }
   }
  ]
 },
 {id:'hwy17-honesty-pie-box',size:'stop',kind:'Roadside curiosity',on:'road',
  name:'The Honesty Pie-Safe',x:-10659,z:-17701,yaw:-3.126,r:16,
  text:'A whitewashed screened wooden pie-safe rests atop a granite plinth beside Highway 17, guarded only by a chained red coffee can, a brass dinner triangle, and a suspiciously large pinecone.',
  props:[
   {id:'piesafe',type:'sign',custom:'honesty-pie-safe',x:0,z:0,a:0}
  ],
  paths:[[0,5,0,1.4,1.5]],
  finds:[
   {id:'honesty-blueberry-tart',x:0.2,z:0.4,y:1.0,label:'Check the lower tin-screen shelf of the pie-safe',
    text:'Wrapped neatly in waxed brown paper beside the bear’s shiny pinecone sit a fresh blueberry grunt, a handful of wild berries, and two nickels left as change.',
    give:{grunt:1,berries:2,gold:1}}
  ],
  doings:[
   {id:'ring-pie-triangle',do:'ring',x:-.6,z:1.2,reach:3.2,sound:'bell',shared:true,flag:'hwy17-honesty-pie-box.ring',
    label:'Strike the brass pie-safe dinner triangle',
    lines:[
     'A bright silver ring carries across the roadside alders. Nobody comes out of the woods to make change, though a jay answers twice from a spruce top.',
     'The sign above the screened door reads: BLUEBERRY PIES: 5¢. BEAR PAID WITH A PINECONE (PLEASE KEEP THE CHANGE).'
    ]}
  ]
 },
 {id:'hwy17-wrong-way-signpost',size:'stop',kind:'Roadside curiosity',on:'road',
  name:'The Overly Honest Fingerpost',x:-9962,z:-17666,yaw:-0.393,r:16,
  text:'A tall whitewashed roadside fingerpost bristles with contradictory painted arrow blades pointing toward Sturgeon Falls, mosquitoes, blackflies, and a good place to turn around two hundred yards back.',
  props:[
   {id:'fingerpost',type:'sign',custom:'overly-honest-fingerpost',x:0,z:0,a:0}
  ],
  paths:[[0,5,0,1.4,1.5]],
  finds:[
   {id:'fingerpost-compass',x:0.2,z:0.3,y:.5,label:'Check the hollow knot at the foot of the fingerpost',
    text:'Wedged inside the granite base socket are a brass pocket compass stubbornly pointing straight at Verner, an ink bottle, and two silver coins.',
    give:{gold:2,ink:1}}
  ],
  doings:[
   {id:'spin-fingerpost',do:'signal',x:0,z:1.2,reach:3.2,sound:'wood',shared:true,flag:'hwy17-wrong-way-signpost.spin',
    label:'Spin the loose red Adventure arrow at the top',
    lines:[
     'The loose top blade whirls four full turns on its iron spindle before settling dead-on toward a promising clump of tag alders.',
     'Every other arm remains brutally candid: STURGEON FALLS: 6 MI (OR 412 MI IF YOU MISS THE TURN).'
    ]}
  ]
 },
 {id:'hwy17-tin-telephone-booth',size:'stop',kind:'Roadside curiosity',on:'road',
  name:'The Wire-Less Ottawa Telephone',x:-9361,z:-17303,yaw:-0.561,r:16,
  text:'An oak magneto crank telephone hangs at chest height on a solitary cedar telegraph pole beside Highway 17, trailing two feet of coiled copper wire that ends cleanly in mid-air.',
  props:[
   {id:'phone',type:'sign',custom:'wireless-ottawa-phone',x:0,z:0,a:0}
  ],
  paths:[[0,5,0,1.4,1.5]],
  finds:[
   {id:'phone-coin-return',x:0,z:0.4,y:1.1,label:'Feel inside the brass telephone coin return',
    text:'Three bright nickels clink out of the brass cup along with a folded telegraph blank reading: LINE STOPPED AT MILE 9, PLEASE USE LOUDER VOICE.',
    give:{gold:3}}
  ],
  doings:[
   {id:'crank-ottawa-phone',do:'ring',x:0,z:1.2,reach:3.2,sound:'bell',shared:true,flag:'hwy17-tin-telephone-booth.crank',
    label:'Crank the brass magneto three times and shout east',
    lines:[
     'The twin brass bells jangle briskly while the two-foot stub of coiled copper wire vibrates heroically against empty Nipissing air.',
     'Nobody answers from Ottawa, which saves you at least forty minutes of parliamentary paperwork.'
    ]}
  ]
 },
 {id:'hwy17-tall-mailbox',size:'stop',kind:'Roadside curiosity',on:'road',
  name:'The Four-Metre Bear-Proof Mailbox',x:-8770,z:-16928,yaw:-0.563,r:16,
  text:'A shiny galvanized rural mailbox sits bolted atop a four-metre cedar pole beside Highway 17, accompanied by a rickety stepladder that falls two metres short and a pulley rope tied to the red tin flag.',
  props:[
   {id:'mailbox',type:'sign',custom:'bear-proof-mailbox',x:0,z:0,a:0}
  ],
  paths:[[0,5,0,1.4,1.5]],
  finds:[
   {id:'tall-mailbox-cleat',x:-0.6,z:0.4,y:.6,label:'Check the tin box wired under the bottom ladder rung',
    text:'Inside a dry biscuit tin wired to the ladder cleat rest two oatcakes, a tin of lantern oil, and two silver coins marked FOR STILTS.',
    give:{oatcakes:2,oil:1,gold:2}}
  ],
  doings:[
   {id:'pull-mailbox-flag',do:'signal',x:0.2,z:1.2,reach:3.2,sound:'wood',shared:true,flag:'hwy17-tall-mailbox.flag',
    label:'Pull the pulley cord to snap the sky-high red mail flag',
    lines:[
     'Hemp rope squeaks up four metres of cedar pole as the red tin mail flag snaps upright into the breeze, ready for a postman with remarkable legs.',
     'The green board nailed at eye level states cheerfully: RURAL ROUTE 3. MOUNTED ABOVE BEAR REACH. POSTMAN PLEASE BRING STILTS.'
    ]}
  ]
 }
,
 {
  id:HOUSE_BARGE_ID,size:'cluster',kind:'Moving two-storey farmhouse barge and steam launch',on:'water',floating:true,noBeacon:true,
  crawler:(t,w)=>houseBargePose(t,w?.province?.sites?.state),
  name:'No. 14 Concession Road (In Transit)',x:HOUSE_BARGE_CX,z:HOUSE_BARGE_CZ,yaw:0,r:30,view:1400,
  text:'A complete two-storey clapboard Ontario farmhouse, white picket fence, red-flagged rural mailbox, flapping clothesline, and smoking red brick kitchen chimney cribbed atop a broad timber scow, towed steadily across open Lake Nipissing by a tiny straining steam launch called La Petite Puissance.',
  rumour:'If you take the steamer south from Ash Point toward Red Kilns and see a two-storey clapboard farmhouse with a smoking chimney and a clothesline full of woollens overtaking you off the beam, do not swear off cider. Madame Gagnon is moving her whole farm to Cache Bay and refused to put out the soup stove for the crossing.',
  decks:[
   {x:0,z:0,w:11.2,d:19.2,y:HOUSE_DECK_Y},
   {x:0,z:-.2,w:7.2,d:10.6,y:HOUSE_FLOOR_Y},
   {x:0,z:21.0,w:3.4,d:8.8,y:HOUSE_TUG_Y}
  ],
  buildings:[],
  props:[
   {id:HOUSE_BARGE_ID,type:'raft',custom:HOUSE_BARGE_ID,x:0,z:0,a:0,fixed:true}
  ],
  doings:[
   {
    id:'pull-porch-bell',do:'work',x:2.65,z:4.85,y:HOUSE_FLOOR_Y,reach:3.6,fixed:true,sound:'bell-ship',
    label:'Ring the brass porch bell and trim the clothesline sheet to signal the tug',
    pair:{
     kind:'work',stateKey:'fullSteam',wait:12,reach:8,leave:10,
     resident:'elodie',residentName:'Madame Elodie Gagnon',
     verb:'ring the porch bell and sheet home the wet quilt with',
     solo:'clang the brass porch bell with Madame Elodie Gagnon',
     secs:28,soloSecs:6,sound:'bell-ship',
     tale:'house-barge-salute',keep:'house-barge-flag',good:'chowder',
     waitMsg:'Holding the brass porch bell-cord taut. Waiting up to {wait} s for a second hand on the clothesline tackle, or press again to {solo}.',
     hostMsg:'You clang three smart strokes on the porch bell while {partner} hauls the wet patchwork quilt taut into the breeze! Ahead on the hawser, Captain Archie opens La Petite Puissance’s brass whistle in a proud double blast, the whole farmhouse surges half a knot faster, and Madame Gagnon presses a spare red tin No. 14 Mailbox Flag and hot pea soup into your hands!',
     guestMsg:'You haul the wet patchwork quilt tight as a mizzen sail just as {partner} rings three bright strokes on the brass porch bell! Captain Archie answers with a triumphant double steam-whistle from the tug ahead, Hector cheers from his jack-screws, and Madame Gagnon rewards you with a painted tin No. 14 Mailbox Flag!',
     bonusLine:'Barnaby Fisk stamps your coat sleeve RECEIVED IN TRANSIT for the Dominion Post Office.',
     soloMsg:'You and Madame Elodie Gagnon ring three lively strokes on the brass porch bell. Ahead on the hawser Captain Archie waves his cap and gives one cheerful toot on the steam whistle, though Elodie laughs that it takes a second pair of hands on the clothesline tackle to truly make the old house fly.'
    },
    lines:[
     'The brass porch dinner-bell rings clear across the chop and a plume of white whistle steam leaps from La Petite Puissance twenty metres ahead.',
     'A red union suit and patchwork quilt snap taut on the clothesline like a proud Ontario mizzen sail.'
    ]
   },
   {
    id:'turn-crib-jack',do:'work',x:4.45,z:1.55,y:HOUSE_DECK_Y,reach:3.4,fixed:true,shared:true,sound:'creak',
    label:'Give Hector’s starboard house-mover jack-screw a half-turn',
    lines:[
     'The iron jack-bar groans a quarter-turn, the cedar cribbing gives a deep settling pop, and the parlour screen door upstairs clicks shut for the first time since Tuesday.',
     'Hector peers along the eaves with one eye closed and declares the kitchen floor flatter than a Sunday pancake.'
    ]
   },
   {
    id:'check-mailbox',do:'read',x:-2.65,z:7.15,y:HOUSE_DECK_Y,reach:3.4,fixed:true,
    label:'Inspect the tin rural mailbox nailed to the white picket fence',
    lines:[
     'Stencilled neatly along the galvanized flank: NO. 14 CONCESSION ROAD, IN TRANSIT TO CACHE BAY. PLEASE DO NOT DROP PARCELS OVERBOARD.',
     'Inside sit three dry seed catalogues, a municipal bridge-tax notice marked FORWARDED BY WATER, and a fresh note from Barnaby Fisk requesting a dry pair of socks.'
    ]
   }
  ],
  finds:[
   {id:'house-barge-milkcan',x:-3.15,z:4.45,y:HOUSE_FLOOR_Y,label:'Lift the lid of the porch milk-can beside the rocking chair',
    text:'Tucked inside a clean tin milk-can wrapped in a checkered tea-towel sit two warm oatcakes, a flask of spruce beer, and three silver coins labelled TUG COAL.',
    give:{oatcakes:2,sprucebeer:1,gold:3}}
  ],
  people:[
   {
    id:'elodie',name:'Madame Elodie Gagnon',sex:'f',age:62,craft:'farmhouse mistress',
    looks:'starched blue gingham apron over a dark wool skirt, silver hair pinned under a lace cap, wooden soup-spoon tucked in her belt',temper:'warm',
    day:[[0,[1.55,3.85,HOUSE_FLOOR_Y],'watches the lake from her front veranda'],[12,[-1.05,-3.25,HOUSE_FLOOR_Y],'stirs pea soup at the kitchen stove']],
    trade:{sells:{chowder:16,bannock:10,sprucebeer:14},buys:{fish:18,wood:14,oil:24}},
    lines:{
     hello:[
      'Bonjour, bonjour! Wipe your boots on the mat before you cross my threshold, the waves have been dusty all morning. Elodie Gagnon, Number Fourteen Concession Road.',
      'Mais voyons, everybody on the steamers stares as if they never saw a proper farmhouse take the water! My sister offered me a dry river lot at Cache Bay, Hector had the scow, and the pea soup was already simmering. Why put out a good fire?',
      'Step right inside the kitchen if you want a warm bowl. Just mind the cups, I tied every handle to the oilcloth with butcher twine.'
     ],
     again:[
      'Ah, te revoila! Pull up a chair, though mind the parlour bench, it is nailed to the floorboards since we cleared the south buoy.',
      'If you brought a friend aboard, ring my brass porch bell while they haul that wet quilt taut on the clothesline. Makes Captain McTavish puff up like a turkey cock.'
     ],
     evening:['I light both parlour lamps at dusk so the mail steamers know they are passing a respectable parlour and not some common timber raft.'],
     rain:['Rain on a shingle roof sounds twice as cozy when there are forty feet of cold lake underneath your cellar floor.'],
     winter:['Wait till November? Non, merci! Last neighbour who skidded his barn over January ice spent April fishing his hayloft out of the reeds.'],
     known:['Merci mille fois for that salute! Captain Archie blew his whistle so loud my butter churn danced clean across the linoleum.'],
     trouble:[
      'Eh bien! Put that iron away on my front porch! Nobody tracks trouble across my clean pine floorboards, on land or on water.',
      'Hors de ma maison with that weapon, before I chase you down the steps with a hot cast-iron ladle!'
     ],
     about:[
      'My late husband built every joint of this house in seventy-nine with square oak pegs. You think a little three-foot chop on Nipissing is going to bother honest timber? Jamais de la vie.',
      'That poor postman Barnaby stepped aboard at eight o’clock to hand me a tax paper, and Hector cast off while he was wiping his spectacles. I have been feeding him bannock ever since.'
     ]
    }
   },
   {
    id:'hector',name:'Hector Belanger',sex:'m',age:51,craft:'house mover',
    looks:'heavy leather suspenders over a grey flannel shirt, cedar shims jammed into every pocket, iron jack-bar resting over one shoulder',temper:'dry',
    day:[[0,[-4.35,1.35,HOUSE_DECK_Y],'checks the port corner jack-screws'],[12,[-4.35,-3.55,HOUSE_DECK_Y],'taps the cedar cribbing wedges']],
    lines:{
     hello:[
      'Doucement, doucement! Step light on the port corner, I just took a sixteenth off that wedge. Hector Belanger, building mover by trade, admiral by accident.',
      'Sixteen tons of honest white pine, one brick flue, three cord of cellar stone for ballast, and not a single cracked windowpane since we rolled off the skids. Tell the steamboat men to try that with their fancy parlours.',
      'Give that starboard iron jack-screw a half-turn if you want to hear good seasoned hemlock sing.'
     ],
     again:[
      'Three more turns on the aft screw and the upstairs cupboard stops swinging open every time Archie rounds the north buoy.',
      'Un vrai bijou, this scow. Built her for hauling railway ties, never dreamed she would carry a parlour organ and two geranium pots.'
     ],
     evening:['At dusk I walk all four corners with a lantern and a wooden mallet. Good cribbing rings like a cello; loose cribbing sounds like an alder barrel.'],
     rain:['Wet hemlock swells tight as a cooper’s barrel. Rain is the finest assistant a house mover ever hired.'],
     winter:['Everyone asks why we did not wait for ice. I moved a church on ice once in eighty-six. The choir finished their hymn half a mile downstream.'],
     known:['Bien joue! When that quilt filled up with wind we gained half a knot and the whole house rode level as a church pew.'],
     trouble:[
      'Holà, doucement with that! One stray hole in my scow planking and we will be running a two-storey submarine.',
      'Put that away, mon ami. You knock a single jack-screw out of plumb and the whole veranda drops six inches.'
     ],
     about:[
      'Why are we making big slow loops out here instead of heading straight into Cache Bay? Ask Captain Archie. He says the wind off the shoals needs two more hours to lay down before he threads the narrows with a gable roof acting like a topsail.',
      'Elodie will not let me take down the red brick chimney. Says a house without a warm flue looks abandoned. So I guyed it with four telegraph wires and prayed.'
     ]
    }
   },
   {
    id:'archie',name:'Captain Archie McTavish',sex:'m',age:58,craft:'tug skipper',
    looks:'soot-smudged brass-buttoned reefer jacket, peaked salt-stained skipper cap, battered brass speaking-trumpet slung round his neck',temper:'gruff',
    day:[[0,[0.0,22.05,HOUSE_TUG_Y],'steers La Petite Puissance from the brass wheel'],[12,[0.0,21.85,HOUSE_TUG_Y],'steers La Petite Puissance into the wind']],
    lines:{
     hello:[
      'Ahoy there, mind the hot stack! Captain Archie McTavish of La Petite Puissance, twelve honest steam horsepower and the heaviest front porch on Lake Nipissing.',
      'Never let a widow talk you into towing her parlour on a Thursday. She has four yards of wet flannel strung on the port quarter pulling me two points to leeward every time a gust hits.',
      'If you rowed all the way up from the house just to see the boiler, look your fill. Best little upright kettle between Callander and the French.'
     ],
     again:[
      'Ten metres of good three-strand hemp between my stern bitt and her picket fence, and not a frayed yarn in her yet.',
      'Tell Madame Gagnon if she hangs one more wool blanket off that dormer I am charging her sailmaker’s wages on top of the tow!'
     ],
     evening:['Red to port, green to starboard, and two warm parlour windows glowing twenty yards astern. Confuses the life out of the night mail-boats.'],
     rain:['Rain keeps the firebox cool on deck and washes the coal dust off my cap. Just keep the stoke-hole hatch buttoned.'],
     winter:['Come freeze-up I haul La Petite Puissance onto greased skids and spend January polishing the brass whistle.'],
     known:['Ha! Heard that porch bell clear over the pistons! Gave you two long blasts on the whistle, finest music on the open lake!'],
     trouble:[
      'Away off my tug with that weapon before I vent sixty pounds of wet steam right up your trouser leg!',
      'Keep iron clear of my helm and boiler-gauge, or you will swim back to the front lawn!'
     ],
     about:[
      'Steamer captains off the Ash Point run blow their whistles every time we pass. Half of them salute, the other half ask if the upstairs room is for let by the week.',
      'I am holding steady loops out here in deep water till the evening calm lets us ease her nose into Cache Bay without taking off the porch eaves.'
     ]
    }
   },
   {
    id:'clement',name:'Clement Gagnon',sex:'m',age:23,craft:'porch angler',
    looks:'rolled wool sleeves, straw farm hat tilted back against the sun, bamboo cane fishing-pole propped across the white picket fence',temper:'buoyant',
    day:[[0,[-2.25,-8.45,HOUSE_DECK_Y],'trolls for pickerel over the stern picket fence'],[12,[-2.35,-8.45,HOUSE_DECK_Y],'trolls for pickerel over the stern picket fence']],
    lines:{
     hello:[
      'Salut! Grab a line if you want, the pickerel love following a moving picket fence! Clement Gagnon, Aunt Elodie’s nephew and chief backyard fisherman.',
      'Best trolling boat on Lake Nipissing, parbleu! Three knots steady, hot pea soup ten steps through the back door, and if the sun gets bright I just move my stool into the shade of the kitchen gable.',
      'Caught a four-pound walleye right off the back steps twenty minutes ago. Aunt Elodie had him in the butter pan before my hook was dry.'
     ],
     again:[
      'Watch out for Uncle’s red union suit on the clothesline, when the south breeze kicks up it slaps like a mainsail.',
      'Think any of the fancy gentlemen on the Ash Point steamers ever landed a walleye from their own backyard gate?'
     ],
     evening:['Dusk bite is the finest hour on the whole crossing. The lanterns light up the wake and the big fish come right up to inspect the porch steps.'],
     rain:['A little rain just brings the fish up shallow. Besides, the eaves overhang the back stoop by three whole feet.'],
     winter:['If we are still out here by Christmas I am cutting an ice-fishing hole right through the cellar trapdoor.'],
     known:['Oh, magnifique! When you sheeted that patchwork quilt tight, my trolling spoon skipped across two waves and hooked a beauty!'],
     trouble:[
      'Whoa, easy there! You are going to scare every pickerel between here and Red Kilns, and tear my aunt’s good petticoats on the line!',
      'Put that away, friend! This is a peaceful front yard, even if it is doing three knots.'
     ],
     about:[
      'Every time we pass a schooner I tip my straw hat and ask if they have seen our barn. The look on the helmsman’s face is worth the whole trip.',
      'Barnaby the postman tried to borrow my spare pole an hour ago, then remembered he is technically on Dominion postal duty and put it back with a sigh.'
     ]
    }
   },
   {
    id:'barnaby',name:'Barnaby Fisk',sex:'m',age:46,craft:'stranded postman',
    looks:'buttoned navy Dominion Post tunic with brass buttons, leather satchel strapped tight across his chest, damp trouser cuffs and bewildered expression',temper:'crisp',
    day:[[0,[-2.05,7.65,HOUSE_DECK_Y],'consults his route book beside the picket mailbox'],[12,[2.15,7.85,HOUSE_DECK_Y],'waves hopefully at passing steamers from the bow']],
    lines:{
     hello:[
      'Good morning! You do not happen to have a spare seat in your skiff bound for dry land, do you? Barnaby Fisk, Rural Route Four, Dominion Post Office.',
      'I stepped across the gangplank at eight sharp to deliver one registered tax envelope to Number Fourteen Concession Road. While I was obtaining Madame Gagnon’s signature, Mister Belanger cast off the shore lines. I have been at sea for three hours.',
      'Worse still, the Postmaster will never believe a word of my route log unless I get two witnesses to sign that the house was making three knots north-by-east.'
     ],
     again:[
      'The envelope clearly reads Number Fourteen Concession Road. Until this picket fence touches dirt again, postal regulations give me no clear category for marking it delivered.',
      'Madame Gagnon’s pea soup is undeniably first rate, though it plays havoc with my afternoon sorting schedule.'
     ],
     evening:['If we do not make Cache Bay by sundown I shall have to claim maritime hazard allowance on my quarterly voucher.'],
     rain:['Regulation oilskin cape keeps the registered letters dry, though it was never designed for bow spray off a timber scow.'],
     winter:['Give me a four-foot snowdrift on Highway Seventeen any day. Snowdrifts at least stay in the township where you left them.'],
     known:['Splendid bit of seamanship with that quilt! I have noted your names in my route ledger as sworn witnesses to a sailing domicile.'],
     trouble:[
      'Kindly refrain from brandishing weapons near His Majesty’s mail! I am having a sufficiently irregular morning without highway robbery in mid-lake.',
      'Step back from the leather satchel at once, or I shall report you to the Postmaster General the instant we touch a wharf!'
     ],
     about:[
      'I waved my leather mailbag at the Ash Point steamer twenty minutes ago. The captain merely tipped his cap and shouted that his parcel post was already sorted.',
      'At least the red flag on the picket-fence mailbox still works. Somebody ought to tell Ottawa that Rural Route Four is now partially navigable.'
     ]
    }
   }
  ]
 }
]
