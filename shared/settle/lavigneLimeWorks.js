// Lavigne Fieldstone Lime-Works ("Four à Chaux de Lavigne")
// Highway 64 West at (-26133, -6485): 7.8 m domed Shield-granite beehive lime kiln,
// timber charging trestle & limestone tramway, steaming cedar whitewash slaking troughs,
// enterable stone burner's shed, whitewashed lime-barrel cooperage, and 3 voiced residents.

export const LIME_ID='lavigne-lime-works'
export const LIME_X=-26133
export const LIME_Z=-6485

const {sin,max,min}=Math

// Deterministic kiln draft/ember pulse so firebox glow and smoke plume breathe
// smoothly across client and server, with optional interactive flare boost (0..1).
export function lavigneKilnState(time=0,flare=0){
 const t=Number.isFinite(time)?time:0
 const f=max(0,min(1,flare||0))
 const breath=.5+.5*sin(t*.85+sin(t*.31)*.7)
 const flicker=.5+.5*sin(t*4.7+sin(t*2.1)*1.4)
 const heat=min(1,.58+.22*breath+.10*flicker+.35*f)
 const smokeRate=.65+.25*breath+.55*f
 return {heat,smokeRate,flicker,flare:f}
}

export const lavigneLimeWorks={
 id:LIME_ID,size:'cluster',kind:'Fieldstone lime-works & kiln',on:'road',
 name:'Lavigne Lime-Works',x:LIME_X,z:LIME_Z,yaw:0,r:44,view:420,
 text:'A domed Shield-granite beehive lime kiln beside Highway 64, trailing pale cedar woodsmoke over an orange-glowing arched draft door. A timber limestone tramway climbs its back flank, twin cedar slaking troughs steam with fresh whitewash in the yard, and stone-and-spruce cooperage sheds keep dry lime barrels sealed against summer rain.',
 sight:[
  [0,-14,16],[0,2,14],[-12,-3,10],[14,-4,12],[-15,9,10],[12,11,10]
 ],
 buildings:[
  {id:'burners-shed',type:'house',custom:'lime-burners-shed',x:-15.0,z:9.5,a:2.15,name:'Cabane du Chaufournier',paint:0x7e7971,seed:201,open:true},
  {id:'lime-cooperage',type:'store',custom:'lime-cooperage-barn',x:15.5,z:-4.2,a:-1.57,name:'Tonnellerie & Magasin à Chaux',paint:0x6d6153,seed:202,open:true},
  {id:'wood-shelter',type:'cabin',x:-18.2,z:1.2,a:1.42,name:'Cedar Cordwood Shed',paint:0x6e5a46,seed:203},
  {id:'privy',type:'privy',x:-21.5,z:14.5,a:.5,name:'Lime-Works Privy',paint:0x5b5248,seed:204}
 ],
 props:[
  {id:'beehive-kiln',type:'fire',custom:'lavigne-beehive-kiln',x:0,z:1.5,a:0,fixed:true},
  {id:'yard-bench',type:'bench',x:-6.8,z:-10.2,a:.18},
  {id:'kiln-woodpile',type:'woodpile',x:-7.8,z:2.4,a:1.45},
  {id:'cooper-cart',type:'cart',x:9.2,z:-9.8,a:-.38},
  {id:'cistern-pump',type:'pump',x:-14.2,z:-2.6,a:.3},
  {id:'road-lantern',type:'lantern',x:-9.5,z:-11.2,a:0},
  {id:'yard-lantern',type:'lantern',x:8.2,z:-2.8,a:0}
 ],
 paths:[
  [-2.0,-18.0,-2.0,-6.0,3.2],
  [-2.0,-6.0,-11.5,-3.2,2.2],
  [-2.0,-6.0,11.0,-4.2,2.4],
  [-11.5,-3.2,-13.5,6.5,2.0],
  [5.5,-4.2,10.5,8.5,2.0]
 ],
 beasts:[
  {kind:'dog',x:-5.6,z:-7.8,n:1},
  {kind:'horse',x:12.6,z:-12.8,n:1,a:-1.1},
  {kind:'hen',x:-18.4,z:4.5,n:3}
 ],
 doings:[
  {id:'bank-kiln',do:'work',x:0,z:-3.6,reach:3.4,sound:'clang',shared:true,flag:'lavigne-kiln-banked',
   label:'Bank the kiln draft-door and feed cedar billets',
   lines:[
    'You swing the heavy cast-iron draft door ajar, slide three split cedar billets onto the glowing bed, and latch the damper to a finger-wide crack.',
    'A bright lemon-orange wash leaps across the ash yard as the stone throat overhead sends a thicker white cedar plume climbing above Highway 64. Kiln bankings {all}.'
   ],
   evening:'Orange furnace light floods thirty paces across the dark cinder yard while sparks dance briefly inside the iron throat ring.',
   rain:'Raindrops hiss straight off the warm granite dome as the draft pulls dry cedar flame deeper into the limestone charge.'},
  {id:'slake-lime',do:'work',x:-11.5,z:-2.8,reach:3.4,sound:'splash',shared:true,flag:'lavigne-trough-slaked',
   label:'Slake quicklime in the cedar whitewash trough',
   lines:[
    'You crack the cedar cistern peg and sweep the long oak rake through freshly drawn quicklime. The lumps hiss, crack open like snowballs, and send a thick cloud of sweet chalk steam drifting across the staging.',
    'In half a minute the trough thickens to glossy cream whitewash ready for barn gables and lighthouse stone. Slakings {all}.'
   ],
   evening:'White steam catches the amber post-lantern and hangs like warm fog over the cedar planks.'},
  {id:'take-sleigh-stone',do:'take',x:2.6,z:-3.2,reach:3.0,keep:'lavigne-sleigh-stone',flag:'lavigne-took-stone',
   label:'Pocket a warm granite sleigh-stone off the hearth ledge',
   lines:[
    'You lift a smooth oval granite stone from Gervais’s hearth ledge and fold it into a scrap of grey flannel. Even through cloth it holds the dry, steady warmth of a four-day cedar burn.',
    'Gervais calls over his shoulder that every teamster on Highway 64 keeps one under his boots once October frost hits the West Arm.'
   ],
   again:['The remaining granite stones sit baking gently beside the ash pit, already spoken for by tonight’s mail cutter.']},
  {id:'read-kiln-sign',do:'read',x:-10.8,z:-11.6,reach:3.2,
   label:'Read the Lavigne Lime-Works tariff board',
   read:()=>[
    'Four à Chaux de Lavigne · Lavigne Lime-Works',
    'Quicklime in sealed spruce barrels 65 cents, slaked whitewash putty 20 cents a pail, warm hearth sleigh-stones free to honest drivers. Keep wet tarps off open barrels!'
   ],
   lines:['Painted in crisp parish whitewash on charred cedar boards: quicklime sixty-five cents a barrel, whitewash putty twenty cents a pail.']}
 ],
 finds:[
  {id:'ash-tin',x:-13.2,z:6.2,y:.9,label:'Check the tin box inside the Burner’s Shed porch',text:'Three silver coins, a flint striker, and a dry grease rag for the kiln damper hinge.',give:{gold:3,grease:1}},
  {id:'hoop-crate',x:11.8,z:-7.4,y:.8,label:'Look inside Nazaire’s spare cooperage crate',text:'A bundle of ash barrel-pegs and a pair of forged iron hoop rivets.',give:{peg:3,bar:1}},
  {id:'quarry-pail',x:9.8,z:9.4,y:.7,label:'Lift the tin lid by the limestone screen',text:'Two oatcakes and a cool bottle of spruce beer left in the shade of the limestone pile.',give:{oatcakes:2,sprucebeer:1}}
 ],
 people:[
  {id:'gervais',name:'Gervais Richer',sex:'m',age:58,craft:'master kiln-burner',
   looks:'chalk-dusted grey wool vest, leather firebox gauntlets, heavy iron stoking rod, soot-smudged forehead and steady eyes',temper:'dry',
   day:[[6,[0,-5.4],'checks the morning draft embers'],[10,'yard-bench','trades lime tallies with highway carters'],[14,[1.4,-4.8],'banks the beehive kiln for the afternoon draw'],[19,'burners-shed','keeps the night-burn watch']],
   lines:{
    hello:[
     'Keep your coat tails clear of the draft door, friend! She is on day three of a ninety-hour cedar burn and the limestone heart is just turning cherry bright.',
     'Every stone in that beehive came off Lavigne ridges and every barrel of quicklime we draw whitewashes half the barns from Verner down to Noelville.',
     'If your hands are cold, take one of those oval granite stones off the hearth ledge on the right. Holds heat three hours in a cutter.'
    ],
    again:[
     'Hear that low purr inside the dome? That means the limestone is letting go of its stone-gas clean and even.',
     'Give the draft door a bank if you want to see the cedar plume stand straight up over Highway sixty-four.'
    ],
    evening:['Night is when a lime-burner earns his salt. Only after dark can you read true lemon-white flame through the iron peep-slot.'],
    rain:['A little rain on the dome makes no trouble, just keep the lid tight on Nazaire’s barrels or the lime will cook itself right through the spruce staves.'],
    winter:['In January every teamster between Sturgeon and the West Arm pulls in just to trade a cold sleigh-stone for a hot one off my ledge.'],
    known:['Good eye on a damper! You listen to a fire instead of fighting it, which puts you ahead of half my apprentices.'],
    trouble:['Put that iron away before somebody knocks a hot cinder into the quicklime barrels!'],
    about:[
     'Célina Fortier runs the slaking troughs on the west side. Never ask her for runny whitewash unless you want a lecture on plaster chemistry.',
     'Nazaire Nadeau hoops forty tight spruce barrels a week in that east barn and still climbs the tramway to break limestone before breakfast.'
    ]
   }},
  {id:'celina',name:'Célina Fortier',sex:'f',age:43,craft:'whitewash & slaking hand',
   looks:'whitewash-flecked canvas apron, tied linen headscarf, rolled sleeves, long oak slaking rake in calloused hands',temper:'brisk',
   day:[[6,'cistern-pump','fills the cedar slaking cistern'],[9,[-10.4,-3.8],'stirs fresh quicklime putty'],[14,[-9.2,-6.8],'pours whitewash pails for highway wagons'],[19,'burners-shed','washes lime dust off her boots']],
   lines:{
    hello:[
     'Stand upwind of the cedar box if I am pulling the cistern peg! Fresh quicklime boils cold well-water faster than a stove kettle.',
     'We supply the whitewash for St-Charles’s dairy trim, the West Arm toll windows, and every milepost on Highway sixty-four that stays visible in November fog.',
     'Pick up the oak rake and stir a batch yourself if you want to feel stone turn into warm cream under your knuckles.'
    ],
    again:[
     'Clean snow-white putty today, not a gritty cinder in the whole trough.',
     'Did Gervais already press a warm hearth stone into your pocket? He cannot bear to see a traveller leave with cold fingers.'
    ],
    evening:['Steam rising off the slaking box in the lantern glow looks like witch-brew from the highway, so half the wagons slow down just to peek over the fence.'],
    rain:['Rain is my enemy when the lump-lime is still dry, and my friend once it is safely drowned in the putty trough.'],
    winter:['We bank the slaking troughs under cedar boughs till April and sell nothing but dry barrelled quicklime through the frost.'],
    known:['You stir a smooth lime putty without splashing your own boots. Come back anytime you need whitewash for a boathouse!'],
    trouble:['Mind where you swing that near my slaking box! Hot lime putty bites worse than lake ice.'],
    about:[
     'Gervais Richer can tell the hour of the night just by the colour of the glow through his iron damper.',
     'If you need tight cooperage, Nazaire’s barn is across the gravel. He rejects any spruce stave with even a pinhole knot.'
    ]
   }},
  {id:'nazaire',name:'Nazaire Nadeau',sex:'m',age:51,craft:'lime-barrel cooper & carter',
   looks:'striped ticking shirt, heavy leather cooper’s apron, iron hoop-driver tucked at his belt, shoulders white with lime dust',temper:'warm',
   day:[[6,'lime-cooperage','heats spruce barrel staves'],[10,'cooper-cart','loads whitewashed lime barrels'],[14,[11.6,7.2],'screens fresh grey limestone at the quarry pile'],[19,'lime-cooperage','tallies the day’s barrels by lantern']],
   home:'lime-cooperage',
   trade:{sells:{stone:3,wood:3,peg:2,grease:2,oil:3,bar:4},buys:{wood:4,ore:5,charcoal:4}},
   lines:{
    hello:[
     'Welcome to the Four à Chaux! Mind the white cart-tracks coming off Highway sixty-four, they will paint your boot-heels chalk grey in ten paces.',
     'People think any old fish barrel can hold quicklime. Try it in a July thunder-shower and your wagon bed will catch fire before Lavigne church!',
     'Every barrel out of my barn gets double ash hoops, tight tongue joints, and a clean coat of Célina’s whitewash outside.'
    ],
    again:[
     'Sixteen barrels sealed before noon and a fresh ore-cart of blue-grey limestone already winched up the trestle.',
     'Give the barrel yard a look anytime, I always have an extra stave-iron job for sturdy hands.'
    ],
    evening:['I lock the dry lime store at dusk and listen to Gervais’s beehive roar under the stars. Warmest corner on Highway sixty-four.'],
    rain:['All doors shut tight when clouds roll off West Bay! Not one drop of rainwater gets inside my lime cooperage.'],
    winter:['Winter is prime quarry weather: frost cracks the grey limestone ledges cleaner than black powder.'],
    known:['Fine cooper’s hand you have! Those barrels rode all the way to Verner through pouring rain without a single warm stave.'],
    trouble:['Easy in the barrel barn! Spill open quicklime in the rain and nobody wins.'],
    about:[
     'That inclined timber trestle behind the kiln took three winters to frame out of tamarack so one man can tip limestone right into the stone throat.',
     'Gervais built the beehive dome with no keystone mortar at all on the upper collar, just tight Shield granite wedged in iron hoops.'
    ]
   }}
 ],
 jobs:[
  {id:'lavigne-lime-works.tight-staves',giver:'nazaire',title:'Rainproof Hoops for the Highway 64 Whitewash Load',kind:'build',
   offer:'Two parishes east of Lavigne ordered ten barrels of dry quicklime before Friday’s rain, and my last iron hoop-strap split on the anvil. Bring me a steel bar and help drive the fresh ash pegs on the cooperage loading rack, and I will pay fair gold plus hot oatcakes and spruce beer.',
   ask:'Help Nazaire hoop the rainproof lime barrels',
   steps:[
    {do:'bring',good:'bar',n:1,to:'lavigne-lime-works.nazaire',
     text:'Nazaire taps the iron bar with his hoop-driver and grins through a cloud of lime dust. “Sweet soft iron. Meet me by the barrel rack outside the barn.”',
     log:'Brought a steel hoop bar to Nazaire Nadeau at Lavigne Lime-Works.'},
    {do:'mend',good:{wood:2,peg:2},at:'lavigne-lime-works',x:10.6,z:-4.2,label:'Drive tight hoops and ash pegs onto the quicklime barrels',
     text:'You seat the forged iron hoop flush over the whitewashed spruce staves and drive the ash pegs home with sharp ringing blows. Nazaire slaps the lid dry and chalks LAVIGNE - SEC across the head.',
     log:'Hooped and sealed the rainproof quicklime barrels at Lavigne Lime-Works.'}
   ],
   reward:{gold:24,oatcakes:2,sprucebeer:2},after:'Dry quicklime barrels rolling out to every barn and wharf on Highway 64.'
  }
 ]
}
