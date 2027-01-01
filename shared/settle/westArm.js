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
  {id:'repair-sawhorse',type:'sawhorse',x:-6.5,z:-17.2,a:.4},
  {id:'landing-canoe',type:'canoe',x:2.2,z:-12.8,a:1.35},
  {id:'landing-pump',type:'pump',x:-8.8,z:4.6,a:0},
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
     'She rides that three-quarter-inch steel wire truer than any steamer ever held a channel.'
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
   day:[[6,'boathouse','saws spare oak planks'],[9,[9.4,-2.4],'hammers tight the West Winch bolts'],[14,'repair-sawhorse','saws fresh drop-ramp timbers'],[18,'ferry-cabin','stirs his tallow kettle']],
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

export default [westArmFerry]
