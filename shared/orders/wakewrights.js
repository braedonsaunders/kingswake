import {pine,punt,redBoat,slipJobs} from '../longSlip.js'
import {portFinds} from '../dives.js'
export const order={
 id:'wakewrights',name:'Wakewrights',colour:'#dfcba2',mark:'hammer',house:'The Long Slip',
 line:'Lift a keel from a wreck. Take the lines off a prize ship. Build something the lake has never seen.',
 ranks:[
  {name:'Apprentice',need:0,gives:'A bench in the loft'},
  {name:'Caulker',need:4,gives:'A sailcloth apron',keep:'sunday-apron'},
  {name:'Framer',need:8,gives:'A private slip'},
  {name:'Designer',need:13,gives:'The right to cut hull runes'},
  {name:'Wakewright',need:20,gives:'A shipwright for your crew'}
 ]
}

const yard='long-slip',point='pinebar-point',ferry='strait-ferry'
const kee=yard+'.kee',doss=yard+'.doss',loam=yard+'.loam',tova=yard+'.tova',may=yard+'.may',pipet=yard+'.pipet'
const mikko=point+'.mikko',duncan=point+'.duncan',nora=ferry+'.nora'
order.greetings={
 [kee]:['Apprentice. Hold this.','Caulker. Sit on the dry side.','Framer. You take the bow.','Designer. Have you got a pencil?','Wakewright. What day can you spare?'],
 [doss]:['Apprentice. Watch my thumb.','Caulker. How does she ride?','Framer. Sight down the edge.','Designer. I need a second eye.','Wakewright. Your yard.'],
 [loam]:['Apprentice! Air first.','Caulker. I found your leak.','Framer. Nice curve.','Designer. Can we have a hatch down here?','Wakewright. Come down for a bit.'],
 [tova]:['Apprentice. Mind the sand.','Caulker. I kept you a pin.','Framer. Good knees.','Designer. In iron?','Wakewright. Father sends his best.'],
 [may]:['Apprentice. Sign here.','Caulker. Paid up.','Framer. Your berth is clear.','Designer. How much?','Wakewright. I kept the first receipt.'],
 [pipet]:['Apprentice! Here’s the chalk.','Caulker. Dry feet?','Framer. Look up.','Designer. Show me.','Wakewright! We got the lines right.']
}
const ask=(who,text,log)=>({do:'ask',who,text,log})
const decide=(who,text,...options)=>({do:'choose',who,text,options})
const say=(say,end,log,then)=>({say,end,log,then})
const find=(at,x,z,label,text,extra)=>({do:'find',at,x,z,r:2.4,label,text,log:text,...extra})
const reach=(at,x,z,label,log,extra)=>({do:'reach',at,x,z,r:2.5,label,log,...extra})
const season=(summer,ice)=>({...summer,ice})
const chest=portFinds.find(o=>o.id==='drift')
const wreckers=(x,z,who,n)=>({do:'clear',x,z,who,n,r:14,grade:2,roster:['corsair','archer','bandit'],log:'The wreckers had a list of people who had paid for a lift. Every one had a boat under sixteen feet.'})
const mark=ask(mikko,'Your two battens held. See how dry the sawdust is under them? Move your lamp one plank over.','My old repair is sound.')
const act=[
 {title:'A penny short',kind:'build',giver:kee,
  rumour:'At the Long Slip they’re building a ship for a woman who already has a boat.',
  offer:'Doss owes me a penny. Ask her what day I can spare my boat and she’ll tell you. Take the red one down between the chains. Out on the wet boards, across the gate and down under the nose. Mind my oars.',
  ask:'What day can you spare the boat?',
  steps:[
   ask(kee,'Sunday.','Kee can spare the boat on Sunday.'),
   season(find(yard,5,33,'Untie Kee’s red skiff','Bow out. The oars have been sawn down to fit the short reach of her arms.',{launch:redBoat}),
    find(yard,5,33,'Set the red skiff on her runners','Grease on two ash shoes. A rope round the nose.')),
   season(reach(yard,8,81,'Take the red oars and row south between the chains','The penny is under the thwart.',{row:redBoat,r:3.8}),
    reach(yard,5,81,'Skate the red skiff down the low walk between the chains','A penny jumps out from under the thwart.',{foot:true})),
   find(yard,5,87,'Step onto the wet boards and belay the bow','One old penny, worn almost through. An even smaller one stamped beside it.'),
   find(yard,-8.4,84,'Bed the forefoot on its block','The hollow will take two pennies. The wood all round it bears the print of a thumb.',{floor:-1.2}),
   decide(kee,'She told the joke again, did she? Nine years I’ve had a penny off her for it. Here. Where’s yours going?',
    say('In the hollow with yours.','bed','Two pennies under the forefoot.'),
    say('By the door. A penny to tap for luck.','door','A penny at thumb height on the loft door.')),
   ask(kee,'Every last boat on the lake paid in. Mine was first. Go ask Loam where the first lot of timber went.','Loam went down with the test frame.')],
  reward:{gold:12,peg:2},after:'The forefoot is on its block. Loam is drying out at the Long Slip.'},
 {title:'The saw is still in it',kind:'rescue',giver:loam,
  offer:'Six metres. That’s the funny bit. Six metres down and she still had her hand on my saw. Get under the south gate, cut my buoy loose and come up through the square before that chain comes round.',
  ask:'What was she cutting?',
  steps:[
   season(reach(yard,-6,104,'Dive two metres below the south ladder','A trail of bubbles leads under the broken test frame.',{depth:2}),
    find(yard,-6,99.4,'Read the bubbles at the first saw cut','A chain moves under the ice. The bubbles turn west.')),
   season(reach(yard,-12,105,'Duck three metres and cut the buoy free','The buoy leaps up. The saw teeth point up too.',{depth:3,within:14}),
    find(yard,-14,97,'Follow the bubbles west and free the buoy with a hook','The buoy leaps up. The teeth point up too.')),
   season(reach(yard,-17,102,'Surface through the missing square by the second ladder','The chain bites a deep white groove where my head was.',{surface:true,within:12}),
    find(yard,-19,99.4,'Catch the saw through the second hole','The chain slams across the hole as the hook comes free.')),
   decide(loam,'From underneath. Hard way to saw a beam. A sound one, too. You can see the iron where she cut across a bolt.',
    say('Raise the cut end. Pipet can measure it.','loft','Pipet has the cut face in the loft.'),
    say('Leave it for the next diver to hold.','grip','The cut timber makes a good grip below the square.')),
   ask(loam,'The saw came up with a strip of blue cloth. Mikko used the same stuff for the roof at Pinebar Point. Ask him which boat he took it off.','A blue thread still winds round a tooth.')],
  reward:{gold:23,oil:2},after:'The saw is back on its peg. Find Mikko at Pinebar Point.'},
 {title:'A boat turned inside out',kind:'build',giver:mikko,
  offer:'Last hour of daylight and I can still see a star in the roof. Get inside the Mary Bell with a lantern. Duncan will give you rain. I’d like to sleep through the next lot.',
  ask:'I’ll go in under the keel.',
  steps:[
   {...ask(mikko,'Stand under the keel. When Duncan empties the pail, look where the light runs.','Test the upturned schooner.'),ifDone:{id:point+'.ice-house-repair',other:mark}},
   season(reach(point,0,-3,'Hold a lit lantern inside the Mary Bell','One thread of light runs away across the planks.',{lamp:true,r:1.7,inside:true}),
    reach(point,0,-3,'Hold the lantern under the new icicles','Hot water from the kettle leaves a row of little teeth.',{lamp:true,r:1.7,inside:true})),
   ask(duncan,'I poured it up by the stern. Came through there, did it? Push this in from the top. Don’t pull out the blue till you’ve got it started.','Duncan gave me oakum and a caulking iron.'),
   find(point,0,-4,'Climb the staging and drive the oakum from above','The cloth comes out in a single length. A torn sash. One penny a boat, stitched in white.',{floor:6.65,r:2}),
   decide(mikko,'I tied that round my Sunday coat the day we paid in. Then my roof went. You can see which I needed more.',
    say('I’ll pin it above the loft doors.','loft','The old blue sash goes above the loft doors.'),
    say('I’ll mend it for your Sunday coat.','coat','Mikko wore his sash home.')),
   ask(mikko,'Tell Nora she can have her pail back. She’s got a whole lake coming in through the bottom of a punt.','Nora keeps the toll at Narrows Scow Landing.')],
  reward:{gold:20,cloth:2},after:'The ice stays dry. Nora needs her chain cleared at Narrows Scow Landing.'},
 {title:'Take her by the nose',kind:'rescue',giver:nora,
  offer:'My ferry chain’s got a boat on it. That’s the wrong way round. Get into her in the lee of the scow. Bail till the bow lifts. Then take the tow west before the chain comes back.',
  ask:'I’ll take your pail.',
  steps:[
   season(find(ferry,0,102,'Slip the punt’s painter free','Water up to the seats. A length of Sunday’s keel is bolted under the stern.',{launch:punt}),
    find(ferry,0,102,'Chop the chain free of the frozen runner','There’s a piece of Sunday’s keel bolted to the runner.')),
   season(reach(ferry,-2.55,102,'Board the punt west of the pier and bail her dry','The bow lifts. The stern stays down.',{row:punt,bail:true,r:5}),
    find(ferry,0,96,'Take three turns round the lower capstan','The runner starts to move.')),
   season(reach(ferry,-25,111,'Row west on the tow before the chain swings back','The keel clears the ferry.',{row:punt,r:5,within:32}),
    reach(ferry,0,88,'Haul back to the shore capstan','The runner comes clear of the ice.',{foot:true,within:36})),
   decide(nora,'Now we know why the wreckers were letting her sink. How do you want her home?',
    say('Round the long way. You lead.','escort','Nora set out with the ferry hands.',[
     reach(ferry,30,47,'Follow the ferry hands around the bluff','We got past the first watch.',{foot:true,r:10}),
     wreckers(4076,2680,'the rear guard above the landing',1)]),
    say('Through the short cut. I’ll draw them off.','short','The wreckers came after me.',[wreckers(3810,2570,'the wreckers at the short cut',3)])),
   find(yard,-8.5,43,'Fit the recovered stern length','The bolt holes meet. It was cut away to hold a punt under.',{floor:-1.2}),
   ask(tova,'Caulker. I made you a little iron for the apron pocket. The big one is in the other pocket. Pipet wants a word.','My apron holds two irons.')],
  reward:{gold:34,bar:2},after:'The stern is home. Pipet has a pattern for a grown knee.'},
 {title:'The bent tree',kind:'build',giver:pipet,
  offer:'You can saw a knee out of a straight tree. Hit it here, it splits. Find me a tree that grew round the corner. There’s one above the sand at Pinebar. The nest’s on the east side.',
  ask:'Give me the pattern.',
  steps:[
   find(null,pine.x,pine.z,'Face west at the old white pine and match the grain','The fork follows the chalk exactly. There’s a smaller fork inside it.',{pattern:true,r:3}),
   season(reach(null,pine.x,pine.z,'Fell the marked pine westward with your axe','The little fork is a perfect copy.',{fell:true,r:5}),
    reach(null,pine.x,pine.z,'Fell the marked pine west onto the snow','The little fork is a perfect copy.',{fell:true,r:5})),
   season(find(null,pine.x-2.3,pine.z,'Lift the matching half from the saw bed','One elbow for Sunday and one small enough to hold in your hand.',{r:3}),
    find(null,pine.x-2.3,pine.z,'Skid the knee down the snow on the saved half','A little elbow rides down on the big one.',{r:3})),
   decide(tova,'Father will want to feel it. Kee could use it for a rail, though. She won’t tell you she needs one.',
    say('Take him the little one.','father','Tova wrapped the little knee in her apron.'),
    say('Fit it where Kee steps out.','rail','A rail at the reach of Kee’s hand.')),
   find(yard,-8.5,85,'Seat the big knee against the forefoot','A long curl of grain turns up into the stem.',{floor:-1.2}),
   ask(pipet,'I drew round the little one first. Look at the back of the pattern. May wants you to find the rest of this house.','A blue door sketched on the back of a pattern.')],
  reward:{gold:27,wood:3},after:'The knee fits. May Wicklow has a house to raise.'},
 {title:'A house under the buoy',kind:'rescue',giver:may,
  offer:'A houseboat went down at Lungehold. We’ve got the family. I want their share back. Blue door under the buoy, chest under the door. Pass a line through the mooring ring. Keep the receipt if the dues are out.',
  ask:'I’ll take a turn round the ring.',
  steps:[
   season(reach(null,chest.x,chest.z,'Dive for the shipwright’s chest at Lungehold. Open it or find the empty ring.','Nine years of children’s heights on the back of a blue door.',{depth:2.25,dues:true,r:2}),
    find(null,-34104.92,-3088.92,'Pull the receipt and blue door edgewise through the saw cut','Nine years of children’s heights on the back of the door. The receipt bears their mark.',{r:8})),
   season(reach(null,chest.x+3,chest.z+3,'Bring the line up on the far side of the mooring ring','Two hooks catch the tow.',{surface:true,r:4}),
    find(null,-34104.92,-3088.92,'Belay the door to the roof sledge','Two sets of tracks follow the runners.',{r:8})),
   wreckers(-34620,-3570,'the two wreck thieves above the west shore',2),
   decide(may,'The littlest one’s grown three inches since they sank. She asked me to put her mark on. Where do we hang it?',
    say('Keep it for Sunday’s sleeping room.','cabin','The family will have a door aboard.'),
    say('Hinge it into a screen for the family.','screen','The family can take the screen ashore.')),
   ask(may,'Doss wants the keel laid before I count the timber. I know what a lift like that will fetch. I have an offer in my pocket.','May knows a buyer.')],
  reward:{gold:42,cloth:3},after:'The blue door is safe. Doss is waiting by the blocks.'},
 {title:'The short red line',kind:'build',giver:doss,
  offer:'Here. Drawknife. May’s coming to count and I need that scarf shut. Take the winch. If there’s another hand, put them on the sling. If it’s just you, drop the pawl. It’ll hold.',
  ask:'Show me the joint.',
  steps:[
   season(find(yard,-17,62,'Wind the west drum and pin it','The ends draw together. The pawl catches. A friend can take the yellow sling across the keel.',{floor:-1.2,drum:true}),
    find(yard,-17,62,'Thaw the scarf over the coals and pin the drum','The steam clears. The pawl holds. A friend can take the yellow sling across the keel.',{floor:-1.2,drum:true})),
   find(yard,-7.8,62,'Set the yellow sling east of the keel','The joint closes. The winch hand can now drive the peg.',{floor:-1.2,hand:true,r:2.5}),
   find(yard,-12,62,'Drive the oak peg through the scarf','The first three frames go up together.',{floor:-1.2}),
   reach(yard,-10,33,'Climb either outside stair and sight along the joint from the gallery','A second little hull in red chalk inside the big one. It ends halfway through a frame.',{floor:7.4,foot:true}),
   decide(pipet,'I never drew that red line. Put your hands here and here. That’s how far apart the ropes were. Now look where Kee’s boat stops.',
    say('Lift the line onto sailcloth.','cloth','I kept the short red line on a length of cloth.'),
    say('Cut it into the gallery handrail.','cut','The joint is marked on the handrail.')),
   ask(doss,'What day can you spare the boat? Sunday. What do you do on Sundays? Bail. Don’t tell her the last bit. She still thinks I pay her for the first.','Doss put another penny aside for her mother.')],
  reward:{gold:46,peg:6},after:'The stem stands. On the gallery a little red hull lies inside Sunday.'}
]
export const quests=act.map((j,i)=>({...j,id:slipJobs[i],order:order.id,rank:i<4?1:2,requires:i?[slipJobs[i-1]]:[],changes:{sunday:i+1}}))
