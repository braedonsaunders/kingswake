import {pool,northLip,southLip,gap} from "../stillPool.js"
export const order={
 id:'tidecallers',name:'Tidecallers',colour:'#a4c9fe',mark:'wonders',house:'The Still Pool',
 line:'Read the marks below the waterline. Learn which spells held the lake shut.',
 directions:'Ask Benji at the Reef Salvagers for an invitation. Anchor west of Iron Island. Row into the north inlet below the brass rings on the tower.',
 greetings:{
  'reef-salvagers.benji':[
   'I have been keeping this hand in my pocket. It is warm in there.',
   'There is a red thread in your cuff. I know whose it is.',
   'There is a sound under the ice like someone eating an apple. Come and listen.',
   'I would like to see where you keep the small hurts.',
   'The kettle is on. I put it on myself.'],
  'still-pool.nim':[
   'There’s a dry bit of bench by me.',
   'Hold your arm up. I want to see how it hangs.',
   'Let me get that knot. You’ll only pull it tighter.',
   'That’s my good chair. Sit in it a minute. I want to see you there.',
   'Will you put my hair up for me? I want both hands to do yours.'],
  'still-pool.vara':[
   'Come where I can see you, dear.',
   'I used to make the thread for those. I knew the sheep.',
   'It is so long since I went down. Tell me, is it still green all the way?',
   'She has begun to call me Vara again.',
   'I’d like a place at the back of your class, if I may.'],
  'still-pool.ulla':[
   'Four fingers and a thumb. We’ll see what we can salvage.',
   'Aye, that seam’ll hold. Waste of a good afternoon worrying about it.',
   'Three fathoms down and the thing still ticks. Come and put your ear to it.',
   'Mind the shavings. That’s a week’s wages on the floor.',
   'You’ll be wanting the good shears. Just got them how I like them, too.'],
  'still-pool.hess':[
   'Your name, if you please. I shall keep it folded in.',
   'Allow me to settle for the cloth. I know who tore it.',
   'A secret for a secret, if you came up with one.',
   'You may name your price. I have brought the gentleman with me.',
   'I owe you an answer. Will you have it in private?'],
  'still-pool.tern':[
   'Up here! No. Sorry. Down here.',
   'See that little patch of sky between the roofs? Watch. Watch what crosses it.',
   'How far down? I can beat... No. Tell me how far.',
   'You take the west roof. I’ll take the... I’ll come with you.',
   'You first. I want to see it done.']
 },
 ranks:[
  {name:'Listener',need:0,gives:'A seat at the pool'},
  {name:'Reader',need:4,gives:'An indigo mantle'},
  {name:'Diver',need:8,gives:'A shelf in the drowned library'},
  {name:'Keeper',need:13,gives:'The right to teach a lost spell'},
  {name:'Tidecaller',need:20,gives:'An apprentice for your voyages'}
 ]
}

const hess='still-pool.hess',benji='reef-salvagers.benji',nim='still-pool.nim',ulla='still-pool.ulla',tern='still-pool.tern',vara='still-pool.vara'
const find=(at,[x,z],r,label,text,log=text)=>({do:'find',at,x,z,r,label,text,log})
const lesson=(at,feet,r,label,rite,aim,log)=>({...find(at,feet,r,label,'',log),rite,aim})
const ask=(who,text,log)=>({do:'ask',who,text,log})
const job=(id,giver,title,offer,steps,after,extra={})=>({id:'tide.'+id,order:order.id,rank:1,kind:'mystery',giver,title,offer,steps,after,reward:{},...extra})
export const quests=[
 job('kettle',benji,'Somebody wants the kettle',
  'Hold my hand a little. It has been going into the fire while I sleep.\n\nLast night I kept awake to see what it wanted. It took the kettle off. It put it down very carefully, where a small person could get at it.',[
   lesson('reef-salvagers',[3,2],5,'Cast Weak Light under the kettle','light',[3,1,2.3],'The kettle casts a shadow on the lean-to.'),
   find('reef-salvagers',[6,0],3,'Trace the fingers on the canvas','Five little fingers take three strands of hair, pass one over the other, miss, start again. The little finger bends the wrong way.','A child is trying to plait her hair.'),
   ask(benji,'I have no hair.\n\nHe waits, with his hand open, until you give him yours. He folds it round a rubbing of two palms.\n\nThere. That is how we ask to come in. Take her down to the north lip of the island. Put a light on the water. Then put one on yourself.','Benji folded my hand round an invitation. Iron Island, the north inlet on the west side, below the tower.')
  ],'From the north. Look for the hand with the crooked finger.',{next:'tide.crossing',ask:'I’ll hold it.'}),
 job('crossing',benji,'The island in the other hand',
  'The north inlet. Light on the water first, then a light of your own. I will keep the kettle off until you get back.',[
   lesson(pool,northLip,5,'Iron Island · At the north inlet below the tower, cast Weak Light on the palm in the water','light',[-63,-40,4],'The windows stay when the light moves.'),
   lesson(pool,southLip,4,'At the second palm, look down and cast Weak Light','carry',null,'A window is missing. I can stand in it.'),
   lesson(pool,gap,1.6,'Walk through the empty window','window',null,'The roof in the water came up dripping. Follow the lamps uphill to the washhouse.')
  ],'Follow the lamps to Nim Rill. She has a net needle in her teeth.'),
 job('thumb',nim,'A dry place for a thumb',
  'Just a moment. I’ve swallowed the thread.\n\nThere. Nim Rill. I do the washing. You’ve brought me most of a hand, I see. There was a little lead thumb on a glove of mine. Still under a rib of the old scow. Light the end up and you can freeze yourself a place to stand.',[
   lesson('stop-barge-keel',[0,22],6,'Weak Light on the last bow rib','light',[0,24,3],'A lead line goes down into the water.'),
   lesson('stop-barge-keel',[0,23],5,'Frost Ball on the water by the line','frost',[0,30,3],'The weight lies under the new ice.'),
   lesson('stop-barge-keel',[0,30],2,'Stand on the ice above the weight','plate',null,'The glove comes up. Inside the thumb, in red wool, NIM. The N goes backwards.'),
   {do:'choose',who:nim,label:'Show Nim the thumb',
    text:'I did the sewing. See where I had to start the N again? Ulla wants a cast before the leather dries. I’d like it to dry in my hand.',
    options:[
     {say:'Close your hand on it.',end:'keep',after:'She spells out the three letters with her good thumb. Then she does it again.'},
     {say:'Let Ulla take a cast first.',end:'cast',after:'Ulla mixes the plaster in an eggshell. A little of it goes to waste.'}]}
  ],'Ulla is at the wash line.',{requires:['tide.crossing']}),
 job('wash',ulla,'How to give a shadow a bath',
  'Six shirts in that wash with the same scorch. Reckon what I save on soap if I can get it off in one. Borrowed Light. Pin the shadow to the stone, then pull the peg.',[
   lesson(pool,[-2,4],5,'Borrowed Light on the striped shirt','borrow',[-.89,6.6,2.3],'The shirt has two shadows.'),
   find(pool,[-.89,6.6],2.6,'Pull the wooden peg','The linen comes away clean. A black palm stays on the stone.','The stain was in the shadow.'),
   find(pool,[0,2.9],2.3,'Dip the clean cuff','All down the room they put a hand to the same place on the inside of the left arm. One of them is asleep.','One burn. Six arms.'),
   ask(ulla,'Aye. It came out.\n\nUlla cuts the sleeve of a new mantle right up the seam.\n\nThere. A pocket for the light. Tuck it away and nothing need see you coming. Bring a cloak to my bench any time.','Borrowed Light and the Spare Sleeve stitch. Work at the basin with the wheel.')
  ],'Reader · Borrowed Light and Spare Sleeve. Tern has lost someone.',{requires:['tide.thumb']}),
 job('wick',tern,'The water above the wick',
  'She could land in less than the length of this table. I can do it in half. Could.\n\nI found her last turn at Lantern-Glass. The wick’s gone down. Get it up again. Hold the light there. Sound the water before you go in. She always did.',[
   lesson('stop-lighthouse-lens',[0,1.9],5,'Trim the cracked beacon wick','wick',null,'The crack sends a bar of light into the lake.'),
   lesson('stop-lighthouse-lens',[0,3],6,'Borrowed Light on the beacon','borrow',[0,0,3],'The bar stays on the water.'),
   lesson('stop-lighthouse-lens',[0,4],5,'Cast Sounding out along the beam','sound',[0,14,6],'A shelf below the beam. Three cuts.'),
   lesson('stop-lighthouse-lens',[0,19],3.4,'Dive to the three cuts, or read through winter ice','dive',null,'Three heel cuts, then toes. She walked under the overhang.'),
   {do:'choose',who:tern,label:'Tell Tern about the landing',
    text:'Toes? Show me which way. No. Wait.\n\nHe turns the chart upside down.\n\nThat’s where we used to hide. If I put down the safe mark, anybody hurt can get in. Anybody at all.',
    options:[
     {say:'Fold the chart. Let her hide.',end:'hide',after:'He folds it small enough to cover with a thumb. Sounding is yours.'},
     {say:'Mark the shelter for the hurt.',end:'mark',after:'He draws a roof over the mark. There is already somebody under it. Sounding is yours.'}]}
  ],'You know Sounding.',{requires:['tide.wash'],rank:2}),
 job('catch',tern,'One hand to catch with',
  'I dropped her. Only a foot. Two. The wind caught the stretcher. One hand for the strap, one for the cliff, what was I to catch her with?\n\nTake the Gale-Breaker out of that pass. When the needles stand up, get behind stone. Hit the sailcloth as it comes round.',[
   {do:'slay',beast:'galebreaker',x:-16242,z:-4405,r:48,label:'Break the wind · shelter, then strike the sweep',log:'The air lies flat on the hill.'},
   find(null,[-16242,-4405],8,'Sight along the stretcher poles','On top, where a bearer would grip, the bark is still rough. Underneath, two hollows polished like glass. A thumb could trip the strap from below.','The patient could release the bearer.'),
   ask(tern,'She undid it? Herself?\n\nHe tries it with his eyes shut.\n\nI used to lie awake and do it over. Always another foot. Always worse.\n\nHere. Her way of cutting a hot rope. Lay the cold side of the blade against it.','Cold Side · stitch a blade at the washbench.')
  ],'Cold Side learned. Vara is waiting at the wash steps.',{requires:['tide.wick'],rank:2}),
 job('stop',vara,'Do you want me to stop?',
  'If we lift the hurt very gently she may sleep through it. I had her in my arms a little while ago, when the birches on the point were seed.\n\nRestoration through the open grip, please.',[
   lesson(pool,[0,-3.4],3,'Face the brass grip · Weak Restoration','mend',[0,-2.5,1.6],'Nim is awake.'),
   {...ask(nim,'I’d like to be awake for this. You take the end by the water. When I say stop, open your hand.','Nim will call the stops.'),
    memory:{id:'tide.thumb',keep:'It says NIM. I remember sewing it. I had to do the N twice.',cast:'Ulla has brought the cast. It fits in the bowl of Vara’s spoon.'}},
   lesson(pool,[0,-3.4],3,'Relief on the open grip','relief',[0,-2.5,1.6],'My hand reached into the heat. Under the strap was a catch.'),
   lesson(pool,[0,-3.4],4,'“Stop.” Release Relief on the wheel','release',null,'The hand was trying to get out.'),
   {do:'choose',who:nim,label:'Ask Nim what she wants',
    text:'Vara asked me then, too. Did I want her to stop? I said yes. She thought I meant yes, go on.\n\nThere are children coming up the path for their lesson. I could tell them. I think I could, if you stayed.',
    options:[
     {say:'I’ll stay. Tell them.',end:'class',after:'The smallest pupil puts up a hand. “Which word do we use now?” Vara sits down.'},
     {say:'We can keep this between us.',end:'private',after:'Nim lets the children in and shows them how to thread a needle. It takes the whole hour.'}]}
  ],'Relief learned.',{requires:['tide.catch'],rank:2}),
 job('press',hess,'The example in the margin',
  'I have a dozen clients. Each has paid me to find the same missing person. I should be grateful if you’d warm the press at Herbarium Camp. From behind, please. A flame would relieve me of a great deal of work.',[
   lesson('herbarium-camp',[4,2],6,'Banked Ember on the specimen press','ember',[4,0,1.6],'The blotter dries from the middle out. Small writing comes through.'),
   find('herbarium-camp',[4,0],2.8,'Lift the warm blotter','Twelve children have copied the name in the margin. One dots the i with a tiny bird. At the bottom, in the master’s hand, “Any one of the above will answer to Nim.”','Twelve hands. One name.'),
   {do:'choose',who:hess,label:'Give Hess the page',
    text:'Three of my clients are here. They recognised the bird. I promised them the original if it came out whole. You will see the difficulty.',
    options:[
     {say:'Let each family keep it a month.',end:'families',after:'Hess draws up a calendar on the back. He has allowed a day each month for the walk.'},
     {say:'Keep it here. Give them each a copy.',end:'shelf',after:'He makes eleven exact copies. On the twelfth the little bird has turned its head.'}]}
  ],'Diver · Banked Ember. Your shelf is under water by the east wall. Ulla needs you.',{requires:['tide.stop'],rank:2}),
 job('shoe',ulla,'How long is an instant?',
  'Put your tongue on that. Go on. Cold, aye? Now feel the other end. Shrunk two pins trying to make the join. See if the old cooling shoe’s still off the Warm Rock. You’ll want a piece of ice well fastened to come up by.',[
   lesson('the-warm-rock',[3,6],6,'Bank an Ember in the warm stone','ember',[3,7,3],'The stone sweats. A copper seam leads to the slip.'),
   lesson('the-warm-rock',[1,-27],7,'Frost Ball beside the end of the jetty','frost',[3,-29,2.7],'A tongue of ice beside the slip.'),
   lesson('the-warm-rock',[1,-27],8,'Holdfast on the ice beside the jetty','hold',[3,-29,3.3],'The seam goes out under the ice. Go round the far edge.'),
   lesson('the-warm-rock',[3,-38],3,'Dive beyond the ice · in winter read through it','dive',null,'There is a little tick in the metal. It stops when I come up.'),
   ask(ulla,'See the row of nicks? That’s how many times your heart went while you were under. They used to pay the keeper by the nick. If you were frightened you cost nearly twice as much.','Ulla found the price of a turn on watch.')
  ],'Holdfast learned. Linden Vay hears somebody under the Listening Stone.',{requires:['tide.press'],rank:3}),
 job('here','listening-stone.linden','He is sitting very still',
  'There’s a man under the stone. He began to groan the spring I came here and yesterday, in that little lull before the rain, I thought he might be coming to the end of it. Could you quiet the wood for me? Just the width of the bowl.',[
   lesson('listening-stone',[2,5],5,'Hush on the offering bowl','hush',[2,3,1.7],'A breath. Another breath, shorter.'),
   lesson('listening-stone',[2,7],2.6,'Walk out towards the path while it’s quiet','listen',[2,3,1.7],'“Here.” A woman. “Here.” A man with a cold. “Here.” Hundreds, taking a turn each. The last gives my family’s old name.'),
   ask('listening-stone.linden','Oh. I could have gone to bed.\n\nShe puts a beautiful empty book in your hands.\n\nI’ve had this bound four times. I thought I’d write down what he said when he got to the words. Shall we begin again at the beginning?','There was always someone to take the next turn.')
  ],'Hush learned. Ulla has found a footprint at the quarry.',{requires:['tide.shoe'],rank:3}),
 job('nail',ulla,'Strike while I am looking',
  'Somebody’s built a wall over a boot. There’s a nail through the sole, head out. Dry the facing, get clear of the fall and see to the Warden. Then put an Earth Pin by that nail and strike it. I’ll be looking down the other end.',[
   lesson(null,[-20510,-7411],9,'Banked Ember on the quarry facing','ember',[-20511,-7411,2.4],'A boot shows in the drying stone.'),
   {do:'slay',beast:'quarrywarden',x:-20525,z:-7411,r:36,label:'Break the Warden’s hold · clear the fall',log:'I can reach the nail.'},
   lesson(null,[-20510,-7411],8,'Earth Pin at the iron nail','pin',[-20511,-7411,2.4],'The iron sings.'),
   lesson(null,[-20510,-7411],9,'Lightning Ball on the Earth Pin','ground',[-20511,-7411,2.4],'The facing lifts. A second pair of feet stood on the first pair. A little hammer is stamped between the heels.'),
   {do:'choose',who:ulla,label:'Show Ulla the stamp',
    text:'Aye, that’s my hammer. See where the handle’s too short? I made it when I was fourteen and I’ve been meaning to put it right.',
    options:[
     {say:'Have it back.',end:'hand',after:'She closes her fist round it. The trembling stops.'},
     {say:'It belongs with the other names.',end:'show',after:'Ulla brings the hammer to the shelf herself. It takes her three tries to hang it up.'}]}
  ],'Earth Pin learned. Vara has a lesson for you at the stumps.',{requires:['tide.here'],rank:3}),
 job('yards',vara,'Fifty yards of daylight',
  'If you play the stumps in order you can hear a change of watch. I used to send the children out in pairs. One to keep the note, one to come home. I went on sending them long after there was only one child.',[
   lesson('stop-stump-organ',[2,13],5,'Strike four pipes from bass to treble','pipes',null,'The last note hangs in the thin pipe.'),
   lesson('stop-stump-organ',[2,14],6,'Hush on the treble stump','hush',[4.2,12.6,2],'I can carry the note to the end of the watch.'),
   lesson('stop-stump-organ',[2,13],46,'Walk fifty yards away from the pipes','yards',null,'The bass sounds under my heel. The treble is still sounding behind me. A keeper could get this far before the sun went down.'),
   {...ask(vara,'Fifty yards. Just enough to get home and see the colour of the door. I taught them the words meant as long as you live.','Vara has crossed out one line of the lesson.'),
    memory:{id:'tide.stop',class:'The little girl at the front would like to know how far it was to my house.',private:'I’ve sent the others out. I’m afraid of a particular little girl in the front row.'}},
   {do:'choose',who:vara,label:'Put the lesson right',text:'May I have the chalk?',
    options:[
     {say:'Yes. Tell them how you got it wrong.',end:'teacher',after:'She writes her name first. The piece of chalk is quite small by the time she comes to the mistake.'},
     {say:'Give it to the little girl.',end:'pupil',after:'The girl measures out fifty yards of floor in short turns. Vara follows her, taking very small steps.'}]}
  ],'Short Watch · stitch a coat at the basin. Tern has had a letter.',{requires:['tide.nail'],rank:3}),
 job('walkers',tern,'The women who came down',
  'She’s coming down! On foot. She says she wants the long way. Burn a way through the cords at Pine Hollow. There’s a wet place under the bank. Set a Breakwater there. I’ll have the last one out before it goes.',[
   {...ask(tern,'She says if I come to meet her she’ll turn round. I’ve gone as far as the door.','Tern stays by the door.'),
    memory:{id:'tide.wick',mark:'There are eleven of them. Eleven! All under that little roof you drew.',hide:'Just her name on the letter. She wrote very small. The others have put their names on the inside.'}},
   lesson(null,[1480,5616],9,'Fire Ball on the cords by the bank','fire',[1480,5616,4],'The way opens. A line of women comes down behind her.'),
   lesson(null,[1480,5616],9,'Breakwater on the wet bank','breakwater',[1480,5616,3],'The last walker gets behind the ice.'),
   {do:'slay',beast:'pineweaver',x:1466,z:5616,r:34,label:'Bring down the Weaver · dodge the sweep',log:'The women carry rolls of clean linen.'},
   {do:'choose',who:tern,label:'Hear what the last walker saw',
    text:'They all used to work here. They ran when the men came for the clamps. She says she knew the men. By the burns. Inside the arm, just like ours. She wants to know where they can sleep.',
    options:[
     {say:'Here. I’ll take first watch.',end:'stay',after:'He counts the beds twice. Then he goes out to tell her she can have his.'},
     {say:'Show them how to go quietly.',end:'path',after:'By the third lesson there is nobody left on the path. Tern goes a little way along it holding out his hand. Something takes it.'}]}
  ],'Breakwater learned. Meet Nim by the drowned shelves.',{requires:['tide.yards'],rank:3}),
 job('reed',nim,'The first one that shut',
  'They’ve all had a go at it. I’d like you to give the thing a fair trial. There’s a reed in my book for a marker. Use that. Whatever Ulla says, don’t use your finger.',[
   lesson(pool,[8,-6],4,'Earth Pin in the left ring on the desk','pin',[8,-7.7,.85],'One end of the clasp holds.'),
   lesson(pool,[8,-6],4,'Running Stitch to the right ring','run',[10,-7.7,.85],'A taut line crosses the open hinge.'),
   find(pool,[9,-7],2.4,'Put in the reed and close the hinge','The top half of the reed falls into the water. The bottom half stands upright in the ring. A fine tooth has gone right through it.','The catch can close itself.'),
   ask(ulla,'I put that tooth in. Little lass kept falling asleep on watch. You try holding on for eight hours with a hand the size of my ear. I filed it down till the weight of her hand would do it.','Ulla made the first catch for Nim.'),
   ask(nim,'It was a lovely piece of work. When I woke in the morning I could feel the warmth going out of me, right down to my toes. I could hear a whole roomful of people sleeping.\n\nI sent it back. I wanted a stronger one.','Nim sent it back.')
  ],'Running Stitch learned.',{requires:['tide.walkers'],rank:4}),
 job('stair',hess,'The school below the stair',
  'I’ve been to see a man about buying a school. He says he can let me have it very reasonably if I’ll take the pupils as well.\n\nThe school has been under water for a thousand years.\n\nDive to the bell in the gap between the stones. On a foggy night the old Warden will answer it.',[
   {do:'slay',beast:'drowned',x:24200,z:-3289,r:40,label:'Ring the submerged bell in night fog',log:'The rising hand has gone back under the stair.'},
   lesson(null,[24204,-3290],6,'When the ring rises, cast Sounding over the desks','sound',[24200,-3294,4],'Six rows of desks. The first row is very low.'),
   lesson(null,[24200,-3294],3.5,'Dive to the front row','dive',null,'Every desk has a hollow for a left hand. My little finger fits the crooked one.'),
   lesson(null,[24204,-3290],5,'Weak Restoration, then Standing Watch on the stone','watch',[24204,-3290,4],'A little of my strength goes into the stone. On the slate below, a figure changes.'),
   ask(hess,'The purchase price, down to the last hour. Our family borrowed the money. The children paid the interest. A little every day out of their Will.\n\nI’ve written to say I’ll take the pupils. I’ve signed it with my own name. I am very much afraid of the reply.','Hess has put himself down for the debt.')
  ],'Standing Watch learned. Benji wants one night’s sleep.',{requires:['tide.reed'],rank:4}),
 job('other',benji,'The person at the other end',
  'Do you know how to tell when the person at the other end of your arm is asleep?\n\nYour fingers get heavy.\n\nIt has been a long time since hers were heavy. Go to Black Pool. Sit till the water is still. Throw a little stone for me.',[
   lesson('black-pool',[0,4.5],3,'Sit on the cedar bench','sit',null,'The rings reach the edge of the pool and stop.'),
   lesson('black-pool',[1.6,9.2],3,'Skim a flat stone','skim',null,'Three skips out. One coming back.'),
   lesson('black-pool',[1.6,9],4,'Borrowed Light on the water','borrow',[1.6,15,4],'Something on the far side has lifted its hand.'),
   lesson('black-pool',[1.6,9],4,'Second Shore beyond the shadow','shore',[1.6,19,6],'The whole weight of his arm settles into mine. Benji has fallen asleep standing up.'),
   {...ask(benji,'I dreamt I had two hands of my own. I was cutting a pear. I remember having to hold it still.', 'Benji had one night of his own.'),
    memory:{id:'tide.press',families:'Twelve people came to sit by me. The first one brought the page. Each woke the next.',shelf:'You stayed a very long time. There is a mark on your wrist where my chin was.'}},
   {do:'choose',who:benji,label:'Give Benji his hand back',text:'There will be a hearing. A person ought to be there who knows how heavy a sleeping hand is.\n\nI have some pears at home. They will be getting ripe.',
    options:[
     {say:'Go home. I’ll speak for the far hand.',end:'home',after:'He tests the weight of an imaginary pear. He takes the long way round the fire.'},
     {say:'Come and tell them yourself.',end:'speak',after:'He writes one word on his palm. He turns it over to see if he can read it from the other side.'}]}
  ],'Second Shore learned. Ulla is looking for the other half of a mould.',{requires:['tide.stair'],rank:4}),
 job('mould',ulla,'Inside the lightning',
  'Look at the teeth in this cast. Shipwright’s measure. Twenty hands to the foot. I want the bottom half. There’s a wreck just off the south shoal where Old Iron-Jaw feeds. Get her into the shallows and throw when she shows her side.',[
   {do:'slay',beast:'ironjaw',x:15460,z:-1435,r:172,label:'Draw Iron-Jaw south · throw when she rolls',log:'I can go down to the mould.'},
   lesson(null,[15390,-1333],4,'Dive off the north end of the shoal','dive',null,'The mould is as long as a boat. The little hammer fits the hollow between its teeth.'),
   {...ask(ulla,'There’s the nick in it. See? Little tooth. She bit down to pull her hand out while I was taking the cast. They’ve made the nick big enough to stand in.\n\nSomebody took the one she sent back and built it into a ship.','A child’s bite is in the ship’s iron.'),
    memory:{id:'tide.nail',hand:'Hold the lamp. I can do this bit myself now.',show:'Give us your hand. Lay it over mine. Steady. A little more.'}}
  ],'Rain Gutter · stitch a shield at the basin. Vara has taken in a coat.',{requires:['tide.other'],rank:4}),
 job('coat',vara,'A coat to come home in',
  'There was a time when I could send a child out in this coat and tell by the warmth of the sleeve how far she’d got. A most improper use of the child.\n\nAt the Inland Light, put an ember in the empty sleeve and turn Martin’s shutter. See if you can call the warmth home.',[
   lesson('inland-light',[0,0],4,'Climb to the lantern gallery','climb',null,'The sleeve hangs by the brass shutter.'),
   lesson('inland-light',[0,-1.6],3,'Banked Ember in the indigo sleeve','ember',[1.32,-1.55,1.2],'The end of the sleeve turns towards home.'),
   lesson('inland-light',[0,-1.6],3,'Flash the brass shutter west','shutter',null,'There is a thread of light coming back.'),
   lesson('inland-light',[0,-1.6],3,'Homeward on the warm sleeve','homeward',[1.32,-1.55,1.2],'The outside is cool. The inside has burnt right through.'),
   {...ask(vara,'It came back without a hand in it. All the way home. I should like to be alone for a little while.','A coat could have taken a child’s place.'),
    memory:{id:'tide.yards',teacher:'I had them write down all the things that might be sent out in place of a child. My coat was the first.',pupil:'My teacher has drawn a coat on the board. I had to lift her up to put the hook in.'}},
   {do:'choose',who:vara,label:'Decide who learns the return',text:'There. I’m ready. You’ll have to teach me. I’d like to start at the very beginning.',
    options:[
     {say:'Come in with the others. Everybody learns it.',end:'class',after:'Vara puts her slate on the lowest desk. She has brought an apple.'},
     {say:'Two keepers. One sends, the other calls home.',end:'pair',after:'She takes a pair of scissors to the coat. She leaves a pocket in each half.'}]}
  ],'Homeward learned. Hess has found a tender at the old scow.',{requires:['tide.mould'],rank:4}),
 job('tender',hess,'The sick ship',
  'I have had my reply. A boatload of patients. Each is entered on the manifest by weight.\n\nShe’s alongside the old scow. Go in after dark, or give the watch a little smoke to look at. Quiet the gangplank. The clamp is between the two beds. There are men on the bank who will be very anxious to keep it shut.',[
   {...ask(tern,'When the cord lights up, get your hand under it. Unclasp. Then get off. They’ve got a man watching for the light.','Tern showed me the way aboard.'),
    memory:{id:'tide.walkers',stay:'She’s made up a bed for you. Second one in. You can go aboard with the linen.',path:'There’s a heel mark cut under the bow. Go up by the foot of the bed. She’ll be on the other side.'}},
   lesson('stop-barge-keel',[8,21],5,'Under smoke or after dark · Hush on the gangplank','hush',[8,24,1.6],'Nobody on the bank heard my step.'),
   {...lesson('stop-barge-keel',[8,27.5],2.1,'Board the tender between the beds','board',null,'Both women are awake. Neither has a hand free.'),
    ifDone:{id:'tide.walkers',end:'path',other:lesson('stop-barge-keel',[6.9,26],1.06,'Board by the heel marks at the foot of the bed','board',null,'A heel taps once on the boards. The other woman answers.')}},
   lesson('stop-barge-keel',[8,27.5],3,'Unclasp the lit cord','unclasp',[8,29,1.2],'A white stroke goes in. On the way back it takes the light out of every lamp it passes.'),
   {do:'clear',at:'stop-barge-keel',x:8,z:14,r:9,n:3,roster:['corsair','bandit','archer'],grade:3,who:'the clamp guards',log:'They were carrying a clean set of clamps.'},
   ask(hess,'The man in the grey hood gave a signal. The light came out of the iron ship. We knew that much.\n\nI thought they fired something black at the Cut. They sent a light in and called it home. Everything it touched came with it.','The black stroke was the return.')
  ],'Unclasp learned. Nim has asked for a wash day.',{requires:['tide.coat'],rank:4}),
 job('linen',nim,'The washing',
  'Six shirts. There’s a date inside each collar. Will you wet them for me? It brings the writing up. Then hang them out. Earliest first. I’d like to see which one’s mine.',[
   find(pool,[0,2.9],2.5,'Soak the collars','The years come up in brown thread. Two hundred years between the first and the last. All six are marked NIM.'),
   find(pool,[-3,6.6],2,'Hang the oldest shirt at the door end','The first burn is on the inside of the arm.'),
   find(pool,[0,6.6],2,'Hang the middle pair','Smaller and smaller cuffs. The fourth has a string to pull the hand free.'),
   find(pool,[3,6.6],2,'Hang the last three','The string has been cut off the sixth.'),
   {...ask(tern,'They’ve each put a light behind their own. See the first one? That’s hers. She was first in the chair.\n\nNobody’s put a light behind the last one.', 'The last shirt is still dark.'),
    memory:{id:'tide.other',home:'There’s a pear on the step. He’s sent you the half without the pips.',speak:'Benji stood up and held out his hand. He’d written “heavy” on it. He had to read it to them.'}},
   lesson(pool,[4.4,5],6,'Weak Light on the last cuff','light',[4.4,6.6,1.4],'There is a hand on the catch in the shadow. A grown hand.'),
   {do:'choose',who:nim,label:'Hear Nim’s answer',text:'That’s mine too. The hand.\n\nShe said stop. I heard her. I could hear everybody breathing in the room above us. I thought if I let go they might all wake up.\n\nI held it shut.\n\nShe’s here. She’d like my chair.',
    options:[
     {say:'Give her the chair and the keys.',end:'leave',after:'Nim has to tell her which key sticks. They go to try it together.'},
     {say:'Give her the chair. Stay and learn from her.',end:'learn',after:'The woman asks for a glass of water. Nim brings it. “Sit down,” the woman says. “I can hold it.”'}]}
  ],'Tidecaller · a place for an apprentice. Nim is waiting for morning.',{requires:['tide.tender'],rank:4}),
 job('plait',nim,'One plait',
  'I’d like to do my hair. Both hands, just for a morning.\n\nThere’s one turn left in the old hand on the north bank. Take it from me. Pin it to the stone. Open the catch. It’ll get very hot.\n\nWhen I say stop, please.',[
   lesson(pool,northLip,5,'Relief on the bronze palm','relief',[-51,-41.6,2],'The heat is coming up through the stone.'),
   lesson(pool,northLip,5,'Earth Pin in the foot of the ring','pin',[-51,-41.6,2],'The stroke runs down the ring. A spring shows between the fingers.'),
   lesson(pool,northLip,5,'Unclasp the palm','unclasp',[-51,-41.6,2],'The water behind me has begun to boil.'),
   lesson(pool,northLip,5,'“Stop.” Release Relief on the wheel','release',null,'I opened my hand. The water fell back into the lake.'),
   {...ask(nim,'I’ve got it all up except this bit. Can you see?\n\nDon’t help.\n\nI’d like to have another go.', 'Nim did her own hair.'),
    memory:{id:'tide.linen',leave:'I slept in the room by the kitchen. In the morning nobody came to ask me anything.',learn:'She’s given me the morning off. I asked her what for. She said I’d think of something.'}},
   {do:'choose',who:vara,label:'Give the school an answer',
    memory:{id:'tide.coat',class:'The whole class turned up to open the school. There was a very long argument about who should get to turn the key.',pair:'Two keepers came to open the school. They’d sewn the coat up again. They put an arm apiece in it.'},
    text:'Hess has had a second letter. It is addressed to the children. I wonder where we ought to send it.',
    options:[
     {say:'Bring the school aboard. We’ll take it to them.',end:'school',after:'The first lesson is how to come home. Nim puts a peg in the end of her plait. It holds.'},
     {say:'Keep a bed here for anyone who needs an hour.',end:'refuge',after:'A woman comes in with a sleeping boy. She asks how much. Nim holds out both hands.'}]}
  ],'The hand is yours.',{requires:['tide.linen'],rank:5})
]

// Visiting teachers take a place at the local counter. Each demonstration
// uses a spell the student already knows, outside the school's practice area.
export const contacts=[{
 id:'tide.soles',giver:'elm.local',guest:'Nim Rill',board:'Tidecallers',kind:'mystery',
 title:'On the soles of your boots',requires:['tide.kettle'],
 offer:'I’m teaching the ferrymen to count their passengers in the dark. A lamp overhead gets you hats. I need the feet. Take a light down to the quay, will you?',
 ask:'How low do you want it?',
 steps:[lesson(null,[-13436.4,831.8],4,'On the quay, look straight down and cast Weak Light','carry',null,
  'One pair of boots has four soles. There’s a little pair tied to the big ones.')],
 turnIn:'Ah. That’s my grandson. His dad lets him stand on his toes to learn the steps. We’d better count hats as well.',reward:{gold:12}
},{
 id:'tide.noon',giver:'saint.market',guest:'Vara Pell',board:'Tidecallers',kind:'mystery',
 title:'The short measure',requires:['tide.wash'],
 offer:'The cloth men measure a yard by the shadow of the arch at noon. Yesterday my yard of linen came up to here. See where I’ve had to let the hem down?',
 ask:'Let’s keep the shadow for once.',
 steps:[lesson(null,[-6522.1,-12496.2],4,'Cast Borrowed Light on the paving at the mark','borrow',[-6521.1,-12496,3],
  'One edge stays put. The other runs over the paving. By evening I could buy a sail for the price of a handkerchief.')],
 turnIn:'They’ve put a brass rule in the square. I had to stand there till four to get them to do it. Would you like some linen?',reward:{cloth:3}
},{
 id:'tide.heels',giver:'crown.local',guest:'Hess Rush',board:'Tidecallers',kind:'mystery',
 title:'One man behind',requires:['tide.here'],
 offer:'There’s somebody a pace behind the watch. I hear him every time they come up from the lake. I’ve counted the men. Nobody missing, nobody over.',
 ask:'I’ll give him a quiet stretch of road.',
 steps:[lesson(null,[33136.4,-8519.6],4,'Cast Hush on the road at the mark','hush',[33136.7,-8520.6,3],
  'The boots go quiet. One last footfall comes back from the wall. Then a little cough.')],
 turnIn:'I tried it myself. That cough is mine. All these years I’ve been collecting echoes and this is the first one to follow me home.',reward:{gold:18}
}]
