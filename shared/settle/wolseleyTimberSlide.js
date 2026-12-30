// Wolseley Timber-Slide Landing ("Glissoire à Billes de Wolseley")
// Navigable West Arm shoreline at (-34040, 40), 1.36 km north of West Arm Ferry:
// 46 m wet timber-crib log chute plunging down a 13.5 m Shield-granite bluff into
// a chained floating white-pine boom pond, walkable timber boat wharf, steaming
// pine-tar caulking kettle, enterable Slide-Master's Shanty & Scalers' Tally Shed,
// and 3 lake-wide unique voiced residents.

export const SLIDE_ID='wolseley-timber-slide'
export const SLIDE_X=-34040
export const SLIDE_Z=40

const {sin,max,min}=Math

// Deterministic state for the 3 staggered white-pine sawlogs rushing down the
// 46 m wet timber-crib chute, launching off the apron lip into the West Arm
// splash pond, plus optional sluice-rush boost (0..1) when the player trips the gate.
export function wolseleySlideState(time=0,rush=0){
 const t=Number.isFinite(time)?time:0
 const r=max(0,min(1,rush||0))
 const cycle=11.0-r*4.2
 const logs=[]
 let splashPeak=0
 for(let i=0;i<3;i++){
  const phase=((t/cycle)+i/3)%1
  // 0.00..0.46: rushing down the 46 m wet timber chute (accelerating)
  // 0.46..0.55: airborne leap off the chute apron into the water
  // 0.55..0.82: plunging splash + bobbing drift into the boom pond
  // 0.82..1.00: hidden/reloading on upper rollway
  let stage='wait',u=0,splash=0
  if(phase<.46){
   stage='chute'
   const p=phase/.46
   u=p*p*.65+p*.35
  }else if(phase<.55){
   stage='leap'
   u=(phase-.46)/.09
  }else if(phase<.82){
   stage='pond'
   u=(phase-.55)/.27
   splash=max(0,1-u*3.6)
   if(splash>splashPeak)splashPeak=splash
  }
  logs.push({index:i,phase,stage,u,splash})
 }
 const gateOpen=min(1,.38+.22*(.5+.5*sin(t*.7))+.62*r)
 const frothRate=.72+.55*r
 return {logs,splashPeak,gateOpen,frothRate,rush:r}
}

export const wolseleyTimberSlide={
 id:SLIDE_ID,size:'cluster',kind:'Timber-slide chute & boom landing',on:'shore',
 name:'Wolseley Timber-Slide',x:SLIDE_X,z:SLIDE_Z,yaw:0,r:48,view:440,
 text:'A forty-six-metre wet timber-crib log slide plunging straight down a granite bluff into a chained floating pine boom pond on the West Arm. A timber boat wharf reaches into deep water south of the boom, a pine-tar caulking kettle steams beside the yard, and two cedar shanties keep the scalers’ ledgers and sluice gear dry.',
 sight:[
  [-12,12,14],[-6,0,14],[6,0,14],[0,-12,10],[1,12,10],[24,-4,14],[32,0,15]
 ],
 buildings:[
  {id:'slide-shanty',type:'house',custom:'wolseley-slide-shanty',x:0.0,z:-11.5,a:-1.35,name:'Cabane du Glisseur',paint:0x6d5a46,seed:211,open:true},
  {id:'tally-shed',type:'store',custom:'wolseley-tally-shed',x:0.5,z:12.0,a:-1.72,name:'Bureau du Mesureur',paint:0x7c7468,seed:212,open:true},
  {id:'rollway-cabin',type:'cabin',x:26.0,z:-10.5,a:.25,name:'Upper Rollway Watch-Cabin',paint:0x685543,seed:213},
  {id:'privy',type:'privy',x:11.0,z:18.0,a:2.8,name:'Slide-Camp Privy',paint:0x595147,seed:214}
 ],
 props:[
  {id:'timber-slide',type:'raft',custom:'wolseley-timber-slide',x:0,z:0,a:0,fixed:true},
  {id:'wharf-bench',type:'bench',x:-6.8,z:9.2,a:1.57},
  {id:'yard-woodpile',type:'woodpile',x:6.6,z:-7.4,a:.2},
  {id:'repair-sawhorse',type:'sawhorse',x:-6.2,z:-8.4,a:.45},
  {id:'shore-canoe',type:'canoe',x:-9.2,z:-11.8,a:1.25},
  {id:'wharf-lantern',type:'lantern',x:-9.6,z:10.6,a:0},
  {id:'shanty-lantern',type:'lantern',x:-4.6,z:-7.6,a:0}
 ],
 paths:[
  [-9.5,11.5,-2.5,6.5,2.4],
  [-2.5,6.5,-2.0,-8.5,2.2],
  [-2.5,6.5,1.0,10.0,2.2],
  [2.5,-8.5,21.5,-8.5,2.0]
 ],
 beasts:[
  {kind:'dog',x:-4.8,z:-6.2,n:1},
  {kind:'hen',x:5.2,z:-14.5,n:3}
 ],
 doings:[
  {id:'trip-sluice',do:'work',x:-5.8,z:-4.2,reach:3.6,sound:'splash',shared:true,flag:'wolseley-sluice-tripped',
   label:'Pull the sluice-wire lever to shoot white-pine logs down the chute',
   lines:[
    'You haul back the iron wire-lever beside the lower cribbing. Up on the granite crest the cedar headgate clanks wide, flooding the plank trough with dark creek water.',
    'Three peeled white-pine sawlogs thunder down forty-six metres of wet tamarack, leap clear off the apron lip, and burst into tall white plumes inside the chain boom. Sluice runs {all}.'
   ],
   evening:'Wet pine logs flash amber as they shoot past the lower post-lantern and throw silver-gold spray across the dark West Arm water.',
   rain:'Rain slicks the hemlock chute planks so fast the pine sticks hiss all the way down the bluff before hammering the boom pond.'},
  {id:'warm-pine-tar',do:'work',x:-4.4,z:4.6,reach:3.4,sound:'clang',shared:true,flag:'wolseley-tar-warmed',
   label:'Stir the steaming pine-tar caulking kettle and feed cedar splits',
   lines:[
    'You slide two dry cedar splits under the black cauldron and stir the glossy pine-tar with an iron ladle. Sweet resin smoke and white water-steam billow across the landing.',
    'Télesphore calls from the boom that a hot pot of Wolseley pitch keeps every river-pointer dry from West Bay down to French River. Caulking heats {all}.'
   ],
   evening:'Warm amber embers under the cauldron turn the rising resin steam into a glowing beacon visible clear across the channel.'},
  {id:'take-scaling-stamp',do:'take',x:0.8,z:9.6,reach:3.2,keep:'wolseley-scaling-stamp',flag:'wolseley-took-stamp',
   label:'Pocket a spare iron Wolseley timber-scaling stamp off the tally bench',
   lines:[
    'You lift a heavy hand-forged iron hammer-stamp cut with a crisp W-crown mark from Delphine’s cedar tally bench. Its oak handle is dark with ten winters of pine pitch and linseed oil.',
    'Delphine waves you on: every boom raft leaving the West Arm carries that mark hammered clean into both butt-ends.'
   ],
   again:['Only Delphine’s working brass caliper and chalk ledger remain on the tally bench, inked for tomorrow’s morning tow.']},
  {id:'read-slide-board',do:'read',x:-7.6,z:15.6,reach:3.2,
   label:'Read the Wolseley Timber-Slide landing notice board',
   read:()=>[
    'Glissoire à Billes de Wolseley · Wolseley Timber-Slide Landing',
    'Boats moor south of the cedar boom chain! Keep clear of the chute apron when the red gate-flag flies. Crown scaling ledger open dawn to dusk at Bureau du Mesureur.'
   ],
   lines:['Stencilled in crisp whitewash on weathered tamarack planks: boats moor south of the boom chain, stay clear of the wet chute apron while the headgate is open.']}
 ],
 finds:[
  {id:'shanty-tin',x:-2.2,z:-7.8,y:.9,label:'Check the brass tobacco tin on the Slide-Master’s porch',text:'Three silver coins, a bottle of pine-lamp oil, and a spare iron peavey hook.',give:{gold:3,oil:1}},
  {id:'tally-chest',x:3.4,z:10.4,y:.8,label:'Open the oiled pine box beside the Scalers’ Tally Shed',text:'Two forged iron boom-pins and a jar of thick pine-tar grease.',give:{bar:1,grease:1}},
  {id:'wharf-coil',x:-14.5,z:12.4,y:.7,label:'Inspect the canvas lunch satchel by the wharf bollard',text:'Two warm bannocks and a cold bottle of spruce beer stowed out of the sun.',give:{bannock:2,sprucebeer:1}}
 ],
 people:[
  {id:'onesime',name:'Onésime Lafond',sex:'m',age:56,craft:'master slide-keeper',
   looks:'red-checked flannel shirt, heavy caulked leather river-boots, waxed canvas braces, weathered smile under a knit wool tuque',temper:'dry',
   day:[[6,[-5.2,-4.6],'hammers the morning headgate wedges'],[10,[-2.6,-6.8],'hammers wet chute timber wedges'],[14,[-4.8,-3.2],'tallies white-pine runs into the boom pond'],[19,'slide-shanty','reads the evening sluice ledger']],
   lines:{
    hello:[
     'Keep your skiff south of the boom sticks, friend! A sixteen-foot white pine coming off forty-six metres of wet tamarack does not stop for polite company.',
     'We built this chute straight down the Wolseley granite bluff so winter-cut logs from the back ridges can drop clean into deep West Arm water without bruising a single butt-end.',
     'Give that iron wire-lever beside the lower cribbing a heave if you want to hear the upper headgate drop and watch three sticks fly.'
    ],
    again:[
     'Listen to that wet hiss down the planks. Smooth as butter once the creek water wets every joint.',
     'When dusk settles and the tar-kettle steam catches the wharf lanterns, there is no prettier landing on the whole West Arm.'
    ],
    evening:['At night we drop the upper sluice-gate half-shut and hang amber oil lamps at the wharf head so passing steam-tugs see our boom chain from half a mile out.'],
    rain:['A summer downpour saves me half my sluice water. The chute practically greases itself in the rain.'],
    winter:['In January we ice the whole wooden trough with lake buckets until the logs travel like cannonballs onto the frozen bay.'],
    known:['Steady hand on the trip-lever! You timed that sluice pull clean between boom swings like an old Ottawa River slide-man.'],
    trouble:['Easy with that iron near the headgate wire! Snap that cable and forty cords of pine will come down together!'],
    about:[
     'Delphine Chouinard runs the Crown scaling ledger in that south shed. She can tell board-feet inside a wet pine log before it even stops bobbing.',
     'Télesphore Giroux keeps the boom chains tight and the pine-tar cauldron steaming. Never sit on his bench without checking for wet pitch first.'
    ]
   }},
  {id:'delphine',name:'Delphine Chouinard',sex:'f',age:44,craft:'Crown timber scaler',
   looks:'dark slate wool skirt, brass-bound scaling rule tucked under her arm, chalk-dusted apron, sharp eyes and neat braided hair',temper:'brisk',
   day:[[6,'tally-shed','squares the morning Crown log-book'],[10,[-1.4,9.2],'tallies white-pine board-feet off the wharf'],[14,[-6.2,10.4],'checks raft-tow bills with steam-tug skippers'],[19,'tally-shed','inks the evening scale totals by lamp']],
   lines:{
    hello:[
     'Welcome to the Bureau du Mesureur! Every pine log that splashes out of Onésime’s chute gets scaled, chalked, and stamped before the tugboats haul our boom toward Sturgeon.',
     'If you want a keepsake off the West Arm, take one of our spare W-crown scaling stamps off the cedar bench beside my porch.',
     'Moor clean at our south timber wharf whenever you sail north of the ferry. Six feet of honest water right to the bollards.'
    ],
    again:[
     'Forty-two thousand board-feet tallied before noon, not one hollow heart in the whole morning drive.',
     'Did Onésime already talk you into pulling his sluice lever? He loves showing off that splash.'
    ],
    evening:['I keep the tally-shed windows lit till nine so any delayed boom-tug can spot the landing against the dark granite bluff.'],
    rain:['Wet chalk smears on wet bark, so I stamp deep with the iron hammer when rain blows up the West Arm.'],
    winter:['In winter I scale the skid-piles up on the crest before the spring thaw opens the chute.'],
    known:['Good eye for sound pine! Come back whenever you want a fair tally or dry shelter out of a West Arm squall.'],
    trouble:['Keep clear of my ledger table with that! One spilled ink-pot sets the Crown return back a week.'],
    about:[
     'Onésime Lafond knows every creak in those forty-six metres of tamarack cribbing by ear.',
     'Télesphore Giroux forged half the boom-shackles himself out of scrap logging iron.'
    ]
   }},
  {id:'telesphore',name:'Télesphore Giroux',sex:'m',age:49,craft:'boom-man & tar-kettle caulker',
   looks:'tar-smudged canvas trousers, rolled flannel sleeves, forged iron caulking mallet at his belt, smoky pine-resin scent',temper:'warm',
   day:[[6,[-4.8,5.6],'splits cedar firewood under the pine-tar kettle'],[10,[-11.8,11.6],'hammers the chained cedar boom rings off the wharf'],[14,[-4.2,3.6],'stirs the bubbling pine-tar kettle'],[19,[-4.8,5.8],'stirs the glowing tar kettle at dusk']],
   lines:{
    hello:[
     'Watch your coat hem by the cauldron, friend! Fresh pine-tar steam smells like heaven in the evening air, right up until it glues your cuff to a cedar plank.',
     'Our chained cedar boom holds three hundred floating sawlogs tight against a west wind. Give the kettle a stir if you want to see the steam roll off the landing.',
     'If you have a spare bar of iron in your pack, I have a loose boom-shackle down on the timber wharf that could use a sturdy hand.'
    ],
    again:[
     'Look at those pine sticks riding easy inside the boom chain. Not one escaped log since breakup.',
     'Nothing beats warm cedar embers and pine steam once the evening chill drops off the bluff.'
    ],
    evening:['I keep a slow bed of cedar coals under the kettle after sundown so the amber glow lights the whole wharf path.'],
    rain:['Hot pine-tar spits in the rain, so I slide the cedar lid half-over and let the steam curl straight out toward the water.'],
    winter:['Winter is chain-mending season. Every link gets hammered and greased before April thaw.'],
    known:['Fine iron-work on that boom-shackle! That chain will hold a full autumn raft against a three-day gale.'],
    trouble:['Back off from the hot pitch cauldron before somebody wears boiling tar on their boots!'],
    about:[
     'Onésime built that stone-crib chute footing out of cool grey Shield granite hauled off the ridge by hand.',
     'Delphine’s wharf is deep enough for any steamer launch on Lake Nipissing.'
    ]
   }}
 ],
 jobs:[
  {id:'wolseley-timber-slide.boom-chain',giver:'telesphore',title:'Forged Pin for the West Boom-Chain',kind:'build',
   offer:'Last night’s chop sheared the iron toggle-pin holding our south cedar boom stick to the wharf crib. Bring me a steel bar and help drive the fresh iron pin with a coat of hot pine-tar down on the timber wharf, and I will pay fair gold plus hot bannock and spruce beer.',
   ask:'Help Télesphore re-pin the Wolseley log-boom chain',
   steps:[
    {do:'bring',good:'bar',n:1,to:'wolseley-timber-slide.telesphore',
     text:'Télesphore rings the iron bar against his cauldron rim and grins through the steam. “Clean tough steel. Meet me out on the timber wharf by the boom mooring ring.”',
     log:'Brought a steel bar to Télesphore Giroux at Wolseley Timber-Slide Landing.'},
    {do:'mend',good:{grease:1},at:'wolseley-timber-slide',x:-14.8,z:11.6,label:'Drive the greased iron shackle-pin into the south boom-chain ring',
     text:'You seat the greased iron toggle-pin through the heavy chain link and hammer the keeper wedge home. The cedar boom sticks pull taut across the splash pond, holding the bobbing pine raft fast.',
     log:'Re-pinned the south cedar log-boom chain at Wolseley Timber-Slide Landing.'}
   ],
   reward:{gold:24,bannock:2,sprucebeer:2},after:'Tight boom chains holding three hundred white-pine sawlogs safe for the Sturgeon tow.'
  }
 ]
}
