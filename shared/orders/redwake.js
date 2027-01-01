import {house} from '../driftingHouse.js'
export const order={
 id:'redwake',name:'Redwake',colour:'#f29583',mark:'lock',house:'The Drifting House',
 line:'Board in the dark. Leave a ship sinking at anchor and a different name on the warrant.',
 ranks:[
  {name:'Passenger',need:0,gives:'A berth on the barge'},
  {name:'Knife',need:4,gives:'A red lining for your cloak',keep:'red-lining'},
  {name:'Diver',need:8,gives:'A hidden berth for your boat'},
  {name:'Factor',need:13,gives:'A say in who gets spared'},
  {name:'Black Seal',need:20,gives:'A second blade aboard'}
 ]
}
export const quests=[]
const nan='elm.market',hem=house+'.hem',last=house+'.last',sounding=house+'.sounding',patch=house+'.patch'
order.greetings={
 [hem]:['Passenger. Take a breath.','Knife. Give me a hand with this end.','Diver. Dry off first.','Factor. Read it twice.','Black Seal. Sit here. I’ll stand.'],
 [last]:['Passenger. Both feet on the paper.','Knife. Edge up, please.','Diver. Two lead soles?','Factor. One account left.','Black Seal. You owe me a heel.'],
 [sounding]:['Passenger. I feel you.','Knife. A softer step.','Diver. Water in one ear.','Factor. Sit beside me.','Black Seal. Let us listen.'],
 [patch]:['Passenger. They let you sit up?','Knife. Does she know you do this?','Diver. How deep is it?','Factor. Is my name in there?','Black Seal. You found your way back.']
}
function chapter(id,title,kind,giver,offer,ask,steps,reward,after){
 const prior=quests.at(-1)
 quests.push({id:'red.'+id,title,kind,giver,offer,ask,steps,reward,after,order:'redwake',
  rank:quests.length<4?1:quests.length<8?2:quests.length<13?3:quests.length<20?4:5,requires:prior?[prior.id]:[],together:{gold:4},changes:{redwake:true}})
}
const ask=(who,text,log)=>({do:'ask',who,text,log})
const choose=(who,text,...options)=>({do:'choose',who,text,options})
const work=(trick,x,z,r,label,log,at)=>({do:'reach',trick,x,z,r,label,log,at})
const winter=(step,label,log=step.log)=>({...step,ice:{...step,frozen:true,label,log}})
const ferry='goose-channel-ferry'
chapter('sole','A third sole','mystery',nan,
 'Third time I’ve had these in for repair. See that slant? My husband wore a heel down like that. There’s a stone in the yard with his name on it. I’d like to know where he’s walking. Follow the fellow who collects them. After dark.',
 'I’ll keep back till he stops.',[
  work('trail',-13397.76,802.72,3,'After dark, crouch at the east end of the quay. Wait till the customer turns away.','He carries the boots by their laces.'),
  winter(work('heels',-13405.57,799.13,2.7,'Keep low behind him. Stop when he looks round.','He wades in with both boots above his head.'),'Creep along the snow bank. Stop when he looks round.','He holds the boots up by their laces. His tracks end at a sledge.'),
  winter(work('stitch',-13410.41,800.75,2.2,'Feel under the tongue in the shallows.','A red thread stitches the outline of a funeral barge.'),'Lift the tongue on the sledge. Find the red thread.'),
  ask(hem,'You found us by the stitch? Last, you fool. That was meant for the pilot. Well. How tall are you?','The undertaker knows the owner of the boots.')
 ],{gold:17,cloth:1},'Hem lays a tape along the empty box.')
const passage=(k,label,cold,log)=>winter(work(k,-9,1,2.5,label,log,house),cold)
chapter('measure','Measure me','rescue',hem,
 'He’s scared of the dark. I said he could open it himself. Now he wants to know how. Get in the spare. Lie flat. Feel for a knot under your left thumb. Push up.',
 'Leave the nails out.',[
  work('catch',0,1.8,1.35,'Lie flat in the open coffin. Hold still till the catch gives.', 'The latch clicks. Light slips in along the seam.',house),
  choose(hem,'Hear him breathing? Three boards away. They’ll lift the lid if they hear that. How do we get him past?',
   {say:'I’ll wedge the lid open a finger and go with him.',end:'finger',then:[passage('lid','Row the box through the gap in the light.','Draw the coffin sledge past the light. Stay low.','He counted the stars he could see through the gap. One.') ]},
   {say:'I’ll go over the side with him. Leave the box.',end:'water',then:[passage('dip','Swim him past the lamp. Dive when it swings round.','Cross the ice beside him. Lie flat when the light comes round.','He kept hold of my little finger all the way.')]}),
  ask(hem,'He’s asleep. Wanted the lid shut in the end. Said I snored.','The passenger has a bunk.')
 ],{gold:29,oil:2},'There is a strip of felt on the catch now.')
const stroke=(x,z,log)=>winter(work('stroke',x,z,5,'Row on the ferry’s clatter. Stop when it falls quiet.',log,ferry),'Pull the sledge on the bell. Stop between rings.')
chapter('wake','A short wake','smuggling',sounding,
 'There is a second pair of oars. When we stop, they stop. At Goose-Channel the ferry makes a great deal of noise. We can borrow some.',
 'How much time between strokes?',[
  stroke(0,65,'A second stroke. A little late.'),
  stroke(3,83,'A pine sprig in brass catches the light.'),
  {do:'choose',afloat:true,at:ferry,x:3,z:83,r:7,label:'Choose a wake',text:'The man in the other boat wears a Split Pine badge. He’s waiting for you to move.',
   options:[
    {say:'Slip back under the ferry bell.',end:'lost',then:[stroke(-9,63,'His oars go on without me.')]},
    {say:'Take the empty box out to a false grave.',end:'grave',then:[stroke(11,105,'He marks the grave very carefully. Then he takes his hat off.')]}]},
  ask(sounding,'He is gone. But there is a man in the shoe room. Each time he walks a length I feel one foot arrive early.','A pilot comes out of hiding.')
 ],{gold:37},'Last sets a second wooden foot on his bench.')
chapter('late','The customer is always late','feud',last,
 'I’ve had one pair on that peg three years. Three sets of soles and I’ve yet to finish them. Slip these on the lasts. Press down on each heel. Tell me which one rocks.',
 'Left foot first.',[
  work('heel',3.35,-4.1,1.35,'Kneel by the left last. Press the heel.','The left heel rocks. There’s a slot for a wedge.',house),
  work('toe',3.35,-6,1.35,'Press the right heel. Compare the wear.','The right one sits flat. Someone is limping down the boards.',house),
  choose(last,'Well? I’ve got the glue hot. Which one gets the wedge?',
   {say:'Left. Look at the slant.',end:'left',then:[ask(last,'Right. Left, I mean. Give it a minute to set.','The wedge fits exactly.')]},
   {say:'Right. The sound one.',end:'right',then:[ask(last,'Then he’ll go round in circles. Here. Feel that slot on the left?','Last prised the wedge out and fitted it to the left heel.')]}),
  ask(patch,'I took six off two burning boats. Hem said, stay dead till they’re home. They go tonight. Will you do one thing for me? Tell Nan it was quick.','Patch wants his wife to stop waiting.'),
  choose(nan,'You’ve got glue on your fingers. Well? Was there anybody there at the end?',
   {say:'There hasn’t been an end, Nan. I fitted him for a wedge.',end:'truth',then:[ask(nan,'That fool. That dear fool. I’ve been putting flowers on a stone and he’s been sending me his mending.','Nan knows.') ]},
   {say:'He went quickly. He didn’t suffer.',end:'lie',then:[ask(nan,'Thank you. I kept thinking of him taking a breath at the wrong time. I can put his things away now.','I told her what he asked me to.')]}),
  ask(hem,'Lift your arm. Vak. There. Red on the inside. Nobody sees it unless you turn your coat.','Hem stitched a red lining inside my cloak.')
 ],{gold:43},'A small knife fits the seam.')
chapter('fees','Two retainers','mystery',hem,
 'Two agents at Solder & Springs. Each thinks I work for him. Get under the pay table. Press warm wax up through the knot when they set their seals down. Keep your fingers clear.',
 'Whose money is it?',[
  work('wax',-2.8,1.5,1.65,'Lie flat beside the pay table. Press the wax when the hammer stops.','The Split Pines offer silver for Patch’s death.','tinker-wagon'),
  work('seal',-2.8,2.22,1.35,'Stay down for the second seal. Wait for the next pause.','Cinder Lodge offers its last tools. Same face. Same wedge.','tinker-wagon'),
  {do:'choose',at:'tinker-wagon',x:-2.8,z:2.2,r:3,label:'Divide the fees',text:'A saw. Two adzes. A box of little chisels with each size burnt into the lid. The other bag is heavy with silver.',
   options:[{say:'Take the silver. Put the tools back.',end:'tools'},{say:'Take both fees.',end:'both',reward:{gold:51,tools:2}}]},
  ask(hem,'One man. Two prices. They’ll want a body apiece. I’ll have to ask him which half he’s fondest of.','Both clans have paid to have Patch killed.')
 ],{gold:51},'Hem pins both rubbings to the same nail.')
const pair=(x,z,n,log)=>winter(work('sheets',x,z,2.1,'Pair '+n+' · Crouch beneath the sheet. A mate can draw the beam with a lantern.',log),'Pair '+n+' · Kneel behind the frozen sheet. A mate can draw the beam with a lantern.')
chapter('six','Six passengers','rescue',patch,
 'They got as far as the quay. Press gang at both ends. The wash is still out on the long pier at Narrow Port. A pair behind each sheet. Get them under cover and bring them back. I’ll tell Hem.',
 'We’ll use the wash.',[
  pair(-13445.13,812.56,1,'One pair. Two sisters, both trying to go last.'),
  pair(-13450.10,803.88,2,'Four. One man carries a little knife. He uses it to cut the washing down.'),
  pair(-13455.07,795.20,3,'Six. A woman has brought a change of clothes for everybody.'),
  winter(work('aboard',0,7,3,'Bring the six home to the stern of the House.','Six pairs of wet feet on the deck.',house),'Bring the six back over the ice. Board by either low step.','Six pairs of boots thaw by the stove.'),
  ask(patch,'I said just till tonight, didn’t I? That’s the third time I’ve said that. We’ll need the blankets back off the beds.','Patch stays dead another night.')
 ],{gold:62,cloth:3},'Six pairs of boots hang beside the pilot’s.')
const pistol=(x,z,name,log)=>winter(work('hymn',x,z,2,'Crouch by the '+name+' agent. Unload his pistol during the singing.',log),'Crouch by the '+name+' agent beside the funeral sledge. Work during the hymn.')
chapter('funeral','An excellent funeral','feud',hem,
 'Both want to see him buried. We can do that. They’ll bring pistols to church. When the singing starts, take the loads out. Leave the pistols. It’s a funeral. They’ll want to salute.',
 'Who’s going to speak?',[
  {...ask(nan,'I’ve brought his good shirt. The pocket’s on the wrong side. He never said. Will you tuck it in with him?','Nan has brought his shirt.'),
   ifDone:{id:'red.late',end:'truth',other:ask(nan,'I’m giving the eulogy. I’ve written a bit about his honesty. I hope he’s close enough to hear it.','Nan stands up to speak.')}} ,
  pistol(-13423.81,793.44,'Pine','One charge in my pocket.'),
  pistol(-13428.78,784.76,'Lodge','Two. They both stand up to claim the body.'),
  {do:'choose',x:-13431.76,z:779.55,r:4,label:'At the foot of the coffin',text:'Two dry clicks. Each agent has an end of the coffin. Neither will let the other look inside.',
   options:[{say:'Let them wrestle over it.',end:'wrestle',after:'They agree on joint custody. The box will spend alternate weeks with each clan.'},
    {say:'Tip it off the pier. Let them see what they bought.',end:'tip',after:'The lid falls open. Nan is the first to take off her hat.'}]}
 ],{gold:70},'The agents go home without a body.')

const sim='salt.market',dura='kiln.market'
const quay=(k,x,z,label,log)=>work(k,x,z,2.2,label,log)
const decide=(x,z,label,text,...options)=>({do:'choose',x,z,r:3.5,label,text,options})
chapter('well','Room underneath','rescue',sounding,
 'A little knock. There. Below your left foot. I knock twice. He gives me three. It is getting softer. Go down by the red float. Please.',
 'Keep knocking. He’ll hear you.',[
  winter(work('well',-8,-2,1.45,'Dive a metre below the red float. Lift the catch.','The man from the ferry comes up with a Lodge purse between his teeth.',house),
   'Kneel by the red float to cut the ice. Dive a metre through the hole and lift the catch.'),
  choose(sounding,'I feel his teeth on the cup. He is still shaking. The Lodge sends him after us. He says he can name the man who pays them.',
   {say:'Make him a bed. He’s done following us.',end:'shelter',after:'A dry blanket. A seventh bowl. The cup goes quiet.'},
   {say:'Send him back. I need him to pick out his man.',end:'witness',after:'He takes his wet things. Dry clothes would give him away.'}),
  ask(hem,'You found the well. Good. Tie up alongside. We’ll run your boat aft under the black sheet. No bailiff’s going to look in there twice.','Tie a skiff at the House to use the covered berth.')
 ],{gold:59},'The boat well is open again.')
chapter('barrel','A barrel goes uphill','mystery',sim,
 'My good cask is loose. I see it fall. I see it roll. I wait below. It goes up. Please. I want to know how it does this.',
 'Stay here. Catch it if it comes back.',[
  winter(quay('hoops',-2179.75,-9012.39,'Keep low by the cask. Let it pass while the line runs.','A cord goes through a hole in the boards.'),'Crouch by the ridge in the snow. A cord runs down through the boards.'),
  quay('bung',-2195.93,-9027.29,'Lie flat. Listen at the bung when the line goes slack.','Two crews below. Crimp charges each to protect it from the other.'),
  ask(sim,'I know both voices. They come here after work. They split a fish. How much does a man pay to be safe from his supper guest?','Crimp collects on both shores.')
 ],{gold:44},'Sim puts a knot in the cord. The next cask stops halfway.')
chapter('rate','The price of a day','smuggling',last,
 'Six chisels. Birch handles. Made them myself for the Lodge. Crimp’s got them down as wages for a day’s escort. Find his pay clerk on Crown Shore. See what a day costs.',
 'And if the smith sees me?',[
  {...quay('seam',-2203.29,-9034.07,'Lie flat. Slip under the canvas behind the smith when he turns.','The smith still misses his tools.'),
   ifDone:{id:'red.fees',end:'tools',other:quay('flap',-2203.29,-9034.07,'Step through the open flap beside the smith.','He recognises the hand that put the tools back. He holds the flap.')}} ,
  winter(quay('count',-2195.93,-9027.29,'Kneel beside the chest. Work while the clerk counts.','One crossing costs a penny. One escort costs a boat.'),'Kneel by the haul road. The clerk counts on bare fingers. Work while he counts.'),
  decide(-2195.93,-9027.29,'At the pay chest','Two columns. One pays the men. One buys powder. The clerk gets as far as eight and starts again.',
   {say:'Give the escort hands the ferry rate. Put the tools back.',end:'rate',after:'Three hands walk. The smith puts all six chisels in his apron.'},
   {say:'Take the powder money for the six.',end:'chest',after:'The smith gets his tools. The patrol gets three empty kegs.'})
 ],{gold:58},'The clerk takes off a shoe to get past ten.')
chapter('pine','Leave a pine in it','smuggling',hem,
 'Fly Split Pines green on his tender. Take this through inspection. It’ll empty his boat. The watch will take a tow for it. Pines have two. They can spare one.',
 'Who says they can spare it?',[
  decide(-2168.72,-9002.22,'By the tender','The tow carries winter food. Use your own name and the Salt Scales issue a 24 crown warrant. A Cutwarden on a Redwake job loses their place. Returning costs 60 crowns.',
   {say:'Fly the green. Let the Pines answer for it.',end:'pine',after:'One winter tow impounded. The watch chalks a price on her bow.'},
   {say:'Sign my own name. Take the warrant and any expulsion.',end:'own',after:'The tow goes free. A copy of the order follows me home.'}),
  winter(work('halyard',-2159.16,-8993.42,3,'Swim or row beside the tender. Haul when the inspector turns.','The colours go up.'),'Kneel beside the tender sledge. Pull when the inspector turns.'),
  winter(quay('inspect',-2179.75,-9012.39,'Hood the lantern. Stand still for inspection.','The inspector stamps the false order.'),'Stand still on the ice road. Keep the lantern out.')
 ],{gold:65},'The watch sends the order to muster.')
const ports=(z,n,log)=>work('ports',-2148,z,2.45,'Port '+n+' · Stop beside the hull. Look in with the lantern.',log)
chapter('sock','All hands ashore','rescue',patch,
 'Give them the paid-off call. Two short, one long. Then look through every open port. Last time a man slept through it and they found him in the mud.',
 'I’ll count boots before we touch a plug.',[
  quay('muster',-2168.72,-9002.22,'At the net reels, raise a lamp for the paid-off call.','Boots hit the boards in a rush.'),
  ports(-8985,1,'Empty hammocks.'),ports(-8977,2,'Three guns. Four stockings drying.'),
  quay('tally',-2203.29,-9034.07,'Crouch to count the boots at the head of the pier.','One pair short. The deaf gunner.'),
  winter(work('sock',-2148,-8977,2.45,'Go back. Swim to the last port and tap the hull.','He waves me away. Goes below. Comes back with the sock.'),'Kneel and tap at the ice ladder. Give him a moment to fetch the sock.'),
  ask(sim,'He comes in with one sock. He sits by the stove. He has a question. Does the order to leave the ship mean he loses the wool?','Sim gives him the rest of the ball.')
 ],{gold:61,cloth:2},'Every hand accounted for. One foot still cold.')
const plug=z=>winter(work('scuttle',-2148,z,1.85,'After dark, surface at the rope. Climb halfway and hold in shadow.','A plug comes loose. Water comes up.'),
 'After dark, lie flat on the ice at the scuttle. Wait for the beam to pass.')
chapter('captain','The dry captain','smuggling',sounding,
 'I can count the steps on shore. I cannot feel one foot aboard. Open her to the lake. First decide where you want her to lie. She is heavy. She stays there.',
 'I’ll go after dark.',[
  {...decide(-2168.72,-9002.22,'Choose her grave','The narrow channel runs between the stakes. The levies and the winter tow must use it.',
   {say:'Leave her across it. Trap the levies and the tow.',end:'block',after:'The tow waits with the levies. Crimp goes ashore with nothing.'},
   {say:'Warp her clear. Give Crimp time to get his guns away.',end:'warp',
    then:[winter(work('warp',-2148,-8988,3,'Row or swim to the head rope. Pull as it goes slack.','The ship swings out of the channel.'),'Kneel at the head rope. Saw the ice while the line is slack.')],
    after:'The tow slips through. Crimp saves his guns.'}),
   memory:{id:'red.rate',rate:'Only one man left on the search lamp. He has to wind it back himself.',chest:'The patrol can light you up. They have nothing to fire.'}},
  plug(-8985),plug(-8977),
  winter(work('founder',-2159.16,-8993.42,4,'Get clear. Watch the stern go under.','The masthead tips. A hat comes up.'),'Get clear of the split in the ice. Watch the stern go under.'),
  ask(hem,'Crimp got off dry. His hat didn’t. You sit at my end now. Two votes split, you say who walks out. You’ll wish you were still diving.','I have the casting vote at the coffin table.')
 ],{gold:93},'The House prepares to slip her cable.')


export const contacts=[{
 id:'red.sizes',title:'A size too small',kind:'smuggling',giver:nan,requires:['red.sole'],
 offer:'There’s red thread on the boot rack again. The levy men want anyone who fills a size nine. Shift the labels at the quay. I’ll keep them here trying on eights.',
 ask:'I’ll switch the nines.',steps:[work('labels',-13442.64,816.9,2,'Kneel by the boot rack. Switch the levy tags when the clerk turns.','The size nines now fit exactly nobody.')],
 turnIn:'They tested the boots on their own sergeant. He’s out of the levy too.',reward:{gold:18}
}]
