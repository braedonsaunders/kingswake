// Casimir Saw-Camp & Misery-Whip Yard ("Camp de Scie Casimir")
// Highway 535 North-Mid at (-40495, -5797) between St-Charles and West Arm:
// interactive 2-player misery-whip crosscut sawbuck (playable solo with Hector or paired),
// low moss-chinked log Cook-Shanty with side lean-to & hanging iron dinner-triangle,
// tall north-light Saw-Filer's Workshop with clamped crosscut vise, tiered 22-log white-pine
// skidway, ankle-deep bark/sawdust yard with standing felled stumps, stone-ringed outdoor
// cook-fire with hanging bean-kettle, and 3 voiced residents.

export const CASIMIR_ID='casimir-saw-camp'
export const CASIMIR_X=-40495
export const CASIMIR_Z=-5797

const {sin,max,min}=Math

// Deterministic misery-whip crosscut saw stroke & sawdust shower state so the blade
// rocks smoothly across client and server, accelerating when players pull the handles.
export function casimirSawState(time=0,boost=0){
 const t=Number.isFinite(time)?time:0
 const b=max(0,min(1,boost||0))
 const rate=1.55+b*1.65
 const phase=t*rate
 const stroke=sin(phase)
 const speed=Math.abs(Math.cos(phase))
 const chips=min(1,.28+speed*.42+b*.45)
 return {stroke,speed,chips,boost:b}
}

// Two-player cooperative Misery-Whip Crosscut Saw session (works solo with shanty-partner
// Hector Belanger or paired with a second player pulling the opposite handle!).
export function createMiseryWhipSession(){
 let pulls=0,cuts=0,partner='hector',lastPuller=null
 return {
  status(){return {pulls,cuts,partner,lastPuller,remaining:3-(pulls%3)}},
  pull(who='player',secondPlayer=null){
   partner=secondPlayer||'hector'
   const alternating=lastPuller&&lastPuller!==who
   const step=secondPlayer&&alternating?1.5:1
   pulls+=step
   lastPuller=who
   let finishedCut=false
   if(pulls>=3){
    pulls-=3
    cuts+=1
    finishedCut=true
   }
   return {
    finishedCut,
    cuts,
    pulls,
    partner,
    paired:Boolean(secondPlayer),
    note:finishedCut
     ?(secondPlayer
      ?`You and ${secondPlayer} draw the six-foot misery-whip clean through the pine butt-log; a golden three-foot block drops into the shavings!`
      :'You and Hector Belanger pull the misery-whip in steady rhythm until the white-pine butt-log splits clean into the sawdust!')
     :'Twin rows of raker teeth bite deep into white pine, spraying pale yellow chips across your boots.'
   }
  }
 }
}

export const casimirSawCamp={
 id:CASIMIR_ID,size:'cluster',kind:'White-pine saw-camp & misery-whip yard',on:'road',
 name:'Casimir Saw-Camp',x:CASIMIR_X,z:CASIMIR_Z,yaw:0,r:44,view:420,
 text:'A roadside white-pine logging camp on Highway 535 between St-Charles and the West Arm, ankle deep in shredded pine bark, golden sawdust, and felled stumps. A six-foot misery-whip crosscut saw bites steadily through a white-pine butt-log between a low moss-chinked log cook-shanty with a firewood lean-to, a tall north-light saw-filer’s workshop, stacked white-pine skidways, and a steaming iron bean-kettle over a stone-ringed cook-fire.',
 sight:[
  [-12,0,15],[0,0,14],[11,5,11],[11,-8,11],[-6,-10,12],[-3,7,11]
 ],
 buildings:[
  {id:'cook-shanty',type:'cookhouse',custom:'casimir-cook-shanty',x:11.5,z:5.5,a:-1.57,name:'Cuisine du Camp Casimir',paint:0x6e5946,seed:401,open:true},
  {id:'saw-filer-shed',type:'smithy',custom:'casimir-filer-shed',x:11.5,z:-7.8,a:-1.57,name:'Atelier du Limeur',paint:0x5e5348,seed:402,open:true},
  {id:'bunkhouse',type:'cabin',x:3.4,z:14.8,a:3.02,name:'Casimir Shanty Bunkhouse',paint:0x68523e,seed:403},
  {id:'privy',type:'privy',x:17.2,z:13.4,a:-1.15,name:'Camp Privy',paint:0x574c41,seed:404}
 ],
 props:[
  {id:'misery-whip-sawbuck',type:'sawhorse',custom:'casimir-misery-whip',x:0,z:0,a:0,fixed:true},
  {id:'camp-grindstone',type:'grindstone',x:5.4,z:-10.2,a:.45},
  {id:'camp-woodpile',type:'woodpile',x:3.2,z:9.2,a:.18},
  {id:'camp-cart',type:'cart',x:-7.8,z:2.4,a:.55},
  {id:'yard-bench',type:'bench',x:5.2,z:4.8,a:-1.25},
  {id:'road-lantern',type:'lantern',x:-10.2,z:-1.6,a:0},
  {id:'yard-lantern',type:'lantern',x:6.8,z:-2.2,a:0}
 ],
 paths:[
  [-17.0,-1.5,-4.5,-1.5,3.2],
  [-4.5,-1.5,6.8,4.8,2.4],
  [-4.5,-1.5,6.8,-7.2,2.4],
  [-4.5,-1.5,-2.5,6.5,2.2],
  [-4.5,-1.5,-6.2,-8.8,2.2]
 ],
 beasts:[
  {kind:'dog',x:2.6,z:6.8,n:1},
  {kind:'horse',x:-10.2,z:8.2,n:1,a:.75},
  {kind:'hen',x:14.2,z:10.4,n:3}
 ],
 doings:[
  {id:'pull-whip-saw',do:'work',x:0,z:1.2,reach:3.6,sound:'saw',shared:true,flag:'casimir-sawed-pine',
   label:'Take the north handle of the misery-whip crosscut saw',
   lines:[
    'You grip the turned maple handle opposite Hector Belanger (or a fellow traveller) and pull straight without riding the steel. Six feet of blue-tempered teeth sing back and forth through resin-sweet white pine.',
    'A thick ribbon of golden sawdust pours across the skid poles until the three-foot butt-block breaks clean with a hollow crack. Cuts tallied {all}.'
   ],
   evening:'Lantern light runs down the polished steel blade as fresh pine shavings shower into the warm orange pool around the sawbucks.',
   rain:'Rain wets the kerf and cools the steel; resin and wet cedar smell sharp enough to clear a winter cold.'},
  {id:'ring-dinner-triangle',do:'work',x:7.8,z:5.5,reach:3.4,sound:'bell',shared:true,flag:'casimir-rang-triangle',
   label:'Strike the iron dinner-triangle under the cook-shanty lean-to',
   lines:[
    'You catch the suspended iron rod and rattle three brisk loops inside the forged triangle. A bright, ringing clang rolls clean down Highway 535 and brings every teamster’s head up.',
    'Odette laughs through the low shanty window that nobody in Casimir ever misses soupe aux pois once that iron starts singing. Calls rung {all}.'
   ],
   evening:'The clear iron note carries half a mile across the dark pine barrens while sparks drift from the cook-fire kettle.'},
  {id:'hone-saw-teeth',do:'work',x:7.8,z:-7.8,reach:3.4,sound:'clang',shared:true,flag:'casimir-honed-saw',
   label:'Draw a flat mill-file across the clamped crosscut teeth',
   lines:[
    'Wilfrid steadies the cedar clamp while you push three crisp forward strokes across the bevelled cutting teeth, lifting a bright silver glint off each point.',
    'Run a thumb lightly beside the raker gullet and you can feel why a Casimir blade pulls twice as sweet as a hardware-store saw. Filings logged {all}.'
   ]},
  {id:'take-saw-gauge',do:'take',x:8.6,z:-6.4,reach:3.2,keep:'casimir-raker-gauge',flag:'casimir-took-gauge',
   label:'Pocket a stamped brass Casimir raker-tooth gauge',
   lines:[
    'You lift a pocket-sized brass raker gauge stamped CASIMIR 1906 off Wilfrid’s filing shelf and slip it into your coat.',
    'Wilfrid taps his spectacle rim and says any hand who files his rakers one sixty-fourth below the cutters will never stall in green pine.'
   ],
   again:['The spare gauges hang neatly on brass nails beside Wilfrid’s clamp, oiled and ready for the autumn cutting gang.']}
 ],
 finds:[
  {id:'shanty-tin',x:9.4,z:7.2,y:.9,label:'Lift the bread-tin under the cook-shanty lean-to',text:'Two warm molasses oatcakes and a small bottle of spruce beer wrapped in brown paper.',give:{oatcakes:2,sprucebeer:1}},
  {id:'filer-box',x:9.6,z:-9.4,y:.9,label:'Check the oiled cedar drawer under Wilfrid’s vise',text:'Two steel felling wedges, an ash file-handle peg, and a tin of tallow blade-grease.',give:{wedge:2,peg:2,grease:1}},
  {id:'skid-stump',x:-8.8,z:-7.8,y:.7,label:'Peek inside the hollow cedar chock by the log skidway',text:'Four silver coins and a folded linen rag left by a winter teamster.',give:{gold:4,cloth:1}}
 ],
 people:[
  {id:'hector',name:'Hector Bélanger',sex:'m',age:46,craft:'head crosscut sawyer',
   looks:'red-and-black checked wool mackinaw, rolled shirtsleeves, leather suspenders, sawdust caught in his dark moustache',temper:'hearty',
   day:[[6,[0,-1.8],'bucks white pine at the misery-whip sawbuck'],[10,[-5.4,-7.2],'rolls fresh pine sawlogs down the skidway'],[14,[1.6,-1.6],'saws three-foot pine blocks at the sawbuck'],[19,[-1.2,4.8],'chops birch splits beside the evening cook-fire']],
   lines:{
    hello:[
     'Allons-y, mon ami! Grab the far maple handle if your shoulders are warm. A six-foot misery-whip never liked working for one man alone.',
     'Rule number one on a Casimir crosscut: tire droit, jamais pousser! Pull straight, never push, and let Wilfrid’s raker teeth clear the ribbon out of the cut.',
     'All this pin blanc comes off the Casimir ridges north of Highway five-thirty-five and rolls straight down toward the West Arm booms.'
    ],
    again:[
     'Écoute ça! Hear that sweet ringing hum in the blade? Ça scie comme du beurre when you pull level instead of riding the kerf.',
     'Ring Odette’s iron triangle under the cook-shanty lean-to if you want to see six grown bûcherons sprint faster than sled dogs.'
    ],
    evening:['Best hour in a chantier is dusk, mon vieux, when the misery-whip hangs oiled on its pegs and Odette’s soupe aux pois starts steaming over the birch coals.'],
    rain:['A drop of rain keeps pine pitch from gumming the steel, though I still carry a rag of kerosene in my hip pocket.'],
    winter:['In January we skid forty-foot sticks over iced corduroy avant le jour and eat crêpes au sarrasin by lantern light.'],
    known:['Bravo, camarade! You pull a truer handle than half the winter gang from Sturgeon Falls. Anytime you want a pair of arms on a big stick, stop by Casimir.'],
    trouble:['Attention aux bottes, friend! Keep clear of the skidway chocks; a four-foot pine butt does not stop for polite company.'],
    about:[
     'Odette Gagnon runs the finest cookerie between St-Charles and Noelville. Speak while she is ladling soup and she hands you the wash-tub.',
     'Wilfrid Leduc can hear a dull raker tooth from fifty paces off Highway five-thirty-five.'
    ]
   }},
  {id:'odette',name:'Odette Gagnon',sex:'f',age:52,craft:'shanty camp cook',
   looks:'clean flour-dusted apron over a slate-blue wool dress, knotted kerchief, long iron soup ladle and quick sharp smile',temper:'warm',
   day:[[6,'cook-shanty','stirs pea soup in the iron kettle'],[10,[-1.4,6.4],'tends the bean-kettle over the stone cook-fire'],[14,'cook-shanty','bakes molasses bread inside the cook-shanty'],[19,[-1.8,5.8],'serves hot tea beside the evening cook-fire']],
   home:'cook-shanty',
   trade:{sells:{peasoup:3,bannock:3,oatcakes:4,sprucebeer:4,willowtea:3},buys:{wood:4,grain:5,meat:6}},
   lines:{
    hello:[
     'Bonjour, mon cher! Step up to the bench and thaw your mittens. Une bonne soupe aux pois and hot molasses bannock come off the kettle every noon sharp.',
     'My rule at Casimir table is plain: mange à ta faim, keep your elbows off your neighbour’s plate, and never talk politics near my stove.',
     'Need trail bannock, galettes d’avoine, tea, or cold bière d’épinette for the road down to the West Arm? I keep fresh parcels wrapped in brown paper.'
    ],
    again:[
     'Hector swears my soupe aux pois adds two cords a week to the sawbuck tally, though mostly it just keeps him from grumbling.',
     'Give that hanging iron triangle a good rattle under the lean-to whenever les gars forget what hour it is.'
    ],
    evening:['Once the stars come out over Highway five-thirty-five, my birch cook-fire lights the whole yard warm enough to read a newspaper by.'],
    rain:['Wet weather is honest soup weather, mon ami. Duck under the lean-to eaves and let the cedar slabs catch the rain.'],
    winter:['I wake at four in the dark to fire the cast-iron range, and by five the whole chantier smells of lard salé and sirop d’érable.'],
    known:['Bon appétit et bonnes mains at the sawbuck! There is always a warm bowl with your name on it in Casimir.'],
    trouble:['Dehors! Out of my cookerie with muddy boots and wild talk, unless you mean to peel a bushel of navets!'],
    about:[
     'Hector Bélanger would saw firewood in his sleep if anybody left a maple handle beside his bunk.',
     'Wilfrid Leduc drinks four cups of black tea a morning and never shakes a hair while filing sixty saw teeth.'
    ]
   }},
  {id:'wilfrid',name:'Wilfrid Leduc',sex:'m',age:61,craft:'saw-filer & camp smith',
   looks:'steel-rimmed spectacles, scorched leather smith apron, flat mill-file tucked behind his ear, quiet steady hands',temper:'dry',
   day:[[6,'saw-filer-shed','files raker teeth at the saw-filer vise'],[10,'camp-grindstone','sharpens double-bit axes at the grindstone'],[14,'saw-filer-shed','hammers iron log-dogs on the anvil block'],[19,'saw-filer-shed','tallies spare crosscut blades by lantern']],
   home:'saw-filer-shed',
   trade:{sells:{wedge:3,peg:3,oil:4,grease:3,tools:6},buys:{bar:5,wood:4,charcoal:4}},
   lines:{
    hello:[
     'Doucement, attention aux doigts! Mind your knuckles around that clamped blade. Sixty-eight newly filed lance teeth will shave a coat sleeve clean off before you feel it.',
     'A chantier runs on two things: Odette’s stove and my lime plate under the north light. Let a raker sit high by half a hair and two strong men sweat all afternoon pour rien.',
     'Take one of my spare brass raker gauges off the shelf if you carry a saw in your pack, or trade for wedges, oil, and blade grease.'
    ],
    again:[
     'Bring a splash of light oil whenever you pass through; green white-pine pitch clogs even the cleanest gullet by midi.',
     'Step up to the cedar vise and draw three strokes across the blade yourself if you want to hear true Swedish steel sing.'
    ],
    evening:['I latch the filing shed at dusk with every crosscut wiped in tallow and hung clear of damp air.'],
    rain:['L’humidité rusts bare saw steel overnight. Best sound on a rainy evening is an oiled blade sliding safe into its pine scabbard.'],
    winter:['Frost makes white-pine knots hard as flint. I keep a double rack of spare lance-tooth blades ready before décembre.'],
    known:['Beau travail! Clean bevels and steady oil on the teeth; Hector’s misery-whip cuts straight as a chalk line now.'],
    trouble:['Touche pas! Hands off my fine Swiss files if you mean to knock iron nails with them!'],
    about:[
     'Hector Bélanger is strong as a yoke of oxen and gentle as an horloger once a good saw is in his hands.',
     'Odette Gagnon keeps the whole camp fed on half the flour of a company clerk and twice the heart.'
    ]
   }}
 ],
 jobs:[
  {id:'casimir-saw-camp.saw-oil',giver:'wilfrid',title:'Oil & Cedar Pegs for the Misery-Whip',kind:'build',
   offer:'Hector’s crew cut forty butt-logs since Monday and burned through my last jug of lamp oil and my spare handle wedges. Bring me a bottle of oil and a wooden peg for the cedar filing clamp, and I will pay fair gold plus warm pea soup and oatcakes.',
   ask:'Bring lamp oil and a wooden peg to Wilfrid Leduc at Casimir Saw-Camp',
   steps:[
    {do:'bring',good:'oil',n:1,to:'casimir-saw-camp.wilfrid',
     text:'Wilfrid tilts the bottle up to the north window light and nods. “Bon, de la bonne huile claire. Pour a drop along the gullets and drive a tight peg into the filing vise.”',
     log:'Brought lamp oil to Wilfrid Leduc at Casimir Saw-Camp.'},
    {do:'mend',good:{peg:1},at:'casimir-saw-camp',x:8.2,z:-7.4,label:'Tighten Wilfrid’s saw-filing clamp with a fresh peg and oil the blade',
     text:'You tap the turned wooden wedge snug into the cedar clamp and draw an oiled rag down six feet of shining lance-tooth steel until the whole blade rings clear.',
     log:'Oiled the misery-whip blade and pegged Wilfrid’s filing clamp.'}
   ],
   reward:{gold:28,peasoup:2,oatcakes:2},after:'Six feet of razor-sharp white-pine crosscut humming smoothly down Highway 535.'}
 ]
}
