import {crowns} from '../purse.js'
import {house} from '../driftingHouse.js'
export const order={
 id:'redwake',name:'Redwake',colour:'#f29583',mark:'lock',house:'The Drifting House',
 directions:'Ask Nan Plumb in the market at Narrow Port about the boots. The Drifting House is a black funeral barge among the wooded islets of South Bay. Follow it on the chart.',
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
 // The sealed instructions travel in Sim's casks. The Factor still has
 // to go back to the House for the vote, even on a frozen lake.
 const letter={rate:'Last',pine:'Hem',sock:'Patch',captain:'Sounding'}[id]
 quests.push({id:'red.'+id,title,kind,giver,offer,ask,steps,reward,after,order:'redwake',
  ...(letter?{giver:'salt.market',letter:true,guest:letter}:{}),
  rank:order.ranks.filter(rank=>quests.length>=rank.need).length,requires:prior?[prior.id]:[],together:{gold:4},changes:{redwake:true}})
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
  winter(work('stitch',-13410.41,800.75,2.2,'Feel under the tongue in the shallows.','A red thread traces the shore of South Bay. A little black barge sits between two islands.'),'Lift the tongue on the sledge. Find the red thread.'),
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
  winter(work('aboard',0,7,3,'Bring the six to South Bay. Meet the House at the stern.','Six pairs of wet feet on the deck.',house),'Bring the six over the ice to South Bay. Board by either low step.','Six pairs of boots thaw by the stove.'),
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
  decide(-2168.72,-9002.22,'By the tender','The tow carries winter food. Use your own name and the Salt Scales issue a warrant for '+crowns(24)+'. A Cutwarden on a Redwake job loses their place. Returning costs '+crowns(60)+'.',
   {say:'Fly the green. Let the Pines answer for it.',end:'pine',after:'One winter tow impounded. The watch chalks a price on her bow.'},
   {say:'Sign my own name. Take the warrant and any expulsion.',end:'own',after:'The tow goes free. A copy of the order follows me home.'}),
  winter(work('halyard',-2183,-8962,3,'Swim or row beside the tender. Haul when the inspector turns.','The colours go up.'),'Kneel beside the tender sledge. Pull when the inspector turns.'),
  winter(quay('inspect',-2179.75,-9012.39,'Hood the lantern. Stand still for inspection.','The inspector stamps the false order.'),'Stand still on the ice road. Keep the lantern out.')
 ],{gold:65},'The watch sends the order to muster.')
const ports=(z,n,log)=>work('ports',-2148,z,2.45,'Port '+n+' · Stop beside the hull. Look in with the lantern.',log)
chapter('sock','All hands ashore','rescue',patch,
 'Give them the paid-off call. Two short, one long. Then look through every open port. Last time a man slept through it and they found him in the mud.',
 'I’ll count boots before we touch a plug.',[
  quay('muster',-2168.72,-9002.22,'At the net reels, raise a lamp for the paid-off call.','Boots hit the boards in a rush.'),
  ports(-8929,1,'Empty hammocks.'),ports(-8921,2,'Three guns. Four stockings drying.'),
  quay('tally',-2203.29,-9034.07,'Crouch to count the boots at the head of the pier.','One pair short. The deaf gunner.'),
  winter(work('sock',-2148,-8921,2.45,'Go back. Swim to the last port and tap the hull.','He waves me away. Goes below. Comes back with the sock.'),'Kneel and tap at the ice ladder. Give him a moment to fetch the sock.'),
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
    then:[winter(work('warp',-2148,-8932,3,'Row or swim to the head rope. Pull as it goes slack.','The ship swings out of the channel.'),'Kneel at the head rope. Saw the ice while the line is slack.')],
    after:'The tow slips through. Crimp saves his guns.'}),
   memory:{id:'red.rate',rate:'Only one man left on the search lamp. He has to wind it back himself.',chest:'The patrol can light you up. They have nothing to fire.'}},
  plug(-8929),plug(-8921),
  winter(work('founder',-2163,-8935,4,'Get clear. Watch the stern go under.','The masthead tips. A hat comes up.'),'Get clear of the split in the ice. Watch the stern go under.'),
  ask(hem,'Crimp got off dry. His hat didn’t. You sit at my end now. Two votes split, you say who walks out. You’ll wish you were still diving.','I have the casting vote at the coffin table.')
 ],{gold:93},'The House prepares to slip her cable.')


const aboard=(k,x,z,label,log)=>work(k,x,z,1.9,label,log,house)
chapter('peg','The seventh peg','mystery',last,
 'Hem wants us ready by dawn. Try telling the lake. Give us a hand with the rack. Mind that last peg. It’ll take two men to lift a pair of shoes off it.',
 'What have you put in them?',[
  aboard('lift',1.8,-7.8,'Take the end of the rack. Stand still with both hands free.','A heel drops off. There’s a wedge inside.'),
  aboard('wedge',.33,-7.5,'Kneel by the seventh peg. Prise out the wedge.','Six stacks of half coins. Six suppers a day.'),
  ask(hem,'Aye. I knew. Crimp pays him to stay dead. Patch buys food. Six mouths, three heels. I put soup on the bill for a burial. Nobody asks how much a dead man eats.','Patch walks to collect the money every day.')
 ],{gold:52},'One half coin stays in the wedge.')
chapter('widow','A widow’s allowance','mystery',nan,
 'Annis says she’s seen another wedge like it. Sit down with her at the inn. She won’t talk till you’ve played. If she offers you pie, say no. She can see your hand in the spoon.',
 'I’ll stake the wedge.',[
  work('annis',-13422.43,815.93,3.55,'Play Three Waters with Annis at the inn. Finish the match, win or lose.','Annis gives me the wedge back with a half coin pressed into it.'),
  choose(nan,'Hold it to this one. See where my knife slipped? I paid Crimp to find my husband’s body. He sent the money back to him. All those days I went without a fire.',
   {say:'The fees are yours. Get in some wood.',end:'nan',reward:{gold:0},after:'Nan sends for two loads. They are still carrying wood in at dark.'},
   {say:'Pay the passage for the six. I’ll keep my share.',end:'passage',after:'Nan writes six tickets. She turns the seventh over, then puts it away.'})
 ],{gold:49},'The two halves fit.')
const deckChoice=(text,...opts)=>({...decide(0,7,'At the stern',text,...opts),at:house,y:.94})
const yieldOption={say:'Surrender. Put my sword down.',end:'yield',reward:{gold:0},after:'Patch kicks both swords over the side. His hand is shaking.'}
const picket=(x,z,side)=>winter(work('picket',x,z,4,'Row the '+side+' agent past the picket. Stop when the sentry turns.','One agent gets past the other’s picket.'),
 'Take the '+side+' agent by sledge. Stop when the sentry turns.')
chapter('decline','I decline','bandits',hem,
 'Crimp sent them a fresh rubbing. See that little nick? Last made it yesterday. They know. Both men say one more death and we can go home. Your vote, Factor.',
 'Say his name.',[
  choose(hem,'Patch. Ninety crowns. Their men stand down when he stops breathing. Or you take the two of them through the pickets to talk. That pays nothing.',
   {say:'I decline. Fetch their coats.',end:'refuse',reward:{gold:0},
    then:[picket(632,1795,'Pine'),picket(652,1793,'Lodge'),
     ask(dura,'Put them here. No, closer. One blanket. They’ll have to speak if they want to turn over.','The agents agree to hear the six.')],after:'Two coats hang on one peg.'},
   {say:'Take the contract. Face Patch at the stern. I can still surrender.',then:[
    aboard('duel',0,7,'Draw your sword. Guard two cuts. Surrender at any time.','Patch checks his swing.'),
    {...deckChoice('He gives you room to get up. “Go on. I only need to keep you here till they get off.”',
     yieldOption,{say:'Twist the blade out of his grip.',end:'disarm',reward:{gold:0},after:'He sits down hard. The six have gone.'},
     {say:'Keep fighting. One more decision before a lethal blow.',then:[
      deckChoice('Patch raises his sword again. This is your last chance to stop. Killing him is permanent.',
       yieldOption,{say:'Fight to the death. Kill Patch.',end:'dead',after:'Ninety crowns. One boot rests against the rail. The other goes over.'})]}),
     yielded:deckChoice('The swords are down. He waits for you to get your breath back.',yieldOption)}
   ]})
 ],{gold:90},'The contracts are closed.')
const drum=(x,side)=>aboard('teeth',x,6,'Kneel at the '+side+' capstan. Pull on the missing beat.','A bad tooth skips. Both crews turn round.')
chapter('sound','The missing sound','mystery',sounding,
 'Two little boats. Six people. Each agent wants his own men to speak first. Help me bring both in at once. Listen to the turn of the drum. There is a space in it.',
 'I’ll take the lines.',[
  drum(-3.8,'left'),drum(3.8,'right'),
  {...ask(sounding,'They all feel that little miss. The fire boat has it too. Patch names her. Crimp’s own launch. We ask each one again. The space is there, each time.','All six heard the same winch.'),
   ifDone:{id:'red.decline',end:'dead',other:ask(nan,'A winch with a tooth missing? I sold Crimp the spare myself. He’s had it in the box for a year. Too mean to pay for fitting.','Nan kept the receipt.')}} ,
  ask(hem,'Six stories. Same noise. Our men quit shouting halfway through. Fetch Crimp. Bring his colours.','The agents call off the pickets.')
 ],{gold:66},'Two lines made fast at the same height.')
chapter('mist','A man in the fog','hunt',dura,
 'Look at the clay. Two square heels and a thumb where he bent down to shove off. Crimp. Rows like he walks. Drags his left. Listen for the scrape.',
 'Which boat?',[
  {...quay('clay',596.32,1815.85,'Kneel by the clay marks. Follow the square heel.','The left print goes right to the water.'),
   ifDone:{id:'red.well',end:'witness',other:ask(dura,'Your lad’s back. Points with his chin. Don’t turn. Little boat, red rag, bad oar. He’s still got your cup.','The ferry spy points out Crimp.')}} ,
  decide(583.9,1794.15,'At the scrape of an oar','Steel at his hip. A red pennant tied round the loom of the dragging oar.',
   {say:'Take his pennant in the fog. Nobody sees a blade.',end:'fog',then:[
    winter(work('oar',632,1795,4,'Follow the scrape in lake fog. Swim or row, lantern out.','The oar catches on a line.'),'Follow the furrow through lake fog. Stay low on the ice.'),
    winter(work('pennant',652,1793,3,'Dive beside the blade. Cut the pennant free.','His crew haul him in by the painter.'),'Lie flat. Cut the red thread below the sledge runner.')],
    after:'Crimp calls for an escort. His own hands give him one.'},
   {say:'Call him in. Meet him with a sword on the pier.',end:'steel',then:[
    quay('bind',591.35,1807.17,'Face Crimp with a sword. Guard his cuts to bind his blade.','Crimp drops the sword. His crew close round him.')],
    after:'He asks how long they mean to keep him. They charge him by the day.'}),
  ask(dura,'I gave him the better coat. He thinks that means we like him. It’s a long walk. I don’t want to carry him.','Crimp faces both crews.')
 ],{gold:89},'The command pennant goes to Hem.')
chapter('table','The length of the table','mystery',hem,
 'Seat them one at each end. Give the short one the lid to sit on. Put down the orders. Colours in the middle. Then you tell them whose hand you used at the inspection.',
 'I’ll lay it all out.',[
  aboard('papers',0,2.6,'Set both orders on the coffin. Keep your hands empty.','The seals match.'),
  aboard('thread',0,.8,'Kneel to spread the colours between the agents.','The inspection stamp goes beside the green.'),
  {...choose(hem,'The watch sells that tow at first light. Give up your berth and I can buy her back. Stay quiet and the Pines pay for the work we did.',
    {say:'Clear the Pines. Take my hidden berth.',end:'confess',after:'The chalk comes off the tow. My boat goes outside.'},
    {say:'Keep my berth. Say nothing.',end:'auction',after:'The auctioneer gets two bids. Both from Crimp’s cousins.'}),
   ifDone:{id:'red.pine',end:'own',other:ask(hem,'Your own name. Hard to read. Were you shaking? Good. I was afraid you’d started to enjoy it. The tow’s safe.','The Pines keep their tow and I keep my berth.')}}
 ],{gold:54},'The watch has the right name.')
chapter('black','The black seal','mystery',sounding,
 'One of them writes. The other waits. I hear the point catch in the grain. They have left six spaces. Hem keeps a book with every name in it. Please leave those spaces empty.',
 'What can I put up instead?',[
  choose(hem,'They want a surety. Give them my accounts. They get my share of every burial till it’s paid. Or burn the book. No fee for you then. If the six go missing, they come for you.',
   {say:'Give them the accounts. Fold the page with the names inside.',end:'books',then:[aboard('fold',0,1.8,'Kneel and seal the folded book across the names.','The agents seal the page shut.')],after:'Hem puts her share on the table.'},
   {say:'I’ll stand surety. Burn the book and keep my fee.',end:'surety',reward:{gold:0},then:[aboard('burn',0,-5.45,'Light the lantern at the stove. Feed in the names.','The last page curls up like a shaving.')],after:'One name stands for six.'}),
  ask(last,'Two signatures. One open coffin for the deeds. And one deaf gunner looking for work. Put him on the boarding watch. He reads a man’s shoulders better than I read print.','The gunner offers a second blade aboard.')
 ],{gold:108},'Last cuts a black seal.')
const shoes=(x,z,n,line)=>winter(quay('shoes',x,z,'Carry pair '+n+' up from the quay. Stop and put them down with both hands free.',line),'Carry pair '+n+' up the gritted boards. Stop with both hands free.')
chapter('home','The walk home','rescue',last,
 'Take the shoes home. In pairs, please. Last time we did this there were two men left at the end with three left feet and a dancing slipper. I’ll bring the last pair.',
 'Leave the wedge in.',[
  shoes(-13465,777.84,1,'Two sisters argue over who gets the first hug.'),
  shoes(-13452.58,799.54,2,'The little knife cuts the string. Four home.'),
  shoes(-13441.65,818.63,3,'The last two take off their shoes to feel the stones.'),
  {...ask(nan,'I heard him before I turned round. I’ve put his boots outside. He can start there. When he’s ready to tell me himself he can knock.','Nan sets the boots outside.'),
   ifDone:{id:'red.late',end:'truth',other:ask(nan,'I heard that wedge three houses off. I thought I’d make him knock. I had the door open before he got to the step. Go on in. He’s put the kettle on.','Nan opens the door.')},
   unless:{id:'red.decline',end:'dead',other:ask(nan,'Give me the wedge. There. For three years I’ve had a book under that leg. Now the table stands level. Sit down. There’s tea.','The table stands level.')} }
 ],{gold:0},'Seven bare pegs. Last still dusts them.')

export const contacts=[{
 id:'red.sizes',title:'A size too small',kind:'smuggling',giver:nan,requires:['red.sole'],
 offer:'There’s red thread on the boot rack again. The levy men want anyone who fills a size nine. Shift the labels at the quay. I’ll keep them here trying on eights.',
 ask:'I’ll switch the nines.',steps:[work('labels',-13442.64,816.9,2,'Kneel by the boot rack. Switch the levy tags when the clerk turns.','The size nines now fit exactly nobody.')],
 turnIn:'They tested the boots on their own sergeant. He’s out of the levy too.',reward:{gold:18}
}]
function thread(id,title,giver,offer,answer,step,turnIn){
 contacts.push({id:'red.'+id,title,kind:'smuggling',giver,requires:['red.sole'],offer,ask:answer,steps:[step],turnIn,reward:{gold:21}})
}
thread('staves','A knock for supper',sim,
 'Thread on my hoops. The man inside waits for two knocks. One means the watch. Please keep the third for another day.',
 'Two, then silence.',quay('knock',-2187.11,-9019.16,'Crouch. Tap twice on the cask while the watch turns.','A quiet knock comes back.'),
 'The lid lifts. He takes a breath and asks for salt. He eats well for a dead man.')
thread('print','Left for right',dura,
 'Red thread in my clay. Someone’s planted my lad’s left boot on the pier. He’s got two left feet now. Smudge one before they count.',
 'Which one?',quay('smear',602.28,1826.26,'Lie low in the clay. Rub out the deeper heel.','The second trail ends in a scuff.'),
 'He’s wearing them both. Look at him run. Never seen him late for work this early.')
thread('plot','Room for a knife','saint.local',
 'There is a hum in my spade. A red thread too. One man waits for another. If you put the knife in the empty bed, they may both walk home.',
 'Leave me the spade.',quay('bury',-6542.88,-12503.84,'Kneel with hands free at the empty bed beside the pier. Bury the blade.','The handle goes under. Two sets of steps go by.'),
 'I feel them both coming back. Each thinks the other has the knife.')
thread('glass','The short wick','lamp.market',
 'Three turns of red round my glass. The search lamp’s catching every hand that slips out for a kiss. Give the screw half a turn while the keeper yawns.',
 'Just half.',quay('dim',-20469,-8075.78,'Crouch by the glass. Hood your light and turn the screw as he yawns.','The lamp lights the tops of the masts.'),
 'Four couples came in for wicks. One was the keeper. Didn’t charge him.')
thread('rosin','The wrong door','pine.market',
 'I tied that thread to the rosin in autumn. The seal on the little door has held for seventeen years. Today I heard someone try it from inside.',
 'I’ll warm it.',quay('resin',28678.66,12729.46,'Hold a lantern still against the sealed hatch.','The seal softens. A little hand pulls the hatch shut.'),
 'A grown man. I recognised his signet. I have let him believe his disguise was quite perfect.')
thread('collar','Best shirt','crown.local',
 'Red on the washline. See the name? No, underneath. They turn a collar over and there you are, counted, signed, off to sea. He’s a good singer. I need him here.',
 'I’ll wash the ink out.',quay('rinse',33125.04,-8481.15,'Kneel by the wash tub. Scrub the collar while the sheets hide you.','The ink comes out with the soap.'),
 'Did you hear him? Top of the scale, clear as a bell. Oh. That was his sister. Better still.')
