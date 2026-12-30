// Scollard Corduroy Toll-Gate & Mail Smithy ("Barrière et Forge de Scollard")
// Empty Highway 64 South-Mid stretch at (-31858, 9632), road centerline running
// east-west at local z = -15.5 m (edges -18.0 m to -13.0 m):
// working timber counterweight toll-bar spanning split-cedar corduroy planks,
// enterable dark-brick & timber Mail Smithy with live burning(blaze) forge fire,
// animated leather bellows, horned anvil & sleigh-runner shoeing bay, enterable
// oxblood-and-cream Corduroy Toll-House, open-fronted Royal Mail Cutter Shed,
// and 3 lake-wide unique voiced residents.

export const SCOLLARD_ID='scollard-toll-smithy'
export const SCOLLARD_X=-31858
export const SCOLLARD_Z=9632

const {sin,max,min}=Math

// Deterministic state for the Highway 64 counterweight toll-bar, forge bellows,
// and glowing sleigh-runner forge flare across client and server.
export function scollardTollState(time=0,gateOpen=0,forgeBoost=0){
 const t=Number.isFinite(time)?time:0
 const g=max(0,min(1,gateOpen||0))
 const f=max(0,min(1,forgeBoost||0))
 // Smooth natural gate elevation (0 = resting horizontal across Hwy 64, 1 = raised 48 deg)
 // plus gentle breeze sway when lowered or slight rebound when lifted.
 const barAngle=g*.84+sin(t*1.15)*.012*(1-g*.6)
 // Double-chamber leather forge bellows pumping steadily, faster when player pumps.
 const bellowsRate=1.35+f*1.45
 const bellows=.5+.5*sin(t*bellowsRate)
 // Forge coal glow and iron runner heat intensity
 const forgeHeat=min(1,.58+bellows*.24+f*.32)
 return {barAngle,bellows,forgeHeat,gateOpen:g,forgeBoost:f}
}

export const scollardTollSmithy={
 id:SCOLLARD_ID,size:'cluster',kind:'Corduroy toll-gate & Royal Mail smithy',on:'road',
 name:'Scollard Toll-Smithy',x:SCOLLARD_X,z:SCOLLARD_Z,yaw:0,r:44,view:420,
 text:'A timber counterweight toll-gate spanning a stretch of split-cedar corduroy planks on Highway 64, paired with a soot-darkened brick Royal Mail smithy and an oxblood clapboard gatehouse. Inside the open smithy bay a live coal forge and leather bellows keep iron sleigh-runners and freight-wagon tires tight for every mile between Noelville and the French River.',
 sight:[
  [-2,-15,16],[-7,1,13],[7,-1,12],[10,12,12],[-4,-7,12],[0,4,13]
 ],
 buildings:[
  {id:'mail-smithy',type:'smithy',custom:'scollard-mail-smithy',x:-7.5,z:1.5,a:0,name:'Forge de la Malle',paint:0x583c34,seed:461,open:true},
  {id:'toll-house',type:'house',custom:'scollard-toll-house',x:7.5,z:-0.5,a:-0.22,name:'Barrière de Scollard',paint:0x6e3a32,seed:462,open:true},
  {id:'cutter-shed',type:'barn',custom:'scollard-cutter-shed',x:10.5,z:12.5,a:-1.38,name:'Remise des Traîneaux',paint:0x655a4c,seed:463},
  {id:'privy',type:'privy',x:-17.5,z:13.0,a:1.57,name:'Toll-Gate Privy',paint:0x524c44,seed:464}
 ],
 props:[
  {id:'corduroy-toll-gate',type:'sawhorse',custom:'scollard-toll-gate',x:0,z:0,a:0,fixed:true},
  {id:'yard-cart',type:'cart',x:-14.5,z:-4.8,a:.38},
  {id:'yard-woodpile',type:'woodpile',x:-15.2,z:5.4,a:1.42},
  {id:'yard-grindstone',type:'grindstone',x:-1.6,z:1.2,a:-.45},
  {id:'toll-bench',type:'bench',x:5.2,z:-5.2,a:-.22},
  {id:'gate-lantern',type:'lantern',x:1.4,z:-11.4,a:0},
  {id:'smithy-lantern',type:'lantern',x:-2.4,z:-4.6,a:0}
 ],
 paths:[
  [-2.0,-14.8,-2.0,-6.2,3.4],
  [-2.0,-6.2,-7.5,-2.5,3.0],
  [-2.0,-6.2,6.8,-4.2,2.6],
  [-2.0,-6.2,7.2,10.2,2.6],
  [9.2,-14.8,7.2,-4.2,2.4]
 ],
 beasts:[
  {kind:'horse',x:1.8,z:10.4,n:1,a:-.65},
  {kind:'dog',x:4.4,z:-3.6,n:1},
  {kind:'hen',x:15.2,z:5.2,n:3}
 ],
 doings:[
  {id:'raise-toll-bar',do:'work',x:-2.0,z:-12.4,reach:5.6,sound:'bell',shared:true,flag:'scollard-raised-toll-bar',
   label:'Haul the counterweight rope to swing the Highway 64 toll-bar open',
   lines:[
    'You lean into the braided hemp pull-rope beside the south timber post. The stone-filled counterweight box drops with a solid thump, swinging the red-and-cream tamarack toll-bar high over the corduroy logs.',
    'The brass gate-bell gives two clear clangs down Highway 64, and Célina waves from the ledger window that the road to Monetville is clear. Gate lifts {all}.'
   ],
   evening:'The hanging brass signal lantern arcs upward in a warm amber curve as the striped toll-bar rises clear of the evening road.',
   rain:'Rainwater beads off the painted tamarack pole and darkens the split-cedar corduroy planks underfoot.'},
  {id:'pump-mail-forge',do:'work',x:-7.5,z:1.2,reach:3.6,sound:'clang',shared:true,flag:'scollard-pumped-forge',
   label:'Work Gaston’s leather forge bellows to flare the mail-smithy coals',
   lines:[
    'You lean smoothly onto the ash bellows handle. The double-chamber hide lung breathes a steady draught straight through the brick tuyere until the coke bed roars bright amber-white.',
    'Gaston lifts a glowing steel sleigh-runner off the hearth and rings three fast blows on his horned anvil, sending crisp golden sparks across the cinder floor. Forge heats {all}.'
   ],
   evening:'A sudden orange blast pours out of the open smithy archway, turning the cinder yard and rainwater puddles copper-bright in the dusk.'},
  {id:'take-mail-shoe',do:'take',x:-10.2,z:-3.2,reach:3.4,keep:'scollard-mail-horseshoe',flag:'scollard-took-shoe',
   label:'Pocket a hand-stamped Royal Mail horseshoe from Gaston’s cooling rack',
   lines:[
    'You lift a neat half-pound winter horseshoe off the cedar peg beside the smithy arch, stamped SCOLLARD R.M. along the toe with brass-headed frost calks.',
    'Gaston grins through a cloud of forge smoke: nail it points-up in any wheelhouse or saddlebag and your axles will never crack on corduroy.'
   ],
   again:['Only unfinished iron freight-shoes and cooling sleigh-runner straps hang along Gaston’s cedar wall rack.']},
  {id:'read-toll-board',do:'read',x:9.2,z:-12.2,reach:5.0,
   label:'Read the Scollard Corduroy Toll-Gate tariff & Royal Mail schedule',
   read:()=>[
    'Barrière et Forge de Scollard · Highway 64 Corduroy Toll-Gate',
    'Toll Tariff: Saddle Horse 2 cents · Cutter or Buggy 4 cents · Loaded Freight Team 8 cents · Royal Mail & Parish Doctor Free. Mail Smithy open dawn to dusk for iron tires, frost calks, and runner steel.'
   ],
   lines:['Painted in crisp black lettering on cream pine boards: four cents for a cutter, eight for freight teams, Royal Mail passes free on the chime of the gate-bell.']}
 ],
 finds:[
  {id:'smithy-oil-can',x:-5.4,z:-2.2,y:.9,label:'Check the brass spout oiler on Gaston’s cooling bench',text:'Three silver coins, a bottle of tempering oil, and a tin of axle grease.',give:{gold:3,oil:1,grease:1}},
  {id:'toll-satchel',x:6.2,z:-2.8,y:.8,label:'Inspect the waxed mail-pouch beside the toll-house steps',text:'Two warm bannocks and a cold bottle of spruce beer packed for the noon mail-driver.',give:{bannock:2,sprucebeer:1}},
  {id:'cutter-toolbox',x:7.8,z:11.6,y:.8,label:'Open the iron-bound tool chest in the Mail-Cutter Shed',text:'A forged iron bar and a jar of dark wheel-hub grease.',give:{bar:1,grease:1}}
 ],
 people:[
  {id:'gaston',name:'Gaston Deschamps',sex:'m',age:54,craft:'Royal Mail blacksmith',
   looks:'scorched heavy leather forge apron, soot-streaked wool sleeves rolled past muscular forearms, forged tongs at his hip, bright soot-rimmed grin',temper:'hearty',
   day:[[6,[-7.5,0.6],'hammers hot iron sleigh-runners at the smithy anvil'],[10,[-4.6,-5.8],'hammers loose wagon-tire bolts in the cinder yard'],[14,[-7.8,1.8],'hammers glowing frost calks beside the coal forge'],[19,[-6.4,-2.4],'banks the glowing mail-smithy coals for dusk']],
   lines:{
    hello:[
     'Whoa there, mind the cinder puddles by the archway! We just drew a twelve-foot steel runner off the coal bed and she is still singing hot.',
     'Every winter mail-cutter from Noelville down to French River wears Scollard iron on its ash runners. Corduroy logs eat cheap steel alive before January is out.',
     'Grab the ash bellows handle inside the brick arch if you want to see this coke hearth roar, or take one of my spare R.M. horseshoes off the peg outside.'
    ],
    again:[
     'Nothing smells finer on a cool Shield morning than coal smoke, hot iron, and damp cedar logs.',
     'You hear Célina’s gate-bell? Means another freight wagon just hit the corduroy planks with a rattling tire.'
    ],
    evening:['I keep the brick forge glowing low till nine in the evening so late mail-drivers can see the warm orange arch half a mile down Highway 64.'],
    rain:['A rainstorm keeps my slack-tub full without hauling a single bucket from the ditch. Just mind the steam when hot iron hits cold water!'],
    winter:['Winter is our busiest season. When the snow packs three feet deep over the corduroy, every Royal Mail cutter needs fresh steel runners before first light.'],
    known:['Fine steady hand on the hammer! That starboard mail-runner will glide clean across ten miles of crusted Nipissing snow without catching a single splinter.'],
    trouble:['Put that iron down before you knock over my quenching tub! Hot coal and loose tempers do not mix in a brick smithy.'],
    about:[
     'Célina Robillard has run the Scollard toll-gate ledger for nineteen years without losing a single mail-pouch or copper penny.',
     'Armel Savard can split a twelve-foot cedar corduroy pole so straight you could lay a carpenter’s level across the roadbed.'
    ]
   }},
  {id:'celina',name:'Célina Robillard',sex:'f',age:48,craft:'corduroy toll-keeper & postmistress',
   looks:'tidy navy serge coat, brass gate-whistle on a braided cord, waxed leather toll-satchel, crisp ink-stained fingers and quick observant eyes',temper:'brisk',
   day:[[6,'toll-house','squares the morning Highway 64 toll ledger'],[10,[-0.4,-11.2],'tallies Highway 64 corduroy toll chits'],[14,[6.2,-4.6],'tallies Royal Mail pouch seals on the porch'],[19,'toll-house','inks the evening toll receipts by lamp']],
   lines:{
    hello:[
     'Good day on Highway 64! Saddle horses pay two cents, cutters four, freight teams eight, and the Royal Mail rolls straight through on the chime of my brass bell.',
     'Give that counterweight hemp rope a firm pull beside the south post if you want to test the timber bar yourself. Balanced with four hundred pounds of Shield granite in the ballast box.',
     'Every coin collected at Scollard goes straight into Armel’s cedar corduroy logs and ditch culverts so spring mud never swallows the mail-wagon.'
    ],
    again:[
     'Fourteen freight wagons, two buggies, and the morning mail-driver before noon. Busy day on the south stretch.',
     'Stop by Gaston’s brick archway if your mount threw a shoe on the loose corduroy poles west of here.'
    ],
    evening:['Once twilight drops I light the brass signal lantern on the toll-bar tip and hang a second lamp at the porch corner so nobody rides into the timber arm.'],
    rain:['Rain is the whole reason we laid split cedar across this low stretch. Without corduroy logs, spring wagons used to sink right to their hubs here.'],
    winter:['In winter I raise the timber toll-bar high and tie it off till thaw, while the toll-house doubles as a warm stove-stop for frozen mail-couriers.'],
    known:['Always glad to see a friend of the south road! The gate-bar goes up free for anyone who helped Gaston re-shoe the Royal Mail cutter.'],
    trouble:['Keep your distance from my toll strongbox and mail-bags! Interference with Royal Mail draws the county magistrate fast.'],
    about:[
     'Gaston Deschamps forged every iron hinge-strap on my counterweight toll-gate out of salvaged locomotive tires.',
     'Armel Savard knows every soft clay pocket along six miles of Highway 64 by the thump of his boot heel.'
    ]
   }},
  {id:'armel',name:'Armel Savard',sex:'m',age:39,craft:'corduroy road-mender & wheelwright',
   looks:'mud-spattered lace-up logger boots, grey wool vest over flannel, broadaxe tucked cleanly in hand, cedar shavings dusting his cap',temper:'dry',
   day:[[6,[4.2,-11.4],'chops fresh split-cedar corduroy poles beside the road'],[10,[-8.6,-10.8],'hammers oak spikes into loose corduroy road planks'],[14,[6.6,9.2],'checks the iron-shod mail-cutter runners in the shed'],[19,[2.4,-7.2],'checks the roadside culvert lanterns at dusk']],
   lines:{
    hello:[
     'Watch your step on the wet cedar bark out there! We lay twenty-eight split logs tight shoulder-to-shoulder across this low muck so heavy wagons ride dry.',
     'People call a corduroy road bumpy until they see a freight team buried to its axles on plain clay. Cedar stays sound in wet ditches for twenty summers.',
     'Peek inside the open shed on the south side of the yard if you want to see our dark-green Royal Mail winter cutter up on shoeing blocks.'
    ],
    again:[
     'Split the cedar straight, lay the flat side up, and pack dark forge cinders from Gaston’s hearth between the seams. Best roadbed in Nipissing.',
     'Gaston says the starboard iron runner on the mail cutter still needs one more steel bar riveted home before autumn.'
    ],
    evening:['I walk the corduroy seams at dusk with a lantern to make sure no iron wagon-tire pried up an end spike during the afternoon rush.'],
    rain:['Good steady rain washes the loose cinders right down between the cedar poles and locks the whole corduroy apron tight as brickwork.'],
    winter:['Come November I stack dry split cedar inside the cutter shed so we have seasoned poles waiting the moment April breakup starts.'],
    known:['Clean ironwork on that cutter runner! She will track straight down the frozen road without skidding a single inch.'],
    trouble:['Steady on with that near my stacked cedar poles! I spent half the morning dressing those corduroy flats with a broadaxe.'],
    about:[
     'Gaston never lets a single wagon leave Scollard with a loose hub band.',
     'Célina can tell a freight wagon from the mail-buggy half a mile east purely by the rattle on the cedar logs.'
    ]
   }}
 ],
 jobs:[
  {id:'scollard-toll-smithy.runner-shoe',giver:'gaston',title:'Steel Runner for the Royal Mail Cutter',kind:'build',
   offer:'Winter is closer than folks think, and the starboard ash runner on our Royal Mail cutter sheared its front steel shoe on a frost-heaved corduroy log. Bring me a steel bar and help oil-temper and rivet the fresh runner band on the yard shoeing trestle, and I will pay fair gold plus bannock and spruce beer.',
   ask:'Help Gaston re-shoe the Royal Mail winter cutter runner',
   steps:[
    {do:'bring',good:'bar',n:1,to:'scollard-toll-smithy.gaston',
     text:'Gaston rings the steel bar against his horned anvil and nods with a grin. “Good dense stock. Meet me by the outdoor shoeing trestle with a bottle of tempering oil.”',
     log:'Brought a steel bar to Gaston Deschamps at Scollard Toll-Smithy.'},
    {do:'mend',good:{oil:1},at:'scollard-toll-smithy',x:-4.2,z:-6.6,label:'Temper and rivet the fresh steel runner shoe onto the Royal Mail trestle',
     text:'You swab dark tempering oil along the cherry-hot steel curve as Gaston drives four countersunk iron rivets flush into the steam-bent ash runner. White oil-steam curls up across the cinder yard.',
     log:'Tempered and riveted the starboard steel runner for the Scollard Royal Mail cutter.'}
   ],
   reward:{gold:26,bannock:2,sprucebeer:2},after:'A razor-true steel runner ready for ten winters of Highway 64 Royal Mail runs.'}
 ]
}
