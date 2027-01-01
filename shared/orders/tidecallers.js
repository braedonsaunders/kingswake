import {pool,northLip,southLip,gap} from "../stillPool.js"
export const order={
 id:'tidecallers',name:'Tidecallers',colour:'#a4c9fe',mark:'wonders',house:'The Still Pool',
 line:'Read the marks below the waterline. Learn which spells held the lake shut.',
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

const benji='reef-salvagers.benji',nim='still-pool.nim',ulla='still-pool.ulla',tern='still-pool.tern',vara='still-pool.vara'
const find=(at,[x,z],r,label,text,log=text)=>({do:'find',at,x,z,r,label,text,log})
const lesson=(at,feet,r,label,rite,aim,log)=>({...find(at,feet,r,label,'',log),rite,aim})
const ask=(who,text,log)=>({do:'ask',who,text,log})
const job=(id,giver,title,offer,steps,after,extra={})=>({id:'tide.'+id,order:order.id,rank:1,kind:'mystery',giver,title,offer,steps,after,reward:{},...extra})
export const quests=[
 job('kettle',benji,'Somebody wants the kettle',
  'Hold my hand a little. It has been going into the fire while I sleep.\n\nLast night I kept awake to see what it wanted. It took the kettle off. It put it down very carefully, where a small person could get at it.',[
   lesson('reef-salvagers',[3,2],5,'Cast Weak Light under the kettle','light',[3,1,2.3],'The kettle casts a shadow on the lean-to.'),
   find('reef-salvagers',[6,0],3,'Trace the fingers on the canvas','Five little fingers take three strands of hair, pass one over the other, miss, start again. The little finger bends the wrong way.','A child is trying to plait her hair.'),
   ask(benji,'I have no hair.\n\nHe waits, with his hand open, until you give him yours. He folds it round a rubbing of two palms.\n\nThere. That is how we ask to come in. Take her down to the north lip of the island. Put a light on the water. Then put one on yourself.','Benji folded my hand round an invitation.')
  ],'From the north. Look for the hand with the crooked finger.',{next:'tide.crossing',ask:'I’ll hold it.'}),
 job('crossing',benji,'The island in the other hand',
  'The north inlet. Light on the water first, then a light of your own. I will keep the kettle off until you get back.',[
   lesson(pool,northLip,5,'Weak Light on the palm in the water','light',[-63,-40,4],'The windows stay when the light moves.'),
   lesson(pool,southLip,4,'At the second palm, look down and cast Weak Light','carry',null,'A window is missing. I can stand in it.'),
   lesson(pool,gap,1.6,'Walk through the empty window','window',null,'The roof in the water came up dripping.')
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
  ],'Relief learned.',{requires:['tide.catch'],rank:2})
]
