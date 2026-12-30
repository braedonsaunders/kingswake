// Veuve River Scaling Yard & Culler's Shanty ("Chantier de Mesurage de la Veuve")
// Highway 64 North at (-16242, -15025), road centerline running north-south
// at local x = +16.7 m (west edge +14.2 m):
// tall pivoting timber boom-crane hoist swinging a squared waney-pine export baulk
// over a raised cant-hook rollway deck, burning(blaze) iron-branding brazier,
// enterable whitewashed board-and-batten Crown Culler's Shanty & Scale House,
// roadside wooden Teamsters' Weigh-Scale platform, and 3 unique voiced residents.

export const VEUVE_YARD_ID='veuve-scaling-yard'
export const VEUVE_YARD_X=-16242
export const VEUVE_YARD_Z=-15025

const {sin,max,min}=Math

// Deterministic state for the pivoting timber boom-crane hoist, suspended
// waney-pine baulk sway, and branding-brazier heat across client and server.
export function veuveHoistState(time=0,hoistBoost=0,brandBoost=0){
 const t=Number.isFinite(time)?time:0
 const h=max(0,min(1,hoistBoost||0))
 const b=max(0,min(1,brandBoost||0))
 const swingRate=.32+h*.55
 const jibYaw=-.35+sin(t*swingRate)*(.42+h*.32)
 const cableDrop=2.35+sin(t*(swingRate*1.4)+.6)*(.35+h*.45)
 const sway=sin(t*1.45)*.035*(1+h*.8)
 const brandHeat=min(1,.56+sin(t*2.4)*.14+b*.38)
 return {jibYaw,cableDrop,sway,brandHeat,hoistBoost:h,brandBoost:b}
}

export const veuveScalingYard={
 id:VEUVE_YARD_ID,size:'cluster',kind:'Crown timber-scaling yard & culler’s shanty',on:'road',
 name:'Veuve Scaling Yard',x:VEUVE_YARD_X,z:VEUVE_YARD_Z,yaw:0,r:44,view:420,
 text:'A bright whitewashed Crown timber-scaling yard along Highway 64 near the Veuve River flats. A tall timber boom-crane swings broadaxe-hewn waney-pine export baulks over a raised cant-hook rollway beside a glowing iron-branding brazier, a roadside teamsters’ weigh-scale platform, and the Culler’s Shanty where every straight stick is measured for Quebec.',
 sight:[
  [12,-2,15],[-1,-1,14],[-11,-4,12],[-9,10,12],[3,-5,12],[2,14,11]
 ],
 buildings:[
  {id:'cullers-shanty',type:'store',custom:'veuve-cullers-shanty',x:-11.5,z:-4.2,a:1.57,name:'Bureau du Trieur',paint:0xd8d2c2,seed:501,open:true},
  {id:'scale-house',type:'smithy',custom:'veuve-scale-house',x:-9.5,z:9.8,a:1.48,name:'Halle aux Poutres',paint:0xcfc8b8,seed:502,open:true},
  {id:'teamster-cabin',type:'cabin',x:2.5,z:14.5,a:3.05,name:'Teamsters’ Rest Cabin',paint:0x665a4e,seed:503},
  {id:'privy',type:'privy',x:-17.0,z:13.5,a:1.57,name:'Scaling-Yard Privy',paint:0x59534b,seed:504}
 ],
 props:[
  {id:'veuve-hoist-yard',type:'sawhorse',custom:'veuve-scaling-hoist',x:0,z:0,a:0,fixed:true},
  {id:'yard-cart',type:'cart',x:6.2,z:7.6,a:-.42},
  {id:'yard-woodpile',type:'woodpile',x:-12.8,z:2.8,a:.12},
  {id:'yard-bench',type:'bench',x:-6.8,z:-1.6,a:1.57},
  {id:'road-lantern',type:'lantern',x:10.6,z:-6.2,a:0},
  {id:'yard-lantern',type:'lantern',x:-5.6,z:3.8,a:0}
 ],
 paths:[
  [14.8,-1.5,9.5,-1.5,3.4],
  [9.5,-1.5,-7.2,-4.0,2.8],
  [9.5,-1.5,-5.8,9.2,2.6],
  [9.5,-1.5,2.5,10.5,2.4],
  [14.8,-7.8,9.5,-1.5,2.4]
 ],
 beasts:[
  {kind:'horse',x:7.4,z:11.6,n:1,a:-.85},
  {kind:'dog',x:-6.2,z:-6.4,n:1},
  {kind:'hen',x:-14.5,z:8.2,n:3}
 ],
 doings:[
  {id:'crank-boom-hoist',do:'work',x:-1.5,z:1.6,reach:3.6,sound:'clang',shared:true,flag:'veuve-cranked-hoist',
   label:'Turn the timber boom-crane winch to swing a squared waney-pine baulk',
   lines:[
    'You lean into the forged iron winch-crank on the braced mast. The steel hoist cable groans taut over the crown sheave, lifting a two-ton squared white-pine baulk clear of the skid rails.',
    'Gidéon guides the tail end with a maple cant-hook until the massive export beam hangs clean above Philémon’s chalk rollway. Hoists swung {all}.'
   ],
   evening:'Lantern light runs along the squared amber heartwood as the hoisted pine baulk turns slowly against the dark Veuve pines.',
   rain:'Rain darkens the fresh broadaxe flats and makes the taut winch cable sing under load.'},
  {id:'brand-waney-baulk',do:'work',x:3.2,z:-5.4,reach:3.4,sound:'clang',shared:true,flag:'veuve-branded-baulk',
   label:'Pull a glowing V-R branding iron from the brazier to stamp a pine baulk',
   lines:[
    'You draw a cherry-red iron crown brand out of the charcoal brazier and press it square onto the chamfered butt-end of a graded white-pine baulk. Sweet blue pine smoke curls up around your sleeves.',
    'Philémon taps the crisp V-R mark with his brass rule: passed for first-class Quebec square timber without a single cull knot. Baulks branded {all}.'
   ],
   evening:'Bright orange sparks jump off the iron brazier coals while the fresh brand glows dull cherry in the butt-end grain.'},
  {id:'weigh-road-load',do:'work',x:11.8,z:-1.5,reach:5.6,sound:'bell',shared:true,flag:'veuve-weighed-load',
   label:'Slide the brass poise on the Highway 64 teamsters’ weigh-scale beam',
   lines:[
    'You balance the heavy cast-brass poise along the notched steel beam inside the roadside scale-box until the pointer clicks level on the iron mark.',
    'Eulalie calls out from her ledger that forty-eight hundred pounds of dry Veuve pine will clear every culvert down to Verner. Loads weighed {all}.'
   ],
   evening:'The polished brass weigh-beam glints warm under the roadside lantern while late teamsters check their axle weights.'},
  {id:'take-cullers-rule',do:'take',x:-7.6,z:-4.2,reach:3.4,keep:'veuve-cullers-rule',flag:'veuve-took-rule',
   label:'Pocket a spare brass-hinged Quebec scaling rule off the shanty porch',
   lines:[
    'You fold a three-foot boxwood and brass board-foot rule stamped VEUVE CROWN CULLER from Philémon’s tidy porch rack. Every quarter-inch notch is inked sharp in black lacquer.',
    'Philémon tips his spectacles: measure the small end inside the bark and never let a timber buyer guess the taper.'
   ],
   again:['Only Philémon’s working oak callipers and blue lumber-chalk sticks remain neatly lined along the whitewashed porch rail.']},
  {id:'read-scaling-board',do:'read',x:12.6,z:-7.8,reach:5.2,
   label:'Read the Veuve River Crown Scaling Yard & Waney-Timber notice board',
   read:()=>[
    'Chantier de Mesurage de la Veuve · Veuve River Crown Scaling Yard',
    'All waney-pine export baulks scaled on the small end inside bark. Teamsters weigh loaded sleighs & wagons at the Highway 64 beam before crossing Veuve flats. Sound timber stamped V-R; culls stacked west.'
   ],
   lines:['Crisp black Crown lettering on whitewashed pine: weigh wagons on the roadside platform, sound export baulks stamped V-R for the Quebec timber rafts.']}
 ],
 finds:[
  {id:'shanty-chalk-box',x:-8.4,z:-2.6,y:.9,label:'Check the tin chalk-box on the Culler’s Shanty porch',text:'Three silver coins, a bottle of lamp oil, and a stub of blue Crown marking chalk.',give:{gold:3,oil:1}},
  {id:'scale-house-bin',x:-6.4,z:9.4,y:.8,label:'Open the oiled oak gear-box by the Halle aux Poutres',text:'A forged iron bar and a jar of dark winch-cable grease.',give:{bar:1,grease:1}},
  {id:'weigh-bench-bag',x:10.4,z:1.4,y:.7,label:'Inspect the canvas teamster lunch-bag beside the weigh-scale',text:'Two warm bannocks and a cold bottle of spruce beer stowed under a folded wool coat.',give:{bannock:2,sprucebeer:1}}
 ],
 people:[
  {id:'philemon',name:'Philémon Bédard',sex:'m',age:58,craft:'Crown timber culler',
   looks:'chalk-dusted navy wool jacket, brass-tipped Quebec scaling rule tucked in hand, steel-rimmed spectacles, sharp measured gaze',temper:'brisk',
   day:[[6,'cullers-shanty','squares the morning Crown timber ledger'],[10,[6.9,-1.4],'tallies squared waney-pine baulks on the rollway'],[14,[-5.4,-3.8],'tallies Quebec export pine grades on the porch'],[19,'cullers-shanty','inks the evening board-foot returns by lamp']],
   lines:{
    hello:[
     'Stand clear of the boom-crane swing, friend! Every squared waney-pine baulk on this deck is twenty inches through and bound straight for the Quebec timber coves.',
     'A Crown culler earns his bread with one eye on the heartwood and the other on the bark-seam. Sound white pine earns the V-R hot brand; shake or rot goes straight to the cull pile.',
     'Help yourself to one of my spare brass-hinged scaling rules off the whitewashed porch rail if you want an honest measure in your pocket.'
    ],
    again:[
     'Thirty-eight squared baulks scaled since sunrise, and not a single hollow butt among the lot.',
     'Have you tried the glowing V-R brand beside the rollway? Nothing smells cleaner than scorched white pine.'
    ],
    evening:['I keep the whitewashed shanty windows lit till nine so late log-teamsters coming down Highway 64 can spot the weigh-scale from half a mile out.'],
    rain:['Wet bark hides surface checks, so I tap every baulk end twice with the iron rule-head when rain blows across the Veuve flats.'],
    winter:['Winter hauling brings forty sleds a day off the upper Veuve ridges. We stack squared timber twelve feet high right down to the ditch.'],
    known:['Clean ironwork on that hoist pawl! Gidéon can swing two-ton white pine all week without a single slip on the drum.'],
    trouble:['Easy with that near my stacked Crown logs! One bruised corner knocks two grades off an export waney stick.'],
    about:[
     'Eulalie Tremblay can balance a two-ton wagon on her brass weigh-beam faster than most men can unhitch a trace.',
     'Gidéon Desjardins can hew a crooked pine trunk into a dead-flat export baulk with nothing but a chalk line and a twelve-pound broadaxe.'
    ]
   }},
  {id:'eulalie',name:'Eulalie Tremblay',sex:'f',age:46,craft:'weigh-scale clerk & tally-keeper',
   looks:'dark slate wool shawl over crisp cream blouse, leather ink-holster at her waist, brass ledger clasp, quick warm smile',temper:'warm',
   day:[[6,[10.2,-2.2],'tallies early Highway 64 timber wagons at the weigh-scale'],[10,[9.8,-4.2],'tallies teamster weigh-slips beside Highway 64'],[14,[-7.2,-6.0],'tallies Crown shipping bills by the shanty porch'],[19,'cullers-shanty','files the evening Highway 64 weigh tickets by lamp']],
   lines:{
    hello:[
     'Welcome to the Veuve River Scaling Yard! Pull your mount right onto the timber weigh-platform beside Highway 64 if you want to see the brass beam tip.',
     'Every freight wagon hauling pine south toward Lake Nipissing weighs in here so nobody snaps the creek culverts on an overloaded axle.',
     'Mind the charcoal brazier north of the crane mast! Gidéon keeps three V-R branding irons cherry-hot all afternoon.'
    ],
    again:[
     'Nineteen teamster loads weighed before noon, every single ticket inked in duplicate for the Crown office.',
     'Whitewash on the shanty boards keeps the whole yard bright even when grey river fog settles over Highway 64.'
    ],
    evening:['Once dusk falls I light the roadside weigh-beam lamp and hang a second lantern at the shanty steps so travellers see the yard clearing early.'],
    rain:['A damp breeze off the Veuve keeps the iron-branding smoke low over the rollway. Smells just like autumn campfires.'],
    winter:['In February the frost locks the weigh-pit levers unless we pack dry pine shavings tight around the iron knife-edges every morning.'],
    known:['Thank you for lending Gidéon a hand with that hoist winch! Saves every teamster twenty minutes on the unloading rollway.'],
    trouble:['Keep back from my brass balance-beam and Crown ledger! Tampering with a public weigh-scale brings a stiff county fine.'],
    about:[
     'Philémon Bédard learned timber culling down on the Ottawa River forty years ago and still spots heart-rot by sound alone.',
     'Gidéon Desjardins built that nine-metre timber boom-crane himself out of straight swamp tamarack and forged scrap iron.'
    ]
   }},
  {id:'gideon',name:'Gidéon Desjardins',sex:'m',age:41,craft:'boom-crane hoistman & broadaxe hewer',
   looks:'wide stitched leather winch-gloves, rolled grey flannel sleeves, bright broadaxe resting in hand, fine pale pine-chips on his shoulders',temper:'dry',
   day:[[6,[1.8,-5.2],'chops waney flats along a white-pine baulk'],[10,[-2.2,2.2],'hammers the iron boom-crane winch pawl'],[14,[-5.2,8.6],'chops fresh oak skids outside the scale house'],[19,[2.2,-5.6],'banks the glowing branding-iron brazier at dusk']],
   lines:{
    hello:[
     'Give that iron winch-crank a turn if you want to feel two tons of squared white pine lift clean off the skids without breaking a sweat.',
     'Waney timber is the pride of the Veuve bush: we hew four broad flats straight as a rifle barrel and leave just a neat bevel of bark along each corner so it ships tight in a sailing hull.',
     'If you happen to pack a spare bar of iron and some grease, my winch pawl has been chattering all morning and could use a stout new pin.'
    ],
    again:[
     'Hear that smooth click on the crown sheave? Nothing beats dry tamarack timber and honest forged iron.',
     'Grab a glowing V-R brand from the brazier anytime Philémon finishes chalking a fresh stick.'
    ],
    evening:['I let the charcoal brazier die down to a warm cherry bed after sundown so the yard smells of toasted cedar and stays bright till nine.'],
    rain:['Wet tamarack grips the winch-brake twice as hard in rain, which suits me fine when a forty-foot pine stick is swinging overhead.'],
    winter:['In January we hew straight on the frozen skidways in the bush and sled the finished baulks right down to this crane before thaw.'],
    known:['Smooth as silk on that winch drum now! Next time you ride up Highway 64, stop by the brazier for warm spruce beer.'],
    trouble:['Back off from the boom-crane winch handle! Drop a two-ton pine baulk and nobody walks away laughing.'],
    about:[
     'Philémon Bédard’s eye is truer than half the brass transits in Sudbury.',
     'Eulalie Tremblay keeps the tidiest weigh-scale and warmest stove on the whole north stretch of Highway 64.'
    ]
   }}
 ],
 jobs:[
  {id:'veuve-scaling-yard.hoist-chain',giver:'gideon',title:'Forged Pawl for the Veuve Boom-Crane',kind:'build',
   offer:'A two-ton waney-pine baulk chewed the iron ratchet-pawl on my boom-crane winch drum yesterday afternoon. Bring me a steel bar and help grease and seat a fresh locking pin on the hoist mast, and I will pay honest gold plus warm bannock and spruce beer.',
   ask:'Help Gidéon re-pin the Veuve boom-crane winch pawl',
   steps:[
    {do:'bring',good:'bar',n:1,to:'veuve-scaling-yard.gideon',
     text:'Gidéon taps the steel bar against the hoist mast and nods once. “Proper tough iron. Bring a jar of grease over to the winch drum and we will lock this pawl tight.”',
     log:'Brought a steel bar to Gidéon Desjardins at Veuve Scaling Yard.'},
    {do:'mend',good:{grease:1},at:'veuve-scaling-yard',x:-1.5,z:1.6,label:'Grease and pin the fresh iron ratchet-pawl onto the boom-crane winch',
     text:'You pack dark grease into the iron gear teeth and drive the forged steel locking-pin home. The ratchet clicks crisp and true as the tall tamarack jib swings a massive waney-pine baulk effortlessly across the rollway.',
     log:'Re-pinned and greased the boom-crane winch pawl at Veuve Scaling Yard.'}
   ],
   reward:{gold:26,bannock:2,sprucebeer:2},after:'A crisp-clicking boom-crane swinging export waney-pine baulks smoothly all season.'}
 ]
}
