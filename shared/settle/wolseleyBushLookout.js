// Wolseley Bush-Cruiser Lookout & Shelter ("Poste de Guet de Wolseley")
// French River SW backcountry ridge at (-42850, 14700), high dry granite plateau (22.0 m):
// 13.2 m braced-tamarack Ontario Forestry fire-lookout tower with glass-walled
// alidade cupola & turning brass heliograph mirror, enterable mossy saddle-notched
// log Cruiser's Shelter, elevated bear-proof stilt Provision Cache, canvas
// bush-surveyor's wall tent, cedar canoe rack, stone-ringed burning(blaze) camp-fire,
// and 3 lake-wide unique voiced residents.

export const LOOKOUT_ID='wolseley-bush-lookout'
export const LOOKOUT_X=-42850
export const LOOKOUT_Z=14700

const {sin,max,min}=Math

// Deterministic state for the 13.2 m lookout tower's brass heliograph mirror,
// roof wind-vane pennant, and outdoor spruce-tea campfire across client and server.
export function wolseleyLookoutState(time=0,flashBoost=0){
 const t=Number.isFinite(time)?time:0
 const f=max(0,min(1,flashBoost||0))
 const mirrorYaw=sin(t*(.48+f*1.4))*1.15
 const mirrorGlint=min(1,.38+(.5+.5*sin(t*(2.1+f*6.2)))*.42+f*.45)
 const vaneYaw=.35+sin(t*.72)*.48+sin(t*1.9)*.12
 const fireGlow=min(1,.62+sin(t*3.1)*.16)
 return {mirrorYaw,mirrorGlint,vaneYaw,fireGlow,flashBoost:f}
}

export const wolseleyBushLookout={
 id:LOOKOUT_ID,size:'cluster',kind:'Forestry fire-lookout tower & bush-cruiser shelter',on:'bush',
 name:'Wolseley Bush-Lookout',x:LOOKOUT_X,z:LOOKOUT_Z,yaw:0,r:42,view:480,
 text:'A lofty thirteen-metre braced-tamarack Ontario Forestry fire-lookout tower rising above the French River pines, crowned by a forest-green glass cupola and turning brass heliograph mirror. Below the tower stand a mossy saddle-notched log bush-cruisers’ shelter, an elevated tin-collared provision cache, a canvas surveyor’s wall tent, upturned portage canoes, and a stone-ringed birch campfire.',
 sight:[
  [0,0,16],[-10,6,12],[12,-9,12],[-9,-6,12],[4,-6,12],[10,2,11]
 ],
 buildings:[
  {id:'cruiser-shelter',type:'cabin',custom:'wolseley-cruiser-shelter',x:-10.5,z:6.2,a:1.25,name:'Abri des Forestiers',paint:0x665e54,seed:541,open:true},
  {id:'provision-cache',type:'store',custom:'wolseley-cache-shed',x:11.8,z:-8.8,a:-1.85,name:'Dépôt de Ravitaillement',paint:0x4b6352,seed:542},
  {id:'privy',type:'privy',x:-16.5,z:-14.5,a:.85,name:'Lookout Ridge Privy',paint:0x544e46,seed:543}
 ],
 props:[
  {id:'forestry-lookout-tower',type:'sawhorse',custom:'wolseley-lookout-tower',x:0,z:0,a:0,fixed:true},
  {id:'camp-woodpile',type:'woodpile',x:-3.2,z:11.4,a:.45},
  {id:'camp-bench',type:'bench',x:1.4,z:-8.4,a:.25},
  {id:'tower-lantern',type:'lantern',x:3.4,z:3.2,a:0},
  {id:'shelter-lantern',type:'lantern',x:-6.2,z:3.8,a:0}
 ],
 paths:[
  [-12.0,16.0,-4.5,6.5,2.4],
  [-4.5,6.5,0.0,0.0,2.4],
  [0.0,0.0,4.2,-6.2,2.2],
  [0.0,0.0,-8.5,-5.5,2.2],
  [0.0,0.0,11.2,-7.8,2.2],
  [4.2,-6.2,10.0,2.0,2.0]
 ],
 beasts:[
  {kind:'dog',x:-5.4,z:5.8,n:1}
 ],
 doings:[
  {id:'flash-heliograph',do:'work',x:2.2,z:2.2,reach:3.8,sound:'bell',shared:true,flag:'wolseley-flashed-heliograph',
   label:'Pull the brass signal lanyard to flash the lookout heliograph mirror',
   lines:[
    'You tug the braided signal cord bolted to the tamarack tower leg. High atop the glass cupola the bronze heliograph shutter clicks open, throwing three crisp flashes of sunlight east toward Daoust Ridge.',
    'Elzéar calls down from the lookout rail that the ridge station answered back clean: zero bush smoke across forty miles of French River pine. Signals flashed {all}.'
   ],
   evening:'High in the dark spruce canopy, the signal shutter blinks the warm amber cupola lamp three times across the western horizon.',
   rain:'Rain drums along the pyramid shake roof while the brass wind-vane swings steady into the southwest squall.'},
  {id:'brew-bush-tea',do:'work',x:4.2,z:-6.2,reach:3.4,sound:'splash',shared:true,flag:'wolseley-brewed-tea',
   label:'Feed dry birch into the campfire and steep spruce-tip tea in the billy',
   lines:[
    'You tuck two split white-birch sticks into the granite fire-ring and drop a fresh handful of green spruce tips into the blackened iron billy-pot. Sweet woodsmoke and sharp resin steam curl over the clearing.',
    'Solange raises her tin mug beside the survey tent: a pot of Wolseley spruce tea cures sore shoulders faster than any town tonic. Pots brewed {all}.'
   ],
   evening:'Warm birch flames turn the granite boulders amber and paint dancing firelight across the upturned portage canoes.'},
  {id:'check-alidade-chart',do:'read',x:-8.6,z:-5.2,reach:3.6,
   label:'Read Solange’s canvas township survey chart inside the wall tent',
   read:()=>[
    'Ontario Forestry Branch · Wolseley Township Bush-Cruiser Survey',
    'Bearing 074 deg to Daoust Ridge Tower (7.1 km) · Bearing 018 deg to West Arm Boom. Red-pine stands healthy on south ridges; keep portage canoes racked dry and flour hoisted into the tin-collared cache.'
   ],
   lines:['Fine ink contours drawn on oiled linen: compass bearings to Daoust Ridge and West Arm, pencil tallies of old-growth white and red pine across the French River watersheds.']},
  {id:'take-cruiser-compass',do:'take',x:-7.2,z:5.2,reach:3.4,keep:'wolseley-cruiser-compass',flag:'wolseley-took-compass',
   label:'Pocket a spare brass bush-cruiser sighting compass off the shelter porch',
   lines:[
    'You lift a heavy hinged-lid brass forestry sighting compass stamped WOLSELEY RANGER off the cedar shelf outside Abri des Forestiers. Its blued needle settles dead-steady north.',
    'Solange nods with a grin: keep the brass lid closed on rough portages and it will bring you home through the thickest spruce swamp on Nipissing.'
   ],
   again:['Only Solange’s linen survey tape and brass plumb-bob remain neatly hung on the cedar veranda pegs.']}
 ],
 finds:[
  {id:'shelter-tin',x:-7.8,z:7.4,y:.9,label:'Check the waxed map-case on the Cruiser’s Shelter bench',text:'Three silver coins, a bottle of lamp oil, and a coil of brass wire.',give:{gold:3,oil:1}},
  {id:'tent-pack',x:-10.2,z:-7.4,y:.7,label:'Inspect the canvas portage pack inside the surveyor’s tent',text:'Two warm bannocks and a cold bottle of spruce beer packed in cedar moss.',give:{bannock:2,sprucebeer:1}},
  {id:'cache-box',x:10.2,z:-7.4,y:.8,label:'Open the oiled iron tool-box beside the elevated cache ladder',text:'A forged iron bar and a jar of dark canvas-waterproofing grease.',give:{bar:1,grease:1}}
 ],
 people:[
  {id:'elzear',name:'Elzéar Pellerin',sex:'m',age:53,craft:'Ontario Forestry fire-ranger',
   looks:'forest-green wool ranger tunic, brass binocular case across his chest, caulked leather bush boots, calm far-sighted gaze',temper:'calm',
   day:[[6,[2.8,2.6],'checks the morning lookout tower guy-wires'],[10,[-3.4,2.8],'tallies horizon fire bearings in his notebook'],[14,[3.6,-1.6],'checks the brass heliograph signal lanyard'],[19,'cruiser-shelter','inks the evening Ontario Forestry watch log']],
   lines:{
    hello:[
     'Welcome up to Wolseley Ridge! Thirteen metres of seasoned tamarack puts our glass cupola clear over the pine crowns from the French River all the way east to Daoust Bay.',
     'Give that brass lanyard beside the southeast leg a sharp pull if you want to blink the heliograph mirror at the ranger tower on Daoust Ridge.',
     'If you happen to pack a spare bar of iron and some lamp oil, my north lightning-rod turnbuckle worked loose in last week’s gale and could use a steady hand.'
    ],
    again:[
     'Clear blue horizon on all four quarters today. Not a wisp of bush smoke anywhere west of Noelville.',
     'Help yourself to hot spruce-tip tea over the granite fire-ring whenever you climb off the portage trail.'
    ],
    evening:['At sundown I light the big amber oil lamp inside the cupola glass so bush-cruisers and trappers miles down the French River can steer straight for Wolseley Ridge.'],
    rain:['A soaking Shield rain is a fire-ranger’s best holiday. Gives me time to oil the brass alidade and mend the tower stair treads.'],
    winter:['In November we shutter the cupola glass, bolt the provision cache high above the snowdrifts, and snowshoe back out to Noelville until spring breakup.'],
    known:['Solid ironwork on that lightning-rod turnbuckle! The next summer squall can hammer this ridge all night without rattling a single wire.'],
    trouble:['Keep calm and put that away near my survey camp! We keep dry powder and lamp oil stored below these pines.'],
    about:[
     'Solange Bouchard knows every unnamed creek, portage, and white-pine ridge between here and Lake Huron.',
     'Calixte Morissette built that stilt-mounted provision cache after a three-hundred-pound black bear ate our whole July bacon barrel.'
    ]
   }},
  {id:'solange',name:'Solange Bouchard',sex:'f',age:43,craft:'bush-cruiser & timber surveyor',
   looks:'rolled khaki canvas field shirt, brass pocket-compass on leather thong, muddy portage boots, warm knowing smile',temper:'warm',
   day:[[6,[-7.4,-5.4],'tallies white-pine cruiser plots at the survey tent'],[10,[5.4,-5.4],'stirs the spruce-tip tea billy over the fire'],[14,[-7.2,-4.6],'tallies French River township contours by the tent'],[19,[2.8,-5.2],'warms supper over the birch campfire at dusk']],
   lines:{
    hello:[
     'Pull up a cedar log by the fire-ring! Nobody walks all the way out to Wolseley Ridge without earning a mug of fresh spruce-tip tea.',
     'I spend six months a year cruising these back ridges with chain and compass, counting straight white pine and charting canoe portages for the Crown map.',
     'Step over to the canvas wall tent if you want to look at our oiled linen township sheet, or pocket one of my spare brass sighting compasses from the shelter veranda.'
    ],
    again:[
     'Notice how quiet the bush gets right before sunset? You can hear loons calling two miles away on the French River channels.',
     'Calixte keeps both cedar-and-canvas portage canoes patched watertight on the rack east of the campfire.'
    ],
    evening:['Birch coals and spruce tea under the lookout tower lantern beat any parlour stove in Sudbury.'],
    rain:['A tight waxed canvas wall tent stays dry as a biscuit in a downpour, and the rain drums the finest music on the ridge-pole.'],
    winter:['In winter I draft fair ink copies of all our summer bush-cruises by stove light and plan next spring’s portage caches.'],
    known:['Thank you for lending Elzéar a hand on the tower wire! Knowing our lightning rod is grounded tight lets everyone sleep easy in July storms.'],
    trouble:['Easy there beside my survey tent! One overturned ink bottle wipes out three weeks of bush-cruising notes.'],
    about:[
     'Elzéar Pellerin has spotted campfires twelve miles away through summer haze purely by the colour of the smoke.',
     'Calixte Morissette can carry a sixteen-foot canvas canoe over a mile of granite portage without setting it down once.'
    ]
   }},
  {id:'calixte',name:'Calixte Morissette',sex:'m',age:37,craft:'canoe portage packer & tower-hand',
   looks:'faded red wool tuque, rolled grey flannel sleeves, broadaxe in hand, faint scent of cedar resin and pine pitch',temper:'dry',
   day:[[6,[7.6,2.2],'hammers cedar ribs on the upturned portage canoe rack'],[10,[-1.4,12.2],'chops dry white birch for the ridge campfire'],[14,[9.2,-6.4],'hammers tin bear-collars tight on the cache stilts'],[19,[6.2,-4.6],'checks the campfire birch stack at dusk']],
   lines:{
    hello:[
     'Keep your packs clear of the tin collars on that stilt cache! Looks funny perched two metres in the air, right up until a hungry black bear tries climbing it at midnight.',
     'We haul all our flour, salt pork, and lamp oil up by canvas canoe from the French River channels and pack it straight up this granite ridge.',
     'Take a look at the two upturned cedar-and-canvas canoes east of the fire-ring. Light enough for one man to portage, tough enough for white water.'
    ],
    again:[
     'Nothing splits cleaner for a bush campfire than dry white birch. Burns bright, smells sweet, leaves crisp coals.',
     'Elzéar says our tamarack lookout tower sways half an inch in a west gale, just enough to keep the ranger awake.'
    ],
    evening:['I stack dry birch right beside the granite fire-ring before twilight so nobody has to swing an axe in the dark.'],
    rain:['Wet spruce moss makes the portage rock slick as tallow, so I check every canoe keel for fresh scrapes after a wet haul.'],
    winter:['Winter is when I steam-bend fresh cedar canoe ribs and varnish our paddles for April breakup.'],
    known:['Fine tight turnbuckle on the tower stay! Even the ravens perched on the cupola seem steadier today.'],
    trouble:['Back off from my upturned canoes! Patching ripped canvas fifty miles from town is nobody’s idea of fun.'],
    about:[
     'Elzéar Pellerin never forgets a single trail-blaze or water-spring.',
     'Solange Bouchard draws cleaner maps on a cedar stump than most surveyors manage in an office.'
    ]
   }}
 ],
 jobs:[
  {id:'wolseley-bush-lookout.tower-wire',giver:'elzear',title:'Turnbuckle for the Lookout Lightning-Rod',kind:'build',
   offer:'Last week’s gale snapped the forged iron turnbuckle anchoring our thirteen-metre lookout tower’s copper lightning-rod wire to the north granite footing. Bring me a steel bar and oil the threads tight at the tower base, and I will pay honest gold plus warm bannock and spruce beer.',
   ask:'Help Elzéar re-anchor the Wolseley lookout tower lightning-rod',
   steps:[
    {do:'bring',good:'bar',n:1,to:'wolseley-bush-lookout.elzear',
     text:'Elzéar tests the forged steel bar in his gloved hand and smiles. “Clean stout iron. Meet me by the north tamarack leg with a drop of oil and we will turn the lightning wire taut.”',
     log:'Brought a steel bar to Elzéar Pellerin at Wolseley Bush-Lookout.'},
    {do:'mend',good:{oil:1},at:'wolseley-bush-lookout',x:-1.8,z:-2.4,label:'Oil and tension the north lookout tower lightning-rod turnbuckle',
     text:'You oil the forged steel threads and heave the turnbuckle snug against the granite footing until the braided copper wire hums tight all the way up to the cupola peak.',
     log:'Tensioned and anchored the Wolseley lookout tower lightning-rod wire.'}
   ],
   reward:{gold:28,bannock:2,sprucebeer:2},after:'A tight-grounded thirteen-metre lookout tower ready for every summer squall on the French River.'}
 ]
}
