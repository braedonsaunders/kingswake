// The West Arm, where the story starts.
import {FERRY_ID,FERRY_ORIGIN_X,FERRY_ORIGIN_Z} from '../westArmFerry.js'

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
  {id:'repair-ropewalk',type:'ropewalk',x:-6.5,z:-17.2,a:.4},
  {id:'landing-canoe',type:'canoe',x:2.2,z:-12.8,a:1.35},
  {id:'landing-hemp',type:'hemp',x:-8.8,z:4.6,a:0},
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
     'She rides that three-quarter-inch steel wire truer than any galley ever held a channel.'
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
   day:[[6,'boathouse','saws spare oak planks'],[9,[9.4,-2.4],'hammers tight the West Winch bolts'],[14,'repair-ropewalk','saws fresh drop-ramp timbers'],[18,'ferry-cabin','stirs his tallow kettle']],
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

// The village the player comes from, the morning after. Annis keeps one fire
// going. Everybody else was taken east through the cut.
const shantyBay={
 id:'shanty-bay',size:'village',kind:'Burned village',on:'shore',
 name:'Shanty Bay',x:-36051,z:4742,yaw:.392,r:62,view:640,ruin:true,fixed:true,
 household:{size:'curio',why:'Only Annis and Pip are left.'},
 sight:[[-6,34,19],[-15,32,17],[3,31,12],[-30,8,11],[20,19,12]],
 bare:[[-8,28,10]],
 open:[{x:-6,z:28,r:22},{x:6,z:4,r:26},{x:24,z:16,r:20}],
 text:'Eleven houses, one well and a landing stage. Two nights ago somebody lived in all of them.',
 buildings:[
  {id:'home',type:'house',x:-4,z:-10,a:0,name:'Your house',seed:11,open:true,ruin:.25},
  {id:'annis',type:'cabin',x:22,z:-9,a:-.3,name:'Annis Holt’s cabin',seed:12,open:true,ruin:.15},
  {id:'longhouse',type:'inn',x:-14,z:7,y:-1.87,a:.23,w:13,d:9,h:4.5,ridge:4,name:'The moot hall',seed:13,ruin:.57},
  {id:'marlow',type:'house',x:12,z:-24,a:.1,name:'The Marlows’ house',seed:14,ruin:.7},
  {id:'smithy',type:'smithy',x:27,z:10,a:-.5,name:'The forge',seed:15,ruin:.95},
  {id:'netshed',type:'netshed',x:18,z:24,a:.1,name:'The net shed',seed:16,open:true,ruin:.2},
  {id:'boathouse',type:'boathouse',x:-29,z:29,a:0,name:'The boathouse',seed:17,ruin:.9},
  {id:'smokehouse',type:'netshed',x:36,z:6,a:-.8,name:'The smokehouse',seed:18,open:true,ruin:.1},
  {id:'barn',type:'barn',x:-40,z:-7,a:.9,name:'The winter barn',seed:19,ruin:1},
  {id:'rush',type:'cabin',x:4,z:12,door:1.68,a:-.44,seed:20,ruin:.13},
  {id:'gull',type:'house',x:-26,z:16,a:.53,seed:21,ruin:.22},
  {id:'alder',type:'cabin',x:15,z:9,a:-.8,seed:22,ruin:.48},
  {id:'potter',type:'cabin',x:-28,z:3,a:.75,seed:23,ruin:.16},
  {id:'twins',type:'house',x:-17,z:-11,a:.22,seed:24,ruin:.36},
  {id:'north',type:'cabin',x:-9,z:-24,a:.45,seed:25,ruin:.74},
  {id:'birch',type:'cabin',x:7,z:-11,a:-.18,seed:26,ruin:.11},
  {id:'pine',type:'house',x:-34,z:10,a:.52,seed:27,ruin:.65}
 ],
 props:[
  {id:'landing',type:'jetty',x:3,z:31,to:[5,52]},
  {id:'fire',type:'fire',x:12,z:-3,a:0},
  {id:'well',type:'well',x:-6,z:1,a:0},
  {id:'torn-net',type:'nets',x:-13,z:22,a:.78},
  {id:'float',type:'fishrack',x:2,z:20,a:-.84},
  {id:'shore-net',type:'nets',x:-10.1,z:24.6,a:.64},
  {id:'shore-rack',type:'fishrack',x:-.6,z:22.5,a:-.75},
  {id:'nets',type:'nets',x:27,z:28,a:.2},
  {id:'rack',type:'fishrack',x:33,z:20,a:.4},
  {id:'cart',type:'cart',x:-15,z:-3,a:2.1},
  {id:'woodpile',type:'woodpile',x:28,z:-12,a:-.3},
  {id:'garden',type:'garden',x:-2,z:-22,a:0},
  {id:'bench',type:'bench',x:15,z:-5,a:-2.2},
  {id:'stones',type:'stones',x:-42,z:14,a:0}
 ],
 paths:[[-4,30,-3,-5,1.5],[0,-4,22,-5,1.2],[0,-4,-25,-7,1.3],[18,20,2,26,1],[22,-5,36,3,1],[-25,-7,-42,-4,1.1],[-5,19,-21,22,1],[-3,1,12,-3,1.1]],
 beasts:[{kind:'dog',x:14,z:-2,n:1},{kind:'hen',x:30,z:-4,n:3}],
 people:[
  {id:'annis',name:'Annis Holt',sex:'f',age:73,craft:'midwife and net-mender',
   looks:'white hair pinned up hard, soot to the elbows, a man’s coat over her nightgown',temper:'dry',
   day:[[6,'fire','keeps the fire'],[21,'annis','sits awake']],home:'annis',
   lines:{
    hello:['You’ve ash in your hair. Leave it. It’s everywhere.','I brought half of them into the world. I know how many there should be.','Mind the well rope. It’s the only one they left us.'],
    again:['Still here. Where would I go?','I talk to the hens. They were never good listeners.'],
    evening:['They came at this hour. I don’t light the lamp before I’ve listened.'],
    rain:['Good. It’ll put out the barn.'],
    winter:['I’ve wintered here on less. Not alone, though.'],
    known:['You eat first. Then you tell me.'],
    trouble:['Put that away. I’ve seen enough of them this week.'],
    about:['Shanty Bay had a wall of rock at its back door since my grandmother’s day. Nobody came in and nobody much went out. We thought that was the lake being unkind to us.']
   }},
  {id:'pip',name:'Pip Marlow',sex:'m',age:10,craft:'the smith’s boy',
   looks:'soot in both ears, a wool mitten on one hand only',temper:'watchful',
   day:[[6,'smokehouse','keeps out of sight'],[12,'landing','looks at the water'],[18,'smokehouse','keeps out of sight']],home:'smokehouse',
   lines:{
    hello:['I can see the whole bay from in here. I didn’t come out. I want you to know I thought about it.','Wren says I can hold my breath longer than anybody.'],
    again:['I counted the boats. I can show you with stones.'],
    evening:['You’re staying tonight? You don’t have to talk.'],
    rain:['It drips on the trout. It drips on me as well.'],
    winter:['If it freezes we could walk. They’d have to stop for the ice. Wouldn’t they?'],
    known:['Did you find any? The red wool?'],
    trouble:['Not here! Annis is asleep!'],
    about:['There’s eleven houses. Ours is the one with the anvil. It was.']
   }}
 ],
 finds:[
  {id:'axe',x:18,z:22,y:.9,label:'Look under the nets',text:'They took the good rope and left the tools. Under the herring net: a hand axe, two days’ smoked trout and a roll of linen.',give:{food:4,dressing:2}},
  {id:'doll',x:12,z:-22,y:.6,label:'Lift the floorboard at the Marlows’',text:'Three pennies, a fish hook and a wooden duck. Wren’s hoard. You put the duck back.',give:{gold:3}}
 ],
 jobs:[
  {id:'shanty.morning',main:1,giver:'annis',title:'The Morning After',kind:'mystery',
   offer:'“You picked a good night to go fishing.” Annis does not get up. “They came through the rock. Not over it. Through it. There was a light, and then a noise like the lake breaking its back, and where the wall had been since my grandmother’s day there was water. Their boats were in the bay before the dust was down. They took twenty-three of us. Me they left. Not worth the rope, I heard one say.”',
   ask:'I will look around.',
   steps:[
    {do:'find',at:'shanty-bay',x:-4,z:-5.4,r:4,label:'Look at the door of your house',
     text:'The door has been lifted off its pins and leaned against the wall, almost carefully. Somebody has drawn a ring on the post in chalk, with a dot inside it. You look up the lane. Every house has a door. Only yours has a ring.',
     log:'Somebody marked my door with a chalk ring. No other house has one.'},
    {do:'ask',who:'shanty-bay.pip',
     text:'“I was in with the fish. I saw through the slats.” He talks to the floor. “They had a bit of grey stone on a string. They pricked everybody’s thumb and held it to the stone. Mostly it didn’t do anything. Then it was Wren’s turn and it lit up. They put her in the first boat on her own, with a blanket, like she was made of glass.” He pulls at his one mitten. “There was one in a grey hood. None of the others would look at him. They asked where you were. They asked by name.”',
     log:'Pip saw it. They tested everybody’s blood on a grey stone. It lit up for his sister Wren. They were looking for me too.'},
    {do:'mend',at:'shanty-bay',x:12,z:-3,r:5,good:{wood:4},label:'Build up the fire for Annis and Pip',
     text:'You stack it square, the way your father did. Annis watches you do it. “That’ll see us through to Thursday,” she says. “Your canoe’s still there. They thought it was driftwood.”',
     log:'Annis and Pip have firewood for a few days. My canoe is at the landing.'}
   ],
   reward:{food:6,dressing:1},after:'“Twenty-three,” says Annis. “I’ll know if you bring me twenty-two.”',next:'shanty.cut'},
  {id:'shanty.cut',main:1,giver:'annis',title:'Through the Rock',kind:'bandits',
   offer:'“They went out the way they came in. There’ll be something left lying about. There always is, with people in a hurry.”',
   ask:'I am going to the cut.',
   steps:[
    {do:'clear',at:'big-cut',x:-4,z:6,who:'Scavengers',n:3,grade:1,r:44,
     text:'',log:'Three scavengers were picking over the camp at the Big Cut. They are not any more.'},
    {do:'find',at:'big-cut',x:9,z:13,r:5,label:'Look at the broken rock',
     text:'Somebody drilled it first. The holes go in by the dozen, neat as a comb and slanting to the left. But no powder did the rest. Along the whole face the granite has run, like candle wax, and set again as black glass. It is still warm.',
     log:'The Big Cut was drilled by somebody who knew how. Then something melted the rock. That was not powder.'},
    {do:'ask',who:'big-cut.dorn',
     text:'“Left-handed, aye. That’s my drilling.” The dwarf holds up the hand with the iron on it. “Forty of us they hired at Hammer Point. Good money for a harbour, they said. When we saw the houses on the other side I put down my tools, so they put me on this. I never fired a charge. None of us did. The one in the hood took a glove off and laid a hand on the stone.” He looks at the water for a while. “Three long boats, no lights, drum in the last one. They’d go past Still Water. There’s a pilot there who never sleeps.”',
     log:'Dorn Flint drilled the cut for wages. The one in the grey hood opened it with a bare hand. Three long boats without lights went east, past Still Water.'},
    {do:'find',at:'big-cut',x:-26,z:9,r:5,label:'Look at the thorn bush by the water',
     text:'A strand of red wool, tied in a bow. Not caught. Tied. Wren has one red mitten, and she has started to unpick it.',
     log:'Wren is leaving red wool behind for me to follow.'}
   ],
   reward:{gold:12,ore:4},after:'Dorn is rubbing his wrist when you go. “If you meet my brothers at Hammer Point,” he says, “tell them not to take the next job.”',next:'still.witness'},
  {id:'still.witness',main:1,giver:'west.court',title:'Three Boats Without a Light',kind:'mystery',
   offer:'“I saw them,” says Kit Gannet, before you have said a word. “I’ve been waiting for somebody to come and ask.”',
   ask:'Tell me what you saw.',
   steps:[
    {do:'ask',who:'west.court',
     text:'“Third hour of the night. Three boats, long and low, forty oars. No lamp. I hailed them as I hail everybody and a voice said, go back to sleep. So I did. I want you to understand that. I lay down in this chair, and I slept till noon, and I have not slept for eleven years.” Kit turns the logbook round for you. The line for that night is in a stranger’s hand. It says: nothing.',
     log:'Kit Gannet saw three boats with forty oars. A voice told Kit to sleep, and Kit slept.'},
    {do:'ask',who:'west.local',
     text:'“They cut straight through my brother’s nets.” Nell has kept the piece. In the mesh hangs a bow of red wool. “He says they turned north of the islands, for Sylhaven. You’ll not catch forty oars in a canoe. If you haven’t a sail of your own, talk to Osric. He’ll sell a boat to anybody. He’ll sell a boat to a horse.”',
     log:'They went north of the islands, towards Sylhaven. A canoe will not catch forty oars.'}
   ],
   reward:{food:4},after:'Kit tears the page out of the logbook and gives it to you. “So that there is one,” says Kit.',next:'still.boat'},
  {id:'still.boat',main:1,boat:1,giver:'west.market',title:'A Boat for a Button',kind:'wager',
   offer:'“Lot forty-one. One boat, and ten lengths of timber. Left on my beach by somebody who went out to look at a light. No bids. I have been standing here since breakfast.”',
   ask:'I will give you a button for it.',
   steps:[
    {do:'choose',who:'west.market',label:'Bid on Osric Grey’s boat',
     text:'“Lot forty-one,” says Osric Grey, to nobody. “One boat, and ten lengths of timber. Left on my beach by somebody who went to look at a light on the water. No bids so far.” Osric sees you. “What have you got?”',
     options:[
      {say:'A button. They took the rest.'},
      {say:'What is wrong with the boat?',then:[
       {do:'ask',who:'west.market',text:'“Nothing at all. That is what worries people.” Osric looks at your hands, and at the soot on them. “What have you got? A button? I am bid one button.”'}]}
     ]}
   ],
   reward:{wood:10,food:4},after:'“Going once.” Osric looks up and down the pier. “Going twice. Sold, to the one with the wet boots. She’s called Daybreak. If she pulls to the left, so do I. You will like her.”',next:'oak.stone'},
  {id:'still.smoke',giver:'west.market',title:'Smoke on an Empty Shore',kind:'build',
   offer:'“The last owner had a notion. Find a shore with good black earth and nobody on it. Light a fire, and see who comes. Half this lake is sitting in other people’s kitchens since the raids, waiting to see some smoke. The notion was sound. The owner bought a second hat instead.”',
   ask:'I will light it.',
   steps:[{do:'settle',text:'',log:'I have lit a fire of my own. Somebody will see the smoke.'}],
   reward:{gold:12,wood:10},after:'Somebody saw the smoke. Whoever had that boat before you never found out that they would.'}
 ]
}
// What is left of the raiders' camp, on the east side of the new cut.
const bigCut={
 id:'big-cut',size:'camp',kind:'Raiders’ camp',on:'shore',
 name:'The Big Cut',x:-35262,z:4866,yaw:3.14159,r:40,view:620,detail:410,
 open:[{x0:10,z0:25,x1:138,z1:8,r:17},{x0:138,z0:8,x1:238,z1:9,r:17}],
 household:{size:'post',why:'The raiders left Dorn behind.'},
 text:'Until three nights ago this was the end of the lake.',
 buildings:[
  {id:'tent',type:'bigtent',x:-8,z:-4,a:.2,name:'The raiders’ tent',seed:31,open:true},
  {id:'store',type:'leanto',x:12,z:-7,a:-.3,name:'Drill store',seed:32,open:true}
 ],
 props:[
  {id:'fire',type:'fire',x:1,z:2,a:0},
  {id:'crates',type:'crates',x:6,z:-4,a:.4},
  {id:'barrels',type:'barrels',x:-14,z:1,a:.1},
  {id:'post',type:'hitch',x:16,z:1,a:0},
  {id:'sledge',type:'sledge',x:-16,z:-6,a:1.2},
  {id:'stones',type:'stones',x:9,z:10.7,a:2.85,custom:'drill-face'}
 ],
 paths:[[0,0,0,16,1.6],[0,0,16,0,1.2]],
 beasts:[],
 people:[
  {id:'dorn',name:'Dorn Flint',sex:'m',age:58,people:'dwarf',craft:'driller, lately unemployed',
   looks:'grey in the beard, rock dust in everything else, an iron cuff on the left wrist',temper:'blunt',
   day:[[6,'post','works at his chain'],[21,'store','sleeps badly']],home:'store',
   lines:{
    hello:['Best bit of drilling I ever did. I wish it was somewhere else.','If you hear a drum on the water, get under something.'],
    again:['I’ll go home when I’ve worked out what to say.'],
    evening:['You can feel it in the rock after dark. It hasn’t finished cooling.'],
    rain:['Listen to it hiss.'],
    winter:['Ice won’t hold here. The stone’s too warm.'],
    known:['Any word of them?'],
    trouble:['I’ve a hammer and nothing to lose, friend.'],
    about:['Hammer Point, born and bred. Flint and Sons. I’m one of the sons.']
   }}
 ],
 finds:[
  {id:'chest',x:-10,z:-6,y:.5,label:'Open the pay chest',text:'Wages for forty drillers, in forty little bags. Nobody came back for them. You find two that were dropped.',give:{gold:14}}
 ],
 jobs:[]
}

export default [shantyBay,bigCut,westArmFerry]
