export const order={
 id:'cutwardens',name:'Cutwardens',colour:'#efb666',mark:'sword',house:'Second Bell',
 directions:'Second Bell stands at the south end of Burritt Island. Take the east landing for Two Coats. The long slip faces west.',
 line:'Get the boat through. Get the last soul off the beach. Find out who opened the Cut.',
 ranks:[
  {name:'Spare Hand',need:0,gives:'A bunk by the drying stove'},
  {name:'Oar',need:4,gives:'A split brass ring for your shield'},
  {name:'Shield',need:8,gives:'Your shield on the wall of Second Bell'},
  {name:'Watch Lead',need:13,gives:'The right to call out the rescue boat'},
  {name:'Cutwarden',need:20,gives:'A hand of your choosing to sail with you'}
 ]
}
const fort='second-bell',coats=fort+'.coats',ladle=fort+'.ladle',thimble=fort+'.thimble',brass=fort+'.brass'
order.greetings={
 [coats]:['Spare Hand. Here, catch.','Oar. Take the dry side.','Shield. Good. Walk on my left.','Lead. Pick your crew.','Cutwarden. You count us in.'],
 [ladle]:['Spare Hand. One bowl.','Oar. Two helpings. You’ve earned them.','Shield. Bowl’s under the cloth.','Lead. Count the bowls, would you?','Cutwarden. I saved you the end.'],
 [thimble]:['Spare Hand! Up here. Here.','Oar! How many fingers? Right. Good eyes.','Shield! I can see mine from here. Can you?','Lead! One boat out. No, two.','Cutwarden! Your turn up here.'],
 'second-bell.rivet':['Spare Hand. Good. I need one.','Oar. Let me see that ring.','Shield. Mind the new edge.','Lead. I’ve oiled the pins.','Cutwarden. It held.'],
 [brass]:['Spare Hand. I remember that hand.','Oar. I’d pull beside you.','Shield. There’s room by me.','Lead. Where do you want me?','Cutwarden. Got both my sleeves this time.']
}
const ask=(who,text,log)=>({do:'ask',who,text,log})
const choose=(who,text,...options)=>({do:'choose',who,text,options})
const work=(before,...args)=>({...choose(...args),before})
const find=(at,x,z,label,text,log)=>({do:'find',at,x,z,r:3,label,text,log})
const act=[
 {id:'bell.coats',title:'Two Left Sleeves',kind:'rescue',giver:coats,
  rumour:'A rescue boat is upside down at the deep landing of Second Bell. Its lookout can’t swim.',
  offer:'My lookout’s under that boat. The men on the bank keep waving us off. I saw one draw a knife. Clear the path. Get in the water. Feel under the gunwale.',
  ask:'I’ll go down the steps.',
  steps:[
   {do:'clear',at:fort,x:0,z:-39,r:9,n:2,roster:['bandit','corsair'],who:'the two men above the deep landing',log:'One had a watch coat on inside out.'},
   {do:'reach',at:fort,x:-5,z:-74,r:3,depth:.5,
    ice:{do:'find',at:fort,x:0,z:-74,r:3,label:'Pull the two sleeves through the ice from the landing',log:'Two left sleeves sewn together. Thimble tied herself to a second swimmer.'},
    label:'Swim under the overturned boat north of the east pier. Duck below the gunwale.',log:'Thimble’s got an arm through each of two left sleeves. The coats hold a second head above water.'},
   choose(coats,'Two of them! Vak. Hold his neck. She’s sewn their coats together. Which do you want me to take?',
    {say:'Take the man. I’ll tow the boat in with Thimble.',end:'tow',log:'The cutter came in whole. Brass needs a long night by the stove.'},
    {say:'Cut the seam. We carry them both straight to the fire.',end:'warm',log:'Brass could speak before his coat was dry. He said they had already rung us safe.'}),
   ask(coats,'He’s breathing. She’s telling him how to do it. Good. Now I can sit down.','Two Coats has put fish aside for the survivors.')],
  changes:{rescued:true},reward:{gold:14,fish:2},after:'Two more places at the table. Thimble has kept the thread.'},
 {id:'bell.cuff',title:'Dry on the Inside',kind:'mystery',giver:thimble,
  offer:'Three bites. Two if he’s quick. Can you roast him a fish at the yard fire? I tried. I ate it. He won’t let go of that sleeve.',
  ask:'Keep him talking. I’ll get the fish.',
  steps:[
   {do:'bring',to:brass,good:'spitfish',text:'Steam rises off the cuff. A little brass disc falls into the bowl. “You see that hole? That’s what they punch when we come home.”',log:'Brass was marked safe before his boat left.'},
   choose(brass,'I had it in my sleeve when I went out. Who was it that knew I’d get home?',
    {say:'I’ll put it in the captain’s hands.',end:'lodge',then:[ask(ladle,'One disc. Two holes. Somebody had a practice on it. Leave it here.','Ladle put the tally in his apron.')]},
    {say:'Hold still. I’ll sew it back in.',end:'keep',then:[ask(thimble,'Silver thread? No. Black. Look, even I can’t see it.','Thimble hid the tally in the seam.')]})],
  reward:{gold:12,cloth:2},after:'A clean cuff hangs on the line. There is a hole in it the size of a coin.'},
 {id:'bell.sight',title:'The Crooked Pair',kind:'bandits',giver:ladle,
  offer:'Two boards out of plumb. My lookout says they’re quite straight. Up the east light with you. Take a sight. Then go and put a brace on the one that’s wrong.',
  ask:'Lend me the brace.',
  steps:[
   {do:'reach',at:fort,x:20,z:22,r:2,above:6,label:'Climb the lookout south of the long slip',give:{wood:1},log:'The sight is plumb. It must be the boards. Look for them at Range-Boards Point in the West Arm.'},
   {do:'clear',x:-28034,z:791,r:13,n:3,grade:3,roster:['archer','outrider','archer'],who:'the bowmen and their runner at Range-Boards Point',log:'The runner dropped a pot of wet white lead.'},
   {do:'mend',at:'range-boards-point',x:0,z:0,r:5,good:{wood:1},label:'Brace the foot of the range board',text:'A fresh cross on the back. A second one high above it. Seen from above, the marks point straight at the Cut.',log:'Somebody painted a bearing for a ship in the sky.'},
   ask(ladle,'White lead? Mind you wash before supper. Gets in under the nails.','Ladle knew what the paint was before I told him.')],
  reward:{gold:23,peg:4},together:{oil:1},after:'The boards stand true for boats again. Their backs still point at the Cut.'},
 {id:'bell.tongue',title:'A Bite out of Brass',kind:'rescue',giver:coats,
  offer:'A hook tore our keel at Submerged Crib Isle. There’s a boat on it now, cutting the line. They’ll come for you. Take a fighting ship. Bring me what’s on the other end.',
  ask:'I’ll dive off the south lip.',
  steps:[
   {do:'reach',x:-26753,z:3261,r:4,depth:1.35,
    ice:{do:'find',x:-26753,z:3241,r:4,label:'Haul the mooring line up the south bank of Submerged Crib Isle',log:'The line comes up through the ice. A bell tongue with cloth bound round one side.'},
    label:'Dive off the south lip of Submerged Crib Isle in West Bay',log:'A bell tongue. Cloth round one side to deaden the return stroke.'},
   {do:'clear',x:-26753,z:3375,r:190,ship:'schooner',ambush:true,
    ice:{do:'clear',x:-26753,z:3220,r:12,n:4,grade:2,roster:['corsair','bandit','archer','corsair'],who:'the crew of the icebound Hook Knife',log:'They had a long pole with a cutting blade on the end.'},
    who:'the Hook Knife',label:'Take the helm south of the crib. Board or sink the Hook Knife.',log:'The Hook Knife carried a cutting blade on a long pole.'},
   {do:'reach',at:fort,x:0,z:90,r:46,within:5400,label:'Head east to the long slip on Burritt Island’s west shore',log:'A hammer rang in the yard. One stroke. The whole watch came running.'},
   choose(coats,'See where it’s worn? One side’s had a hard life. Other side’s still got the maker’s spit on it.',
    {say:'Hang it in the yard. Let the crew learn the sound.',end:'yard',log:'The yard bell can now give a single clear note.'},
    {say:'Rivet it to my shield. I’ll carry the call.',end:'shield',log:'My shield can call a rescue boat.'}),
   ask(coats,'You’re an Oar now. Brass ring for the shield. Leave the gap. You’ll want somewhere to hook a wet thumb.','I earned the split ring of Second Bell.')],
  changes:{ring:true},reward:{gold:35,bar:2,oil:1},together:{cloth:2},after:'A brass ring hangs on your shield rack inside the gate.'},
 {id:'bell.sledge',title:'No Dogs on the Ice',kind:'hunt',giver:thimble,
  offer:'Saw a sledge from up there. No horse. Two men pulling it. Counted the tracks coming back. One long groove. Four paws. Go ask Hervé.',
  ask:'I’ll find the ice cutters.',
  steps:[
   ask('ice-cutters-shanty.herve','My brother follows the dog. I feel the chain drag. Then I feel my brother stop. Please go when it is dark.','Follow the drag marks to the Barrow-hound’s den.'),
   {do:'hunt',den:'barrowhound',x:-25436,z:-769,r:44,animal:'barrowhound',label:'Bring down the Barrow-hound at night. A lantern helps.',log:'The chain fell off the collar. It was tied to a bell clapper.'},
   find(null,-25430,-764,'Follow the chain to the buried runners','A bell-shaped hollow in the straw. A long groove going home. Wilfred had the sense to crawl under the sledge.','The brothers hauled a bell before the first snow.'),
   ask('ice-cutters-shanty.wilfred','Under the sledge, I feel one crack in the metal. I feel two notes. I am very still. There is no third. Ask Joy Bell why.','Wilfred drew the crack for Joy Bell.')],
  reward:{gold:29,pelt:1},after:'Both brothers are back by the fire. The sledge stays where it is.'},
 {id:'bell.glass',title:'The Little Hammer',kind:'mystery',giver:'bell.local',
  offer:'They want the price of a bell out of me for that crack. Hold your lamp behind this glass. When I tap it, watch the flame.',
  ask:'I’ve got a steady hand.',
  steps:[
   work('Put the handle at the top. Tell me when you can see through the weight.','bell.local','A flash. Then a smaller one. A little hammer inside the big one. That’s a clever way to tell a lie.',
    {say:'Hold the lantern high. Let the square see both shadows.',need:'lantern',end:'show',log:'Everybody knows how to fake the second stroke. So do the buyers.'},
    {say:'Shade the glass with my sleeve. Keep the trick for the hearing.',need:'lantern',end:'hide',log:'Joy wrapped the little hammer up for the hearing.'}),
   ask('bell.local','A bad bell keeps on ringing. This one stops dead. Ask the drummer at Tusk Water. He knows what a silence costs.','The hammer was fitted before the wreck.')],
  reward:{gold:19,oil:2},after:'Joy has taken the price of a new bell off her slate.'},
 {id:'bell.beat',title:'Who Pulled?',kind:'mystery',giver:'thorn.local',
  offer:'My hands keep going when I stop. Try my sticks. Two for the doors. Two for the boats. One for the line. Then wait. Don’t give them the last one.',
  ask:'Let me hear it.',
  steps:[
   work('Stand on my right. I can hear on that side.','thorn.local','Five. Then there’s a hole in it. That’s when somebody rang them safe. Thimble was up my mast. I had her boots either side of my head.',
    {say:'Come and tell the watch yourself.',end:'witness',log:'Jon Brack will speak for Thimble.'},
    {say:'Stay here. Lend us the drum with the marks on it.',end:'drum',log:'The drum will stand in for Jon Brack.'}),
   ask(thimble,'He remembers my boots? I lost one. I thought I’d dropped it in the lake. All this time I’ve kept the other.','The lookout was aloft when the bell rang. Who was left below?')],
  reward:{gold:26,cordial:1},after:'The late watch has moved along the bench to make room for Thimble.'}
]
const oss='west-arm-ferry.oss',dorn='big-cut.dorn',jeanne='chanter-reach.jeanne',tessik='veil.local',bram='cairn.market',rejean='pickerel-shoal-camp.rejean'
const camp=(x,z,who,roster,grade=3)=>({do:'clear',x,z,r:16,who,n:roster.length,roster,grade})
const sight=(x,z,label,log,extra={})=>({do:'reach',x,z,r:4,label,log,...extra})
const water=(x,z,depth,label,log,bank)=>sight(x,z,label,log,{depth,ice:bank})
const raid=(x,z,ship,who,label,ice,extra={})=>({do:'clear',x,z,r:205,ship,who,label,ice,...extra})
const remember=(step,id,end,other)=>({...step,ifDone:{id,end,other}})
act.push(
 {id:'bell.slack',title:'Across on the Slack',kind:'rescue',giver:oss,
  offer:'Til’s found a knot she knows in the rope they cut off that ship. She won’t get on the ferry. I said I’d walk her across. Stupid thing to say with a lake in the way.',
  ask:'I’ll go with her.',
  steps:[
   ask('west-arm-ferry.til','I can do the knot behind my back. That’s how they made us practise. Will you stand between me and the drum?','Til knows a hitch used to haul people up alive.'),
   {do:'escort',who:'west-arm-ferry.til',x:-33786,z:1390,r:8,ferry:true,label:'East slip at Ropers’ Landing. Take Til on the scow or row her over.',log:'When the rope went slack, she tied a watch hitch without looking down.'},
   choose(oss,'She came back on her own. Walked both ways up the deck. Now she wants to tell your people who taught her that knot.',
    {say:'There’s a bed for her at Second Bell.',end:'bed',log:'Til will tell the watch in person.',
     then:[ask(coats,'Til took the top bunk. Tied your shield up from there. Says she can take it down with her toes. I’d let her sleep, Shield.','Til hung my shield by the bell.')]},
    {say:'Keep her here. Send a length of rope.',end:'rope',log:'Oss sent the hitch instead of its maker.',
     then:[ask(coats,'Pull that end. Hard. See? Holds both our weights. I’m putting your shield up on Til’s rope. Welcome home, Shield.','Coats hung my shield on Til’s rope.')]})],
  reward:{gold:32,cloth:3},after:'A shield hangs under the bell on Til’s weaver’s knot.'},
 {id:'bell.bore',title:'A Hole through a Hole',kind:'bandits',giver:dorn,
  offer:'Three rows of holes I drilled. I’ll answer for every one. A fourth row and a keg of pitch turn up at Deadman Ferry Post, and now it’s my fire too? Get those men away from the ropes. Then fetch a light here at dusk.',
  ask:'I’ll take the post first.',
  steps:[
   camp(-34548,4048,'the men carrying pitch above Deadman Ferry Post',['bandit','archer','mauler']),
   camp(-34314,4284,'the fire party on the opposite bank',['corsair','archer','corsair']),
   sight(-35417,4963,'At dusk, hold a lantern behind the drill holes west of Dorn','The brass ring fits the notch. A flag seen through it would give the gunner his final aim.',{light:'dusk'}),
   ask(dorn,'A sight. Through two of my holes. Well. I know what I bored them for. I know that much.','Dorn’s bit cut cold stone. The burn came from overhead.')],
  reward:{gold:39,bar:2},after:'Dorn has set a plug in the sight. Nobody can use it again.'},
 {id:'bell.net',title:'The Third Mouth',kind:'dive',giver:jeanne,
  offer:'There’s a mouth at either end of a seine. So what’s been breathing through that little brass pipe in the middle? Follow the corks west. Mind your feet.',
  ask:'I’ll take a knife.',
  steps:[
   water(-33924,4824,1.15,'Dive by the brass pipe west of Chanter Reach','A basket under the lead line. The scratches are on the inside.',
    find(null,-33853,4844,'Draw in the lead line at the ice edge','A brass pipe leads into a basket lined with torn nails.','A basket hidden on the lead line.')),
   choose(jeanne,'That’s a hand span. Five little scratches. Now you can keep the basket as it is, or I can make you a sling you can lift a man in.',
    {say:'Leave the knots. I want them seen at the hearing.',end:'basket',log:'Jeanne kept the basket whole.'},
    {say:'Give me the sling. The next one comes up easy.',end:'sling',log:'Jeanne cut the lead out and put a loop at each end.'})],
  reward:{gold:29,oil:3},after:'Jeanne has set a float at the torn end of the net.'},
 {id:'bell.shell',title:'Stay by the Shell',kind:'hunt',giver:tessik,
  offer:'Small feet in the punt. The shell rises. The punt drifts out empty. We count the children here. All safe. Someone stays out there to cut the line.',
  ask:'I’ll get the punt clear.',
  steps:[
   {do:'hunt',animal:'vesksnapper',den:'vesksnapper',x:-29760,z:360,r:78,label:'West of Reed-Hold, guard the bite. Strike beside the shell.',log:'The punt drifted free.',
    ice:camp(-28706,706,'the men dragging the punt onto the bank',['archer','outrider','corsair']),
    taken:camp(-28706,706,'the men stripping the abandoned punt',['bandit','bandit','archer'])},
   remember(ask(tessik,'We lift him by the elbows. Slowly. His hand stays on the punt. Under it, he says. Read under it.','A relief roster scratched into the wood.'),'bell.net','sling',
    ask(tessik,'The sling holds. His head rests in the soft part. He says there are names under the punt.','Jeanne’s sling brought the last hand in unhurt.')),
   ask(tessik,'Seventeen names. One hand signs them all safe. He signs with his left.','Ladle signed for an entire crew.')],
  reward:{gold:45,salve:2},after:'The children are back on the bank. A grown hand holds the line.'},
 {id:'bell.weight',title:'A Hand Short',kind:'trial',giver:bram,
  offer:'Six pounds in the pan. Five on the ticket. The boy who weighed it is hiding his right hand under his apron. We still take a hand for short weight. Come here.',
  ask:'Put your six on the left.',
  steps:[
   work('Hook, shackle, pin. Put two in the other pan. When it balances, press the pan down.','cairn.market','Hear that? Paper. In my six-pound weight. Give us a nail. I’ll have it open in a tick.',
    {say:'Keep the order sealed for the hearing.',end:'sealed',log:'The strip ordered a bearing and an all-clear.'},
    {say:'Take it straight to Lark. Print every word.',end:'print',log:'The order went up on the wall under the boy’s name.',then:[ask('cairn.local','Two hundred copies. No charge. Tell the boy I need both his hands to hang them.','The raiders will know we have the order.')]})],
  reward:{gold:33,peg:5},after:'The apprentice has his hand out for his wages.'},
 {id:'bell.oarlocks',title:'Forty Empty Oarlocks',kind:'bandits',giver:rejean,
  offer:'I feel our own boat come. I call. The boat passes close. There is no one at the oars. There are many feet below. They take the hands from our nets.',
  ask:'I’ll go north and board her.',
  steps:[
   raid(-26315,1590,'brig','the Empty Bench','Board the Empty Bench north of Pickerel Shoal Camp. A sinking loses the net.',
    camp(-26305,1906,'the false oarsmen in their winter camp',['archer','corsair','outrider','bandit']),{prize:true,ambush:true}),
   choose(rejean,'The pins slide out. All the loops lift at once. I put my hand in one. It fits my wrist.',
    {say:'Take the pilot in. He can show us how it works.',end:'pilot',log:'The pilot will face the watch.'},
    {say:'Trade him his boat for a way into the island.',end:'pass',log:'The pilot gave us the shoal approach.'}),
   ask(brass,'Watch Lead. That’s you. See the boat off the slip? I’ve taken the tiller. Give me a wave when you want us. Whole arm, please. I can’t count fingers at that distance.','Brass took the tiller of the rescue boat. I give the signals.')],
  reward:{gold:54,bar:3},after:'Second Bell has put a rescue boat in your fleet. Her captain takes your signals.'},
 {id:'bell.line',title:'Still on the Line',kind:'trial',giver:thimble,
  offer:'I had the whole belly of that ship above me. Nothing underneath. Nothing! Unless you can hang a net off the far side and keep it there. Come to the slip.',
  ask:'We’ll try it with wet rope.',
  steps:[
   sightAtSlip(),
   remember(ask(brass,'I’d know that knot blind. That’s where my arm went. Up the far side. We hung there till the doors opened.','Brass was in the net before the launches came down.'),'bell.slack','bed',
    ask(brass,'Til, keep that end still. There. My hand was just where yours is. On the far side, till the doors opened.','Til and Brass put the relief crew on the far side of the ship.')),
   work('Wind until the knots come level. Stop there. If you go past, we lose the lot.',thimble,'Seventeen! Every one behind the keel. From my perch? Not a boot. Do I go back up there now?',
    {say:'Take the lookout. Call down what you hear.',end:'lookout',log:'Thimble is watching both approaches.'},
    {say:'Sit with the witnesses. Listen to every word.',end:'bench',log:'Thimble will hear the evidence herself.'})],
  reward:{gold:40,cloth:4},after:'The net hangs in the yard. The bottom is worn through at seventeen pairs of heels.'}
)
function sightAtSlip(){
 return {do:'reach',at:fort,x:0,z:78,r:5,label:'Run the lifting line out along the long slip',log:'The knots line up with the loops from the oarlocks.'}
}

const sola='lamp.local',giles='elm.local',isle='watch-store',bess=isle+'.bess',rivet=fort+'.rivet'
const shore=(x,z,who,roster)=>({...camp(x,z,who,roster,4),at:fort,r:10})
const gateGuard=camp(-22455,2271,'the boom guard on the beach',['musketeer','vanguard','corsair'],4)
const launch=raid(-22455,2510,'heron','the blue launch','Board the blue launch. The hands are locked below.',gateGuard,{prize:true,ambush:true})
const chair=sight(20,22,'Climb back to the chair south of the long slip','Through the sights the two drill holes are one.',{at:fort,r:2,above:6})
const station=(at,x,z,label,step)=>({...step,at,x,z,r:3,label})
act.push(
 {id:'bell.lamps',title:'Downwind of the Lamps',kind:'mystery',giver:sola,
  offer:'I owe my tender one night’s pay. His wife won’t take it. Says that makes it his last. Go up the steps when the lamps are lit. He left one shutter open.',
  ask:'I’ll take a lantern up.',
  steps:[
   sight(-20469,-7973,'At night, climb the steps at Stone Keel with your lantern lit','A thumb-wide slit in a blackened chimney.',{light:'night',above:2.4}),
   find(null,-20469,-7973,'Turn the shutter downwind','The light slides down the steps. For a moment one of the treads is thin enough to read through.','The shutter picked out a loose tread.'),
   find(null,-20469,-8003,'Lift the bright tread','There’s a pay sheet inside. Seventeen wet thumbprints in a row. Under the last, a note. “Paid in full. Took the price of one penknife off my own.”','The sheet is dated two days after the Cut broke.'),
   ask(sola,'That’s his thumb. There’s the little nick. And that’s Ladle’s hand at the foot. I’ll pay him when I see him. I’ll tell his wife that.','The entire relief crew lived long enough to draw pay from Ladle.')],
  reward:{gold:36,oil:3},after:'The tender’s pay stays in the box. His lamp burns all night.'},
 {id:'bell.blue',title:'A Strip of Blue',kind:'trial',giver:giles,
  offer:'They hang my pilot at dawn. He says the man who paid for his knife knows what he cut. I’ve let out his cuffs three times to keep him here. Give me a hand.',
  ask:'Show me where to start.',
  steps:[
   work('Start at the loose end. Pick the stitches out in order. I’ll hold the cloth.',giles,'Blue inside the seam. Same twist as your net. He says the grey hood dipped a flag, and he cut all seventeen down into the boat. Will you put your name by his?',
    {say:'Put me down for him. He can steer us in.',end:'surety',log:'The pilot goes free on my word.'},
    {say:'Leave him with his escort. I need his bearing.',end:'escort',log:'The pilot gave me his bearing through the bars.'}),
   remember(ask(giles,'You gave Ladle the disc? Ask for it back. The point of that very knife’ll fit the short hole.','The knife can make a safe mark.'),'bell.cuff','keep',
    ask(giles,'Slip it out of the cuff. There. Tip of the knife goes right through the second hole. Try it the other way up. Won’t go.','The punch went in from the left.'))],
  reward:{gold:37,cloth:3},after:'Giles cuts the blue into strips. There’ll be no hanging today.'},
 {id:'bell.store',title:'The Fort with No Land Gate',kind:'rescue',giver:coats,
  offer:'They’ve rounded up the hands who saw that flag. Got them in a store on an island. No gate on the land side. We can break the boom. Or creep along it in the dark.',
  ask:'Get the rescue boat out.',
  steps:[
   remember(ask(coats,'No pilot. Good thing you got his bearing. I’ll mark the post for you.','The post marks the end of the shoal.'),'bell.blue','surety',
    ask(coats,'He’s taken the tiller. He wants you to know he can swim. Why would he tell me that?','The pilot knows where to put us ashore.')),
   choose(coats,'How do you want to go in?',
    {say:'By the shoal. After dark.',then:[sight(0,57,'Light a lantern at the shoal post after dark','The boom guard let us past on one low light.',{at:isle,light:'night'})]},
    {say:'Board the guard boat and cut the boom.',then:[raid(-22455,2645,'scow','the Lock Bar','Board the Lock Bar south of the boom.',gateGuard,{prize:true,ambush:true})]}),
   remember(camp(-22455,2244,'the gaolers at the store',['archer','captain','archer','bandit'],4),'bell.oarlocks','pass',
    camp(-22455,2244,'the gaolers behind the blind corner',['captain','bandit','archer'],4)),
   remember(find(isle,-7,-7,'Try the door of the lockup','Boots scrape the floor inside. On the far side of the yard a man drops a roll of paper into the coals.','The hands are still inside.'),'bell.weight','print',launch),
   station(isle,0,-2,'Signal the rescue boat',choose(null,'A rope comes snaking over the rail. The pilot’s roll is beginning to curl in the heat. Who takes which end?',
    {say:'Get the hands clear myself. Send the crew for the roll.',end:'hands',then:[find(isle,0,33,'Lead the hands through the gate','One man counts you twice. He says it’s better than the other way round. The crew bring half a page.','All hands off. The bottom of the order burnt away.')]},
    {say:'Send the boat for the hands. I’ll get the order.',end:'orders',then:[find(isle,6,-5,'Hook the roll out of the fire','A corner flakes away. The mark of the grey hood is clear. The crew bring the last man on a shutter.','The pilot was to wait for the flag, then let the hands down.')]}))],
  changes:{released:true},reward:{gold:64,salve:3},together:{bar:3},after:'Bess Fry has the gate. The relief hands are ready to run home.'},
 {id:'bell.last',title:'One for the Last Boat',kind:'bandits',giver:bess,
  offer:'They’ve put all the fast men in the first boat. Always do. My brother’s got one oar and a shovel. Draw them off him, will you? He’s had enough of that net.',
  ask:'I’ll take the stern. Give him my spare oar.',
  steps:[
   raid(11720,-5310,'brig','the Needle','Bring a Fleet escort east to the waters west of Burritt Island. Draw the Needle off the last boat.',
    camp(-22456,2195,'the runners on the north bank',['outrider','bandit','outrider'],4),{convoy:true,ambush:true}),
   remember(sight(12450,-5370,'Lead the pursuit under the yard bell’s call','One stroke from Second Bell. A boat in watch colours turns across our wake.',{r:175}),'bell.tongue','shield',
    sight(11800,-5320,'Answer the last boat with the striker on your shield','One stroke against the shield. Another boat is already pulling hard for us.',{r:170})),
   raid(12750,-5450,'brig','the Long Hook','Keep a Fleet escort close. Fight the Long Hook on the homeward leg.',
    shore(0,43,'the hook men at the ice edge',['mauler','corsair','archer']),{convoy:true,ambush:true}),
   sight(0,89,'Bring the tow alongside at Second Bell','Ladle is in the bows with the line round his waist.',{r:35,at:fort}),
   choose(ladle,'One end to you. One round me. Where do you want me?',
    {say:'Come aboard. Just us two.',end:'aboard',then:[ask(ladle,'He said, ‘Give me the bearing. Then ring them safe, or I cut the rope.’ I gave him the approach. I rang twice. I’ve had seventeen good reasons. I’m down to one bad one.','Ladle confessed in private.')]},
    {say:'Stay on the tow. Say it where they can hear.',end:'tow',then:[ask(ladle,'You there at the back. Listen. He said, ‘Give me the bearing. Then ring them safe, or I cut the rope.’ I did both. That girl never touched the bell.','Every hand on the tow heard Ladle clear Thimble.')]})],
  reward:{gold:65,bar:4},together:{salve:2},after:'The last boat came in first. Bess has her shovel back.'},
 {id:'bell.chair',title:'The View from the Chair',kind:'bandits',giver:thimble,
  offer:'Two wakes. No, three. One’s ours. The others want the hands in the mess. Get down there! I’ll clear the benches.',
  ask:'I’ll hold the slips.',
  steps:[
   shore(0,-41,'the first landing party',['archer','corsair','mauler','bandit']),
   remember(shore(0,15,'the second party inside the gate',['vanguard','archer','duelist','captain']),'bell.line','lookout',
    shore(0,42,'the second boat caught on the bank',['corsair','mauler','archer'])),
   chair,
   station(fort,20,22,'Set the sights on the chair',work('Set one sight on the boards and one on the holes. Pull the lever.',null,'The two holes meet. One tug gives two notes. The new handle is on the left. The end is chipped to the shape of a knife point.',
    {say:'Take the grip down to Rivet.',end:'grip',then:[ask(rivet,'He broke three of my punches learning to use the wrong hand. Made his own in the end. That’s the fourth.','Ladle used his left hand to mark the tally.')]},
    {say:'Bring Thimble up to try it.',end:'chair',then:[ask(thimble,'Sit here. See? Both boards. Both holes. Here’s the handle. Wrong side for me. Right side for him. I was twenty feet above his head.','Ladle could sight the Cut and strike twice without rising.')]}))],
  changes:{hearing:true},reward:{gold:68,peg:5},after:'The chair is roped off for the hearing. The watch has the stairs.'},
 {id:'bell.bowl',title:'The Bowl Left Over',kind:'mystery',giver:coats,
  offer:'Get them seated before he brings the soup. Let him tell it once. Then we eat.',
  ask:'I’ll take the end of the bench.',
  steps:[
   remember(ask(brass,'I’ll sit on the end. If he sees the chip on my bowl he might remember who I am.','Brass took the end seat.'),'bell.coats','warm',
    ask(brass,'You cut that seam to get me warm. I could talk before he got the soup on. He knew I was alive.','Brass spoke to Ladle on his first night home.')),
   remember(ask(thimble,'Listen. Five marks. Then you wait. Jon put his fingers in those dents every time he played. Both my boots were above him.','The marks on the drum put Thimble up the mast.'),'bell.beat','witness',
    ask(thimble,'Jon stood up. Stood right up on the bench to show them where my feet were. He brought my boot.','Jon testified for Thimble.')),
   remember(ask(rivet,'Joy kept the little hammer wrapped. Same file cuts on both. Both fitted before the wreck.','Joy’s hammer proved the bell could lie.'),'bell.glass','show',
    ask(rivet,'Half the square saw two shadows in that glass. I had six of them at my door this morning wanting a bell just like it.','The square saw the return hammer.')),
   remember(ask(coats,'Read what’s left. The grey hood took the sight through Dorn’s holes. Raised the flag. Then the shot.','The grey hood ordered the strike.'),'bell.store','orders',
    ask(coats,'His mark. His orders. Grey hood took the sight through Dorn’s holes himself. Flag up. Shot. Then down for the net.','The order puts the flag in the officer’s hand.')),
   remember(ask(ladle,'I told you alone. Now I’ll tell her. I rang them safe as the first boats came out. They asked if it was you. I let them ask.','Ladle admitted he let Thimble take the blame.'),'bell.last','tow',
    ask(ladle,'You heard me on the tow. There’s one thing more. They asked if it was Thimble. I could have stopped that with one word.','Ladle answered for his silence.')),
   find(fort,-5.8,-4.5,'Pass up the chipped bowl','Ladle fills it to the nick. He walks the length of the bench with it. Brass stands up. For a long time the two of them hold the bowl. Then Ladle lets go.','Ladle served Brass the last bowl.'),
   ask(brass,'It’s gone cold. I don’t care.','Brass is home.'),
   choose(coats,'Thimble’s clear. Grey hood gave the order. Ladle gave him the way in and rang us safe. What do we do with him?',
    {say:'Give him an oar. The hands he saved give the orders.',end:'oars',log:'Ladle pulls the last oar under Brass.'},
    {say:'Take his ring. He’s off the watch.',end:'removed',log:'Ladle has a place at supper and none on watch.'}),
   choose(coats,'Cutwarden. Two hands asked to sail with you. They’ve each packed a bag. Pick one before they eat both lunches.',
    {say:'Ned Tallow. I want a ferry hand on the ropes.',log:'Ned offered to serve as bosun.'},
    {say:'Alba Pike. We need a healer aboard.',log:'Alba offered her services aboard.'})],
  changes:{heard:true,linger:120},reward:{gold:80,food:4},after:'Thimble’s name is clean. The last bowl has a man to lift it.'},
 {id:'bell.answer',title:'Wait for the Second Voice',kind:'rescue',giver:rivet,
  offer:'I’ve got a bell for the other gate. No one sitting in a chair can pull both ropes. Help me hang it. We’ll put a man over the side tonight and see who comes.',
  ask:'I’ll take the new hand out.',
  steps:[
   {...ask(rivet,'Two pegs. Knock them in against each other. Take a light. He’ll be hard to see in the dark.','Rivet supplied the fixings.'),give:{peg:2}},
   {do:'mend',at:fort,x:0,z:24,r:4,good:{peg:2},label:'Peg the answering bell to the long slip gate',text:'The new bell sings a little higher than the old one.',log:'Two bells, a court apart.'},
   sight(0,81,'After dark, light your lantern on the long slip','The swimmer is waving us away. There’s a dog on his shoulders.',{light:'night',at:fort}),
   {...water(4,88,.5,'Take the dog first. Duck under his paws.','The dog climbs the ladder without help. The man needs both hands.',find(fort,0,88,'Lift the dog up through the ice','Four paws on the boards. Two hands on the bottom rung.','The dog went first.')),at:fort},
   sight(0,22,'Ring once at the long slip gate','One note. The dog sits down.',{at:fort,relay:true}),
   sight(0,-23,'Answer at the landing gate within a minute','A lower note comes back. The very last swimmer is home.',{at:fort,within:60,relay:true}),
   choose(coats,'We got him. Dog too. Who keeps the other rope?',
    {say:'The families ashore. They’ll know who’s missing.',end:'shore',log:'The shore families wait for every boat.'},
    {say:'The crews. Last one in gets to pull it.',end:'boats',log:'The last crew answers the shore.'})],
  reward:{gold:72,oil:4},together:{cloth:3},after:'One bell asks. A different bell answers. Nobody goes in for supper until both have sounded.'}
)

export const quests=act.map((j,i)=>({...j,order:order.id,rank:i<4?1:i<8?2:i<13?3:i<20?4:5,requires:i?[act[i-1].id]:[]}))

// Town officers keep their ordinary rounds. A patrol pays out of the
// local purse when you report back. Only the house keeps the rank roll.
const bounty=(port,title,offer,steps,turnIn,reward)=>({
 id:'patrol.'+port,giver:port+'.court',board:'Cutwarden patrol',kind:'bandits',
 title,offer,ask:'I’ll take this patrol.',steps,turnIn,reward,after:'The warrant has come down from the board.'
})
export const contacts=[
 bounty('crown','The Keys on the String',
  'I counted the keys twice. All here. Yet somebody gets into the grain boats every night. Catch the little boat under the wall. I want what’s in her fire bucket.',
  [raid(32974,-7855,'swift','the Night Porter','Board the Night Porter outside High-Anchor. Keep her afloat.',
   camp(33284,-9138,'the men lifting sacks off the sledges',['bandit','duelist','archer'],2),{prize:true})],
  'Wax. Every tooth of every key. And there’s my thumb. He took the moulds while I was holding them.',{gold:31,food:2}),
 bounty('elm','A Warrant for the Horse',
  'The patrol went to serve a warrant. The horse came back wearing it. Get my men off that road. Keep the warrant clean if you can.',
  [camp(-13229,1450,'the men who jumped the road patrol',['archer','outrider','bandit'],2),
   find(null,-13229,1450,'Cut the patrol loose','Two officers tied to the same stump. Each has a free hand. Both have been trying to undo their own knot.','The officers walked home together.')],
  'I shall send the horse next time. It knows its way back.',{gold:26,salve:1}),
 bounty('saint','White Across the Water',
  'We hang a sheet for the sick boat. Someone’s hung one on a raider. There are people standing on the pier with their children wrapped up, waiting to be taken across.',
  [raid(-7175,-12672,'heron','the White Sheet','Intercept the false sick boat beyond the gate.',
   camp(-5676,-12796,'the false bearers with their white sledges',['corsair','mauler','bandit'],2))],
  'The real boat’s in. Will you hold this corner? I’m cutting the sheet into bandages. We’ll use green from now on.',{gold:30,cloth:2}),
 bounty('salt','The Salt Road',
  'They let the loaded carts through. It’s the empty ones they stop. I sent my own carter out to see why. Bring him home.',
  [camp(-2771,-9382,'the men turning the empty carts',['vanguard','bandit','bandit'],2),
   find(null,-2771,-9382,'Lift the false floor of the cart','The carter is alive under the boards. Beside him are six purses. Each bears the name of a different driver.','The robbers waited for the drivers to be paid.')],
  'Six purses. Six drivers. I’ll do the paying here, at the end of the road.',{gold:25,food:3}),
 bounty('pine','A Bird with Three Notes',
  'Our patrol uses the call of a thrush. Exactly three notes, since the spring I joined. Yesterday a fourth brought every archer out of the trees. The woodcutters are still up there.',
  [camp(28019,12867,'the bowmen calling down the cutters',['archer','archer','duelist'],2)],
  'I heard the fourth note just now. A thrush. The one behind my window. I think we shall try a little less precision.',{gold:27,wood:3}),
 bounty('lamp','Two Lights Too Many',
  'Four lamps out on the lake. I pay for two. The other two are drawing heavy boats onto the teeth. Take that lighter before I have to count heads.',
  [raid(-20936,-8504,'scow','the Wick','Sink or board the lighter carrying the false lamps.',
   camp(-20836,-7489,'the wreckers hauling lamps up the bank',['archer','corsair','mauler'],3))],
  'Two left. Both mine. I’ve sent the bill for the oil to the men who bought the wrecks.',{gold:34,oil:2}),
 bounty('kiln','Wet Mittens',
  'They took the boy’s mitts. He walked back with his hands under his arms. Go break up that camp. I’ll sit with him.',
  [camp(-16,2050,'the thieves who took the kiln boy’s mitts',['mauler','outrider','corsair'],3),
   find(null,-16,2050,'Check the line by the fire','Six pairs. Every pair has a boy’s name sewn in the thumb.','Six apprentices have been paying toll.')],
  'Six? Fetch the other five. No, wait. I’ll go. He wants you to see him bend his fingers.',{gold:30,cloth:2})
]
