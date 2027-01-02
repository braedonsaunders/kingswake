import {powderName} from './settle/powder.js'

// These are regular harbour contacts. Their jobs go through the same journal,
// partner, conversation and saved choice paths as the other town jobs.
export const keelJob='powder.keel'
export const proofJob='elm.proof'
export const keelHulls={'First Shilling':'trader',Bubbles:'mackinaw','Long Spoon':'scow'}
export const hands={
 rusk:{name:'Rusk Halfpenny',title:'Master shipwright',people:'orc',as:'deckhand',at:[-48,7,-2.76],lines:{
  hello:['Hold this end. Higher. There, now we can talk.'],
  again:['On the block, please. I’ve only got the two feet.'],
  evening:['See the little sparks on the lake? Fish turning in the lamplight. Gave me a fright my first night.'],
  rain:['Water on the wrong side of the ship already.'],winter:['Build her on runners. Come spring the lake does the launching for us.','In deep winter the spruce road starts at the foot of the slip. Three huts on the way to Pickerel Shoal.'],
  known:['You can tell your own ship by the way she knocks.'],trouble:['Somebody’s been laying out keels with a clothesline.'],
  about:['Half a penny a nail when I started. I made the mistake of asking for a raise. Now they call me Master Halfpenny.']}},
 leth:{name:'Leth of the Fork',title:'Oak seller',people:'elf',as:'elder',at:[1.8,-32.4,Math.PI],lines:{
  hello:['I sell trees. I wish you’d ask me about the one you’re buying.'],
  again:['The one with the fork is spoken for.'],evening:['Time to cover the ends. They split in the night air.'],
  rain:['That one smells of the river again.'],winter:['I can bring the long ones across now. Two teams to a tree.'],
  known:['I kept the bit with your mark on it.'],trouble:['They paid by the foot. They took the whole bend out of the river.'],
  about:['We left one fork standing. My sister has a swing in it. She comes up every hundred years or so.']}},
 thaw:{name:'Thaw Underfoot',title:'Runner bender',people:'vesk',as:'goodwife',at:[42,56,0],lines:{
  hello:['Walk in the sawdust. I want to see which foot you favour.'],
  again:['The left, was it?'],evening:['Hear them curling up as they cool?'],
  rain:['There goes my nice clean floor.'],winter:['On a cold day I can tell who’s coming by the cut they leave in the ice.'],
  known:['I kept your last pair. My boy’s grown into them.'],trouble:['We’ve a pile of left runners. Come and have a look.'],
  about:['The first mill cut timber. The second made shoes. We put the two together and got a boat you can wear.']}},
 fleck:{name:'Fleck Larch',title:'Icewright',people:'dwarf',as:'smith',at:[-82.6,8.5,2.1],lines:{
  hello:['Mind the wing. Good. Now mind the other wing.'],
  again:['Come to give us a push?'],evening:['I hang a lamp off each end. Keeps the drunks upright.'],
  rain:['There’s a hole in the sky right over my collar.'],winter:['A man went by standing on one runner. I’d like a word with him about the other two.'],
  known:['Go on. Have a sit.'],trouble:['I need a hand over at the bending mill.'],
  about:['My mother was the first to put a sail on a sled here. Took the washing clear across the bay. We still get the odd sock back.']}},
 silt:{port:'elm',name:'Silt Under Glass',title:'Powder miller',people:'vesk',as:'goodwife',at:[-58,23,0],lines:{
  hello:['Boots up. Both. Well, one at a time if you must.'],
  again:['Still no nails. Good.'],evening:['Give your lamp to the boy at the line. You’ll get the same one back if you’re quick.'],
  rain:['Listen. I can hear every little hole in the roof.'],winter:['Put your hands in my pockets. I’ve got hot stones.'],
  known:['You may wear my good boots.'],trouble:['A dry floor. That used to be my idea of a good morning.'],
  about:['I was the small one. They sent me under the floor to find the leaks. Now I’m the big one and I still go.']}},
 tern:{port:'elm',name:'Tern Brasscap',title:'Powder master',people:'dwarf',as:'smith',at:[-72,10,1.95],lines:{
  hello:['Ten and four. You’ll hear us.'],again:['The far end, if you please. I keep this ear for company.'],
  evening:['No more firing today, except for a first proof.'],rain:['A good day to count your leaks.'],
  winter:['See that white streak? Our ball made a fine long slide of it.'],
  known:['Just the once for luck, mind.'],trouble:['The gulls won’t shift till I fire. Then they come right back.'],
  about:['My daughter made this cap. I said brass was too dear. She cast it out of all my old buttons.']}},
 vale:{name:'Vale Gittins',title:'Wharf clerk',people:'human',as:'clerk',at:[-13,4,.3],lines:{
  hello:['Arriving or leaving? I’ve a different pen for each.'],again:['You’re in here somewhere.'],
  evening:['My brother counts them out. I count them in. I stay up later.'],rain:['A moment while I blot this.'],
  winter:['Two horses, six men and a ship came in by road this morning.'],
  known:['I could write your name with either hand now.'],trouble:['Somebody’s still drawing wages on a ship that burnt.'],
  about:['I’ve never been out past the stakes. They did ask once. I had to stay and write down that they’d gone.']}},
 nel:{name:'Nel Wicker',title:'Dinner cook',people:'human',as:'crone',at:[11.3,4,-.3],lines:{
  hello:['A bowl for you? Pass the rest down.'],again:['You came in at the right door this time.'],
  evening:['Mind the bench. There’s a man asleep under it.'],rain:['Hang that up over the tub.'],
  winter:['You can bring the dogs in. Wipe their feet.'],
  known:['I’ve saved you the heel.'],trouble:['Somebody took my good spoon out to the mill.'],
  about:['I used to cook for one ship. Then the men got married and brought their mothers round to show me how.']}}
}
export function hand(port,role){
 const o=Object.hasOwn(hands,role)&&hands[role]
 return o&&(o.port||'powder')===port?o:null
}
export const slip={x:-62,z:28.5,w:12,d:29,high:2.8,low:.65}
export const slipHeight=z=>slip.high+(slip.low-slip.high)*(z-14)/slip.d
// The sloping quay under the bench rises away from the lake. The rail
// between the two high posts holds the stock clear of the wet boards.
export const shed={x:-72,z:5,half:3.22,back:-2.38,front:1.32}
export const gun={x:-76,y:1.7,z:11}
export const outrigger={x:-87.5,y:2.8,z:11.25,w:7,d:5.2}
// The west arm of the quay stands off the old inn. Leave the loading
// berth at -39 and the west pier entirely clear of the range and mills.
export function proofWharf({deck,lot,plot,contact,quay}){
 deck('quay',-58,48,8,0,quay).innerQuay=true
 deck('quay',-75,14,15,8,quay)
 deck('quay',-58,8,16,8,quay).innerQuay=true
 deck('quay',-58,18,30,16,quay)
 for(const [x,z] of [[-36,1],[-47,7],[-65,1],[-60,12],[-66,17],[-50,17],[-81,13]])
  lot('lamp',x,z,quay,.25,.25,0,{waterGlass:true})
 for(const [x,z] of [[-43,1.5],[-46,1.5],[-79,4]])lot('cargo',x,z,quay,2.8,1.42)
 lot('powderWork',gun.x,gun.z,quay,2.1,3.6,0,{work:'gun'})
 // A roofed mill with a wide doorway facing the land. The water wheel
 // turns beyond the sill. Both benches can be used from the central aisle.
 lot('powderWork',-58,24,quay,14,10,Math.PI,{work:'mill'},false)
 plot(-64,18.45,.26,.26,true)
 plot(-58,28.85,14,.3,true)
 for(const f of [-1,1]){
  plot(-58+f*6.85,24,.3,10,true)
  plot(-58+f*4.5,19.15,5,.3,true)
 }
 lot('powderWork',-54,23,quay,1.9,1.45,0,{work:'press'})
 lot('powderWork',-62,23,quay,1.65,1.3,0,{work:'vat'})
 for(const [role,o] of Object.entries(hands))if(o.port==='elm')contact(role,...o.at).onWatch=true
}
export function powderWork({walk,lot,plot,contact,level}){
 for(const [role,o] of Object.entries(hands))if(!o.port)contact(role,...o.at).onWatch=true
 const {x,z,w,d,low,high}=slip
 walk(x,z,w,d,low,{end:high,kind:'slip'})
 // Two open walks beside a fixed cradle. Nothing crosses the head of the slip.
 plot(x,z,6.7,23,true)
 for(const f of [-1,1])plot(x+f*5.85,z,.3,d,true)
 lot('powderWork',x,z,0,w,d,0,{work:'stocks'},false)
 lot('powderWork',outrigger.x,outrigger.z,outrigger.y,outrigger.w,outrigger.d,0,{work:'cradle'})
 lot('powderWork',46,56,1.75,1.9,1.45,0,{work:'bend'})
 lot('powderWork',38.6,56,1.75,1.65,1.3,0,{work:'steam'})
 lot('powderWork',shed.x,shed.z,level(shed.x,shed.z),2,1.2,0,{work:'bench'})
 plot(shed.x-1.23,shed.z,.46,.42,true)
 for(const f of [-1,1])plot(shed.x+f*shed.half,shed.z+shed.front,.24,.24,true)
 plot(shed.x,shed.z+shed.back,shed.half*2+.24,.36,true)
}

const who=role=>(hands[role].port||'powder')+'.'+role
const ask=(role,text,log)=>({do:'ask',who:who(role),text,log})
const choose=(role,text,...options)=>({do:'choose',who:who(role),text,options})
const work=(x,z,label,text,extra)=>({do:'find',site:'powder.work',local:[x,z],label,text,log:text,r:2.1,...extra})
const mill=(x,z,label,text,extra)=>work(x,z,label,text,{site:'elm.work',...extra})
const strike=(z,label,text,stage)=>work(-57.8,z,label,text,{stage,personal:true,...(stage===2?{work:'keelPins'}:{})})
// Keep the old oak choice, branch lengths and naming slots. A crew
// midway down the slip on an older lake resumes on the same block.
const lesson={
 id:keelJob,personal:true,title:'The first shilling',kind:'build',giver:who('rusk'),
 rumour:'Rusk teaches tier four ships and the Wind-Cutter at '+powderName+'. Turn left off the pier.',
 offer:'One shilling under the mast. That’s all I charge. Half the tree goes under your feet in summer. I want you to see where the other half goes in winter. Ask Leth for a length of oak.',
 ask:'Which oak do I need?',
 steps:[
  choose('leth','I’ve dipped both sticks in the cup. Blow down the red oak and look at the bubbles. The white one won’t give you a single one. Which will you put against the lake?',
   {say:'White below water. Red for the deck.',log:'White oak keeps water out. Take the offcut to Thaw on the long mill walk.'},
   {say:'Red below. It’s the longer timber.',log:'Leth handed me the leaking stick.',then:[
    ask('leth','Blow again. Now imagine the lake blowing back. Take the white one. Thaw wants the offcut out at the mills.','White below, red above. Thaw will take the offcut.')]}),
  ask('thaw','Take that curled bit. Soak the end in the tub, then draw it round the form. Nobody wants the part that turns up. Funny thing. It’s the first bit you need on ice.','Bend a runner at the mills before laying the keel.'),
  work(38.6,54.8,'Soak the end of the oak runner','A dark line climbs the end grain. Thaw folds a wet cloth round the bend.',{personal:true,work:'soakOak'}),
  work(44.5,56,'Bend the runner around the form','The oak keeps its curve. Thaw marks it with your thumbprint. Rusk is calling from the slip.',{personal:true,work:'curveOak'}),
  strike(19,'Lower the white oak onto the first block','The heel settles into the chalk line. Two pins to go.',1),
  strike(28,'Drive the middle pin and step the mast','My shilling rings once under the mast. The frames go up around it.',2),
  strike(38,'Drive the bow pin and fasten the red deck','Three hammers fall still. Fleck is waving me over to the winter yard.',3),
  ask('fleck','I put your runner on the outside. Lose the middle one, she’ll still carry you home. Find the thumbprint under the wing and I’ll draw the lot for you.','Look for the thumbprint on Fleck’s outrigger.'),
  work(-83.4,10.6,'Bind the wing of the Wind-Cutter','One print in the oak, another in charcoal on the plans. Fleck rolls them round the stub of my pencil.',{personal:true,work:'lashWing'}),
  choose('rusk','There’s your winter boat on paper. Now pick your summer one. The humans built for a full hold, the elves for speed. My people built for a fight. Which one do we launch?',
   {say:'The human Trade Cog. Call her First Shilling.',end:'First Shilling'},
   {say:'The elven Swift Cutter. Bubbles, for Leth.',end:'Bubbles'},
   {say:'The orc Raider Longship. Long Spoon, for Nel.',end:'Long Spoon'})],
 reward:{gold:1},after:'Tier four ships and Wind-Cutter Outrigger plans unlocked. Look in Ships for your launch. Take the shilling to Tern Brasscap on the left quay at Narrow Port for black powder and a tier five Lake Brig.'
}

const proof={
 id:proofJob,personal:true,title:'The deaf side',kind:'build',giver:who('tern'),
 rumour:'At Narrow Port, turn left past the inn. Tern Brasscap proves the first cannon on your Lake Brig.',
 offer:'Stand on my good side. Other ear went with the first gun we cast. A ship’s waiting for her first cannon. Go to Silt in the mill. Ask her what we do before we fire.',
 ask:'I’ll take the proof.',
 steps:[
  ask('silt','Before we fire? We count. Every pair of boots back on the right feet. Wet the cake in the tub, then put it under the screw. I’ve got a dry one for Tern.','Silt will exchange a wet cake for a sealed charge.'),
  mill(-62,21.7,'Wet the mill cake in the copper tub','The last speck of dust settles. A wet thumbprint stays on the cake.',{personal:true,work:'wetCake'}),
  mill(-55.5,23,'Turn the mill press','The screw creaks. Silt trades the cake for a sealed charge. One pair of little boots still hangs on the line.',{personal:true,work:'pressCake'}),
  choose('tern','Range clear? Look me in the face when you tell me.',
   {say:'There are boots left on the line.',log:'Tern lowered the flag.'},
   {say:'The water looks clear.',then:[ask('tern','What about the floor? Count the boots again. There’s a little pair there.','Tern lowered the flag.')]}),
  ask('silt','My first pair. The day he lost his ear, he carried me out in those. I hang them up every morning. Makes him come in and see me. All hands out. Tell him.','Silt gave the all clear.'),
  ask('tern','She knows I’ll come in anyway. Stand on the long cord side. Give it one pull when the red flag is up.','Tern cleared the range. The cord lies by the wheel.'),
  mill(-74.3,10,'Pull the proving cord','A brief silence, then the ball strikes the water. Tern takes his brass cap off and listens for the splash.',{proof:true,personal:true}),
  choose('tern','Heard that. Clear as a bell. What name shall I punch in the breech?',
   {say:'Little Boots, for Silt.',end:'Little Boots'},
   {say:'The Good Ear.',end:'Good Ear'})],
 reward:{ammo:20},after:'Black powder learned. Your tier five Lake Brig carries her first cannon. Find her in Ships at Narrow Port. The Iron-Barge also needs a forge.'
}

// The keepsakes use the town shop's shelf. The last answer and its speaker
// stay on file even when a different apprentice takes the other ending.
const carry=(parcel,role,log)=>({do:'carry',parcel,to:who(role),log})
const fix=(x,z,label,good,log,at=work)=>({...at(x,z,label,log),do:'mend',good})
const ending=(say,end,after,reward,then)=>({say,end,after,reward,then})
const task=(id,giver,title,kind,keep,offer,accept,steps,reward,after)=>({
 id:'powder.'+id,personal:true,giver:who(giver),title,kind,changes:{keep},offer,ask:accept,steps,reward,after
})
const jobs=[
 task('wake','fleck','A name in the ice','mystery','coil',
  'Three tracks out there and four coming back. I’ve a boy swears he saw a boat grow a leg. Come and have a look along the wing.',
  'Show me the tracks.',[
   work(-83.4,10.6,'Look along the outer runner','A short blade hangs under the wing, wrapped in a child’s knitted cuff. The same cut as the extra track.'),
   ask('thaw','That’s my boy’s skate. Couldn’t go as far as the other children. Fleck made a step where he can ride. He’d die if they knew.','Thaw’s boy rides on Fleck’s wing.'),
   choose('fleck','Now you know. I can put another step on the other side. Then there’ll be five tracks. Or we take this one off before morning.',
    ending('Make a second step. I’ll help.','Five tracks','Two cuffs hang on the rail. At dusk the children queue all the way to the boot gate.',{gold:10,leather:2},[
     work(-83.4,10.6,'Lash a second step to the wing','Two knots pull tight against the beam.',{work:'lashWing'})]),
    ending('Keep it between us. Hide it under the seat.','The folding step','There are three tracks going home. The children are still looking for the fourth.',{gold:9,peg:3}))],{gold:9},'Fleck makes a smaller pair of skates.'),
 task('bend','thaw','Two left feet','build','woodpile',
  'Fleck’s ordered a second left runner. I’ve sent him three. He keeps sending them back with the same word on the tag. Left. Go and read it yourself.',
  'Where did you put them?',[
   work(44.5,56,'Lift the runner from the form','LEFT, in ink. Under the string another word comes into view. PORT. The tag is an old shipping bill.'),
   ask('vale','Left port. Yes. My stamp. Six children and one mother down as passengers. Seven on board. Do you know what they came back on?','Vale stamped a receipt for a rescue.'),
   ask('fleck','A door. Tied my coat on for a sail. They’ve kept it. Now they want runners on it. One child goes to sea, six write home for a boat.','The family needs a pair of runners for a door.'),
   work(44.5,56,'Turn the form over and bend a right runner','The turned end fits the old hinge like a hand in a mitten.',{work:'curveOak'}),
   ask('thaw','I’m putting a handle on the inside. I’d like them to be able to shut that door when they get home.','Thaw hung the door on runners.')],{gold:12,wood:5},'A small door with a great brass knocker sails past the mills.'),

 task('spoon','nel','The long spoon','delivery','handbasket',
  'My soup’s been coming back untouched. Thaw says it’s too hot. It’s a long walk to the mills for soup to stay hot. Bring her this pot and watch her eat.',
  'Give me the handles.',[
   carry('Nel’s covered pot','thaw','Thaw took the lid off carefully.'),
   ask('thaw','Soup again? This is my third pot. I lent our spoon to Fleck to fish his chisel out of the well. He made a pattern of it.','Fleck has the only spoon.'),
   work(-83.4,10.6,'Look under the outrigger','Twelve brass spoons in a row. Every handle bears the impression of a small wooden splinter.'),
   choose('fleck','They came out beautifully. That’s the trouble. She’ll have my ears if she finds I burnt the first one.',
    ending('Send all twelve. Tell her you did the washing up.','A service for twelve','At supper every hand eats at once. Thaw keeps the old pot for a drum.',{gold:8,stew:3},[carry('Twelve warm spoons','thaw','The spoons reached the mill before the soup went cold.')]),
    ending('Give me the pattern. I’ll have another carved.','A wooden spoon','Rusk carves a spoon long enough to stir the pot from the next room. Nel saves you a bowl.',{gold:13,stew:1},[carry('The spoon pattern','rusk','Rusk measured the pot instead of the spoon.')]))],{gold:8},'The mill hands sit down to supper.'),
 task('wage','vale','One more on the roll','mystery','scrolls',
  'A ship that burnt nine years ago draws a deckhand’s pay every Friday. This week they sent a little girl to sign. Ask Rusk who built the boat.',
  'I’ll look through the yard books.',[
   work(-72,6.1,'Lift the red board on the workbench','A tally of nine winters, each marked off in pairs of little boots.'),
   ask('rusk','Her father cut the painter to save the rest of us. Every hand here gives a penny. Vale’s been taking his cut for keeping the books.','The yard is paying the girl her father’s share.'),
   choose('vale','My cut? It’s up to eleven crowns. She’s going to need tools when she starts.',
    ending('Buy the tools. Give her the receipt.','An apprentice','She comes to work on Monday with a new square and her father’s pay book.',{gold:9,peg:4}),
    ending('Give her the purse and let her choose.','Her own account','She pays for two places in the schoolroom. On Friday she brings her brother in to sign.',{gold:6,ink:2}))],{gold:8},'Vale balances the book.'),
 task('heel','silt','The nail at the line','trial','glove',
  'A click on the boards every time I go to the tub. The others say I’m hearing things. Will you walk it for me?',
  'I’ll walk from the tub to the press.',[
   mill(-62,21.7,'Feel underneath the tub','No nail. The left foot has a deep, round hollow.'),
   mill(-55.5,23,'Check the screw press','A bright stud is stuck to the sole of my boot. The press rocks when I lean on it.',{give:{leather:1}}),
   fix(-55.5,23,'Cut a leather foot for the press',{leather:1},'The press is steady on four feet again.',mill),
   ask('silt','I heard it stop. How odd to be so pleased with nothing. Here, yours are wearing thin.','Silt gave me leather for my own boots.')],{gold:9,leather:2},'Silt walks the boards twice. The only sound is water.'),
 task('fork','leth','A yard of shade','feud','woodpile',
  'Rusk bought a tree from me. Her men took the shadow too. Have a look at the curved timber at the foot of the slip.',
  'How do you steal a shadow?',[
   work(-66.2,38,'Trace the scars on the crooked knee','Two worn grooves the width of a rope. A child’s name in the joint.',{winter:'Brush the snow from the crooked knee'}),
   ask('rusk','I can make a knee of two pieces. I’ll need a pair of pegs. Or he can bring the children here. We have a good high beam.','A swing hung from the fork. Rusk can spare it for two pegs.'),
   choose('leth','My sister planted that tree when she was six. She’ll be back in May. I haven’t told her yet.',
    ending('Take this pair of pegs. Carry the fork home.', 'Home again','Leth is waiting under the fork a month before the first leaves come out.',{gold:15,wood:4},[fix(-66.2,38,'Fasten a new knee in two pieces',{peg:2},'The old fork went home on a cart.')]),
    ending('Hang the swing in the yard.','A better view','The children take turns calling out the ships. Leth comes by to give them the proper names.',{gold:8,stave:2},[carry('Two long ropes','rusk','Rusk let me try the swing first.')]))],{gold:8},'There is shade enough for two.'),
 task('flag','tern','The flag nobody saw','build','coil',
  'I couldn’t see the mill’s danger flag at ten. Silt swears it went up. Stand where she stood. Find out which of us needs spectacles.',
  'I’ll sight back from the mill.',[
   mill(-64,17.7,'Sight along the mill rail','A length of red cloth lies along the rail. The wind has wrapped the line round its own peg.',{give:{peg:1,wood:1}}),
   fix(-64,17.7,'Fit a crosspiece to the flag line',{peg:1,wood:1},'The cloth spreads broadside to the yard.',mill),
   mill(-71,13,'Check the red flag from the proving ground','A square of red above the mill, clear even from the lowest step.'),
   ask('tern','I can see the patch on it. Now will you tell her I’m sorry? No, I’ll go myself.','Tern took the long way round with two mugs.')],{gold:14,oil:2},'Silt and Tern can see each other at work.'),
 task('tally','vale','Down to the ounce','smuggling','bolts',
  'The mill weighs a parcel going out. I weigh it coming in. If you can bring me one that hasn’t lost an ounce I’ll buy your dinner.',
  'I’ll carry one myself.',[
   ask('thaw','I weigh the string too. He’ll tell you I don’t. Watch what he does with it.','The knot is heavy with water.'),
   carry('Wet parcel on a string','vale','Vale hung the string on a peg above his stove.'),
   choose('vale','Half an ounce short! Sit down. You’ll have to wait for the string to dry. We use it again.',
    ending('Put the string back on the scale.','An honest weight','Vale writes a new rule on the peg. He buys two dinners.',{gold:10,stew:2}),
    ending('Weigh the string separately and charge rent.','A string of receipts','Every string has its own little bill now. The mill sends a single very long one.',{gold:16,ink:1}))],{gold:10},'The account comes out even.'),
 task('bench','rusk','The borrowed bench','build','hammer',
  'Nel’s taken the longest plank in the yard for her supper bench. We launch tomorrow. I’d like a ship with both sides on it.',
  'I’ll see what she’ll take instead.',[
   ask('nel','I’ll take a little one if you can tell me which two men ought to eat standing up.','The bench seats the whole night watch.'),
   work(-66.2,19,'Measure the offcuts under the heel block','Two short boards and just enough sound wood at the ends to take a joint.',{give:{wood:2}}),
   fix(-72,6,'Make a joint at Rusk’s bench',{wood:2},'The two short boards make a bench a hand longer than the first.'),
   carry('Long supper bench','nel','The old plank went back to the slip on six shoulders.')],{gold:12,stew:2},'Nel sets a place for the shipwright.'),
 task('bell','nel','Two for the late watch','mystery','bell',
  'I hear two little bells after the last hammer. Every night, even when the bay is frozen. The night watch set a plate for somebody who never comes.',
  'I’ll ask who rings for supper.',[
   ask('fleck','Two bells was the call to get out, the night the old street went up. I cut both ropes myself. Follow the sound down the slip.','The bells were cut down after the fire.'),
   work(-57.8,41,'Lift the line between the last two posts','Two little brass bells hung under the boards. A spoon on a string strikes them when the slip stirs.',{winter:'Lift the bells out of the ice at the last post'}),
   choose('nel','My brother used to be last up from the water. Always wanted to hear them ring. I knew it was somebody I knew.',
    ending('Hang them by the door.','A supper bell','Everybody going in rings twice. Nel sets the extra plate by the door for a traveller.',{gold:8,food:3},[carry('Two brass bells','rusk','Rusk bent a pair of hooks for the door.')]),
    ending('Let the water ring them.','Last up','On quiet evenings Nel sits down by the last post with two bowls and a heel of bread.',{gold:12,stew:1}))],{gold:9},'The late watch waits for the second bell.')
]
export const powderJobs=[lesson,proof,...jobs]
