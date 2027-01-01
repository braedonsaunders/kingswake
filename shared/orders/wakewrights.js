import {pine,punt,redBoat,sundayJobs,ironFace,testBoat} from '../longSlip.js'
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

// II · A boat is a very bad barrel
const pierre='cedar-slip.pierre',mairi='cedar-slip.mairi'
const post=(x,z,label,text,extra)=>find(yard,x,z,label,text,{floor:1.1,...extra})
const tackle=(x,z,label,text,extra)=>find(yard,x,z,label,text,{floor:-1.2,...extra})
const trace=(id,station,label,log,winter)=>season(reach(null,0,0,label,log,{trace:id,station,r:station==='hook'?24:station==='board'?42:37}),winter)
const guard=(x,z,who)=>({...wreckers(x,z,who,3),log:'The shore watch left their iron hot and their dinner cold.'})
const rig=(x,z,label,text,pattern)=>find(null,x,z,label,text,{rig:pattern,r:4})
const judge=(label,text,extra)=>find(yard,testBoat.x,testBoat.z,label,text,{floor:testBoat.y,r:1.55,...extra})
// Along Silt-Fang's jetty. The crew can finish hauling off this edge
// even if the ice goes out on the day they sign back in.
const ashore=(n,label,text)=>find(null,16777.54+n*1.973,4121.27-n*3.48,label,text,{r:2.6,gaff:n+1})
act.push(
 {title:'The wrong end goes up',kind:'build',giver:pierre,
  offer:'Take a corner of this. No, the heavy end. I want the Lady over on one cheek and I want that lovely new transom back in the air. Mairi won’t give me another.',
  ask:'Which side do we want dry?',
  steps:[
   {...ask(mairi,'The west side. Put the ballast in the east basket. I’ve left you a strip of my apron for the seam.','Careen the Lady on her crib.'),ifDone:{id:'cedar-slip.oakum-fetch',other:ask(mairi,'That gum and canvas you brought me? I saved a fistful in a jam pot. Same trick again. Get the ballast east.','Mairi saved some of my canvas.')}},
   find('cedar-slip',2.7,-3,'Shift the iron pigs into the east basket','Four pigs and a chipped kettle. The kettle goes on last.',{r:1.8}),
   season(find('cedar-slip',4.8,-1,'Haul down the masthead on the windlass','The west strakes come up dry. The pad has a dark thumb at either end.'),
    find('cedar-slip',4.8,-1,'Turn the two screw jacks beneath the frozen crib','The west strakes come up dry. Only the ends of the pad are wet.')),
   find('cedar-slip',-2.6,-5,'Drive Mairi’s cloth under the raised bilge','The seam takes half a twist. My hand fits between the hull and the middle of the pad.',{r:1.7}),
   decide(pierre,'The new pad’s four feet long. Two inches of it doing the work. How would you bed a boat of your own?',
    say('Steam wide ash to fit.','ash','The wide ash will take a permanent bend.'),
    say('Sacks. Stuff them with the shavings.','sacks','Shake the sacks out between boats.')),
   post(24,62,'Fit the beds on the members’ carriage','The east capstan hauls your anchored ship onto the blocks. The other handle lets her down.'),
   ask(doss,'That’s your berth. Bring her in from the south. Loam’s asking for a lamp he can see from underneath. I’d go and ask him why.','Loam wants to see a loaded sling.')],
  reward:{gold:37,cloth:2},after:'Your berth is on the east quay. Anchor off the gate and use the capstan on foot.'},
 {title:'Look where the dark goes',kind:'rescue',giver:loam,
  offer:'Wick carries a cage with one bar missing. You see the dark go round. That would show me a turn in a rope, three fathoms down. Go after dusk. Follow the wake. All those other lights are for the likes of you.',
  ask:'If she’s gone?',steps:[
   ask(loam,'Take a print off a wreck. If you’ve already had her, bring out the old drawing. In winter they work her spare on the bank. Mind the men who work it.','A prize already won or a surviving wreck will give me the same pattern.'),
   trace('night','trail','After dusk, sail through Wick’s wake between Still Water and Narrow Port','Only one light trails white water.',
    guard(-17930,424,'the wreckers at the hauled light boat')),
   trace('night','hook','Close astern of Wick and catch the trailing line','A missing bar makes a long dark beat between two short ones.',
    rig(-17930,424,'Spin the spare shutter over the test hole','The dark patch hangs a moment over the ice.','night')),
   post(-7.7,21,'Fit the measured shutter to the test lamp','One black strand winds round the white. The sling turns a full twist on the last pull.'),
   decide(loam,'Three fathoms. That’s how far I followed my own thumb before I worked out which end was turning. Who needs the light?',
    say('Hang it low, where you work.','low','A hooded lamp under the lifting eye.'),
    say('High, where the winch hand can stop the turn.','high','A signal for the winch hand.')),
   ask(tova,'Keep your thumb still. There. What you want is a joint that turns. I can make you one. Bring me a stone with a pull to it.','Tova needs iron from the Flank.')],
  reward:{gold:55,oil:4},after:'Wick’s cage is drawn. Tova has a needle on a thread.'},
 {title:'A little iron horse',kind:'build',giver:tova,
  offer:'Father calls this sort of swivel a horse. He likes a little one to turn over in his hands. Take the needle up to Iron Flank. Split the stone it bows to. If it’s worked out, use the loose iron by the hole.',
  ask:'I’ll take the needle.',steps:[
   reach(null,ironFace.x,ironFace.z,'Split the marked dark rock with a pick at Iron Flank Dig','The needle hangs sideways from its thread.',{split:true,foot:true,r:4}),
   season(ask('kiln.market','Put your stone in with ours. Hold that handle. When the red goes out you let go.','Two kinds of iron in the Ash Isle furnace.'),
    ask('kiln.market','Leave the sledge by the door. Warm your sand or we’ll be picking iron out of the rafters.','The sand is hot enough for the pour.')),
   {do:'bring',to:'kiln.market',goods:{ore:2},log:'Two cheeks poured in the same heat.'},
   find(yard,-5.6,-10.35,'Knock the little casting out of the sand','A pair of wide feet, a pin and two little cheeks.'),
   post(-6.7,22,'Wind the sling and try the little swivel','One foot, then the other. The horse walks all the way to the end of the bench.'),
   decide(tova,'Father knows what I’ve done every day. I take him the little one and he tells me where the big one’s going to break. Shall I carry this one home?',
    say('Wrap it. I’ll carry it for you.','home','A walking horse in Tova’s pocket.'),
    say('Give him the end of the bench. We could all use that lesson.','seat','Tova has a second seat and a low vice.')),
   ask(doss,'Have you seen the little horse go? Nearly walked into the fire. There’s a man out by the Broken Keel sells fire by the bucket. I want his bucket.','Doss needs a scoop that works from a burning deck.')],
  reward:{gold:49,bar:2},after:'The swivel turns under load. Doss has a use for a fire raft.'},
 {title:'A fire with a handle',kind:'rescue',giver:doss,
  offer:'Old Kiln can throw a whole pot of burning pitch from a moving raft. I’d like to throw water as far. Cross his drift at the Broken Keel. Get the pumps going before you turn in.',
  ask:'The lip of the scoop?',steps:[
   trace('match','trail','Cross the pitch trail astern of the Slow Match by the Broken Keel','The pots leave a clear lane right under the throwing arm.',
    guard(18092,4911,'Kiln’s watch at the frozen intake')),
   trace('match','wash','Order Carpenters to pump, then run up the flank of the Slow Match','A sheet of water puts out the trough. A crooked lip throws it clear.',
    rig(18092,4911,'Break the ice and flood the fuse trough on the raft','The water runs over a crooked red lip.','match')),
   post(-8.8,21,'Throw a full wash into the hanging hull','The lifting eye tears out. The skiff drops six inches onto its safety rope.'),
   decide(doss,'We can get the water in all right. You should have seen Loam get out. I’ve got a length of copper left. Where do you want it?',
    say('Send the first clean wash to the fish well.','well','A clean feed to the live well.'),
    say('Bend a hood over the caulking hearth.','hood','A copper hood over the hot pitch.')),
   ask(loam,'Five inches. I measured. Come to Silt-Fang. Give them two knocks and a little one. My aunt’s boat went down with the other half of that sling.','Loam’s kin kept the other half.')],
  reward:{gold:67,tools:2},after:'The scoop is drawn. Listen for the keel knocks at Silt-Fang.'},
 {title:'Two knocks, then one',kind:'rescue',giver:loam,
  offer:'Auntie’s line is still round the ribs. Tie it to something little enough to turn. Two knocks for a visitor and a little one for me. When she answers, get down there quick.',
  ask:'How deep?',steps:[
   season(reach(null,16875,4110,'Bring a skiff to the answering buoy east of Silt-Fang','Two knocks. A little knock. Something knocks back.',{skiff:true,r:6}),
    ashore(0,'Knock twice on the ice, wait, then knock once','Three knocks answer from under the road.')),
   season(reach(null,16875,4110,'Go over the side and dive to the carved boats','A dozen little boats knocking against the ribs.',{depth:3.5,r:4}),
    ashore(1,'Fish the string of boats up with a gaff','A dozen boats cut from scraps of wood.')),
   season(reach(null,16880,4110,'Unhook the sling four metres down before the skiff goes under','Each little hull is split at the same rib.',{depth:4,r:3.5,within:15}),
    ashore(2,'Take the strain on the gaff and haul the sling through','Every model split at the same rib.')),
   season(reach(null,16880,4114,'Surface on the free end of the sling','The buoy rolls over. The line goes slack.',{surface:true,r:5,within:14}),
    ashore(3,'Pin the free end with an ice chisel','The last little hull has a pair of oars.')),
   decide(loam,'Six and a half. Each family made one when their boat broke. That last little one with the oars is Kee’s. How much of this do we put on the wall?',
    say('All of them. And the names.','names','The models hang in the loft in order of loss.'),
    say('Give them back. Keep tracings.','traces','Only the shapes stay in the loft.')),
   ask(may,'I can make the wages if we sell one winch. I need the speed of the drum on the Widow. Take something soft to press against the teeth.','May’s buyer wants the fast gear.')],
  reward:{gold:62,cloth:3},after:'May has one summer’s wages left.'},
 {title:'Thirty seconds of slack',kind:'rescue',giver:may,
  offer:'Crow pays out the chain and lets you cross it. Then she winds. Thirty seconds. Get aboard while it’s slack. Take a print in lead or turn over the prize. Don’t put a finger between the teeth.',
  ask:'What does she wind in?',steps:[
   trace('queen','trail','Cross the slack chain astern of Crow’s Widow on the eastern run','The big drum starts to turn back.',
    guard(26922,-3322,'the Widow’s shore watch')),
   trace('queen','board','Board Crow’s flagship and reach midships in 30 seconds, or defeat her for the print','A second row of teeth. Fast enough to crush a prize against the rail.',
    rig(26922,-3322,'Press lead into both rows of the shore windlass','The little teeth turn the drum twice as fast.','queen')),
   tackle(-17,62,'Mesh the new drum with Sunday’s west winch','The slow teeth take the load. The fast ones would take the boat through the wall.'),
   decide(may,'My buyer wants the little teeth. I said I’d ask. It’s the difference between wages and an empty yard.',
    say('Put a removable pin through the fast gear.','pin','Only the keeper of the pin can shift up.'),
    say('File them off. Leave the slow gear.','file','One speed and a pocketful of filings.')),
   ask(doss,'You can cut a mark on a paying boat now. Start with ours. Leave your knife by the proof tank. I’ll fetch the barrels.','Doss means to test the lift.')],
  reward:{gold:81,bar:3},after:'Designer. Cut a hull rune at the shipyard or on your own blocks.'},
 {title:'Stand in the little boat',kind:'build',giver:doss,
  offer:'Six barrels. The weight of a boat full of lake. Count them in, cut Tell in the beam and wind till the six cuts shine. Then get in the little boat with Mother.',
  ask:'Shall I fetch your saw?',steps:[
   season(tackle(-17.2,73,'Roll six water barrels into the proof frame','Six full barrels, evenly spaced.'),
    tackle(-17.2,73,'Open the hot return and roll in the six barrels','The ice clears from the glass. Six barrels in the frame.')),
   tackle(-17.2,76,'Cut Tell across the six bearing faces','The cuts are dark. They will shine where the wood takes the load.'),
   tackle(-17.2,73,'Crank the proof weight clear of the bed','Six marks, all the same colour. Kee puts her oars across her knees.'),
   judge('Step into the red boat and shift one barrel aft','One white rib. The ropes bear on two inches of wood. The rest of the boat is trying to fall through.'),
   {...decide(null,'Kee hands you the saw by the blade. The crosshead cost more than the kitchen. The water is rising over her boots.',
    say('Saw through the crosshead.','cut','The beam breaks clean across. The boat settles on the bed.',[tackle(-17.2,76,'Cut upwards through the loaded timber','There is an older cut beside mine. Exactly the same angle.')]),
    say('Open the slow drain. Keep bailing, Kee.','drain','The water runs out through my apron.',[tackle(-17.2,73,'Ease the drain open while Kee bails','A blue apron sucked flat over a drain. A dry pair of boots.')])),
    at:yard,x:testBoat.x,z:testBoat.z,r:1.55,floor:testBoat.y,label:'Take Doss’s saw or open the drain'},
   ask(doss,'I bought her a bigger boat. She sold it the next morning. Go on. Ask her why.','Doss stopped the first lift herself.'),
   ask(kee,'I could get it down the beach. Easy. Now tell me how I get it back up.','Kee hauls her own boat up the beach.'),
   ask(doss,'A boat is a very bad barrel. That was my mistake. Nine years and you’re the first one I let stand in it with her. Look at Pipet’s legs. How does he keep the straps from cutting in?','The answer might be on Pipet’s stilts.')],
  reward:{gold:74,peg:8},after:'The proof failed. The boat survived. Look for a softer way to carry her.'}
)
export const quests=act.map((j,i)=>({...j,id:sundayJobs[i],order:order.id,rank:i<4?1:i<8?2:i<13?3:4,requires:i?[sundayJobs[i-1]]:[],changes:{sunday:i+1}}))
