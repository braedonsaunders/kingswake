// Work on the way to Narrow Port. The first and last pages of the old
// crossing still lead directly on. A late arrival can ask for any lost lead.
const west=['cairn.brothers']
const choice=(x,z,label,work,before,text,options,winter)=>({
 do:'choose',x,z,r:4,label,work,before,text,options,winter
})
const answer=(say,end,after)=>({say,end,after})
const errand=(id,giver,title,offer,ask,steps,reward,requires=west)=>({
 id,giver,title,personal:true,kind:'mystery',requires,offer,ask,steps,reward,
 after:steps.at(-1).options[0].after
})
export const meat=choice(-28211.55,3383.99,'Cut meat on the quay or hunt Iron-Tusk','joint',
 'Iron-Tusk keeps the meat carts off the road. The boatmen have got a side of venison through by water. The score across the bone is deep enough to catch the point of a knife.',
 'Thirty-nine men sit on the long side of the pier. One at the end with his legs hanging over. How do you want it cut?',[
 answer('Forty shares. Give Jon the first.','first','Jon sits with the others to eat. Nobody looks up. A hand comes out for his empty plate. Thorn gives you a broken oar. “For Narrow Port. Tell them I have thirty-nine more.”'),
 answer('One joint. Let them pass the knife.','whole','The joint goes the length of the pier. Jon cuts his piece and hands the knife back handle first. Thorn gives you a broken oar. “For Narrow Port. Tell them I have thirty-nine more.”')
 ],'Saw the frozen joint on the quay or hunt Iron-Tusk')
const tub=errand('thorn.tub','thorn.local','Under the Coal Tub',
 '“They say I heard the drum. I was playing the bloody thing. I know what it sounds like.” Jon hands you two sticks. “Go down the pier. Put your head where hers was.”',
 'I’ll listen.',[
 choice(-28208.82,3393.61,'Listen under the tub','tub',
 'They used to bring coal out and empty tubs back. There is a little black crescent under the rim. Just the width of a fingernail.',
 'Forty oars go quiet at once. Something taps twice at the thin end. Jon won’t go under unless you hold the rim.',[
 answer('Hold it for Jon.','jon','Jon stays under a long time. When he comes out the thirty-nine are waiting. “Get in a line,” he says. “You’ll all want a turn.”'),
 answer('Teach the others the knock.','crew','Two taps, a little way apart. In the morning they start mending the oars. You hear the answer all along the quay.')
 ],'Break the ice round the rim and listen')
 ],{gold:12,wood:2})

const heron=errand('veil.wire','veil.local','A Cold Oven',
 '“Listen.” Three shrill little cries. “When the oven is warm they sleep. When it cools they call. Now the baker wants my herons out of the chimney.” Tessik offers you the end of a rope.',
 'Leave the nest where it is.',[
 choice(-28636.89,704.53,'Raise the spare flue by the cloth shop','flue',
 'A second smoke pipe lies in the lane. Lift it with the rope. The old chimney can go on being a house.',
 'A loop of wire falls from the nest. Half the strands have been sawn through. The rest broke under the weight of something very heavy. A lifting hook on the end bears the mark of Hammer Point.',[
 answer('Leave the rope up. I’ll climb to mend the nest.','rope','Three heads follow you all the way down. In the morning the heron brings you a nail.'),
 answer('Bank the oven. Let the baker sleep.','bank','Tessik puts a stool by the fire. In the morning there are four loaves on it. Three long and thin. One round and burnt.')
 ],'Raise the flue and bank the coals against the frost')
 ],{gold:12,food:4})

const coats=errand('still.coats','west.local','Best Side Out',
 '“Ada Wick hangs little coats by the lamps on her yard. In fog you go right up to her. So would I.” Nell wipes the hook clean. “Her bell line caught our post. All the little ones are home. It’s their good coats I’m after.”',
 'Show me the post.',[
 choice(-34546.36,4726.12,'Hook the bell line on the long pier','coat',
 'A length of line from Wick’s Lantern lies under the pier. Work hand over hand. Someone has pinned the sleeves together in pairs.',
 'Nell knows them all. Except the small green one. A house key is sewn inside the pocket. There’s a wooden duck on the end of it.',[
 answer('Send the key to Pip.','pip','Pip writes back on a piece of bark. “It works. I’ve been in and out twice.” Underneath, much smaller, “I left it open.”'),
 answer('Hang it up at the empty house.','door','Nell sends the coat too. “People think you’ll need a key when you get home. You’ll need something dry.”')
 ],'Crack the ice over Wick’s bell line')
 ],{gold:15,cloth:2})

export const pillows=[{x:-16787,z:11418},{x:-16785,z:11380}]
export const cradle=errand('carry.cradle','lottie','Who’s Got Him?',
 '“The Long Carry’s sitting on the short road. We came round by water. Now I’ve half a bridge and the wrong half at that.” Lottie nods at a woman asleep on a folded sail. “She’s carried him since yesterday. Give her the length of this bay.”',
 'I’ve got him.',[
 {do:'find',...pillows[0],r:7,label:'Lift the cradle by the south pillow',winter:'Wrap the cradle in the fur at the south pillow',
  text:'The baby has his mother’s braid wound round his hand. One finger at a time. Lottie slips the tassel of her cap in its place. He goes on sleeping.',
  log:'Take the baby to the north pillow. Walk the bank or put a friend at the oars and sit in the stern.'},
 {do:'find',...pillows[1],r:7,label:'Carry him north by bank or skiff',winter:'Carry him north along the bank, clear of the ice edge',
  text:'Somebody has left a warm brick wrapped in the pillow. Lottie has run round by land. “Who’s got him?”',
  log:'Lottie asked who had him. Two people answered.'},
 {do:'choose',...pillows[1],r:7,label:'Let him sleep',text:'“I have,” says his mother in her sleep, quite distinctly. You’re holding him.',options:[
 answer('Stay a while. She’ll wake in her own time.','stay','She takes him, one hand under his head. You keep your hand there too. “I’ve got him,” she says. Now you can let go.'),
 answer('Give Lottie the warm end of the blanket.','lottie','“I’ve got him.” Lottie says it twice before you can bring yourself to let go. Next morning the bridge is one board longer.')
 ]}
 ],{gold:14,food:3})

const lining=errand('elm.lining','elm.local','The Way Out in Blue',
 '“A man came back to tell me I had a tree on the wrong side of the road. Now somebody’s put a room where I had a wood.” Giles holds the coat up to the light. “Look what they’ve done to my map.”',
 'Let me see the inside.',[
 choice(-13450.59,803.01,'Turn the prison coat inside out','map',
 'The tailor’s blue thread runs to the edge of the lining. A grey stitch crosses it. Start where the grey goes under.',
 'A little stair and a big one. On the big one, an iron ring at every tread. One line of blue goes all the way out through a square hole. The washing goes down there.',[
 answer('Copy it for the watch.','watch','The watch asks for six copies. Giles makes seven. “One to go in the coat.”'),
 answer('Put it in every lining.','coats','Giles unpicks the first stitch of his own good coat. “We might all want to get out of somewhere.”')
 ],'Thaw the stiff lining and turn it back')
 ],{gold:16,cloth:3},['elm.chain'])

const gull=errand('elm.lift','elm.market','The Man Below',
 '“One of Thorn’s oarsmen broke his leg going ashore in the Gull Islands. Leg’s set. Now he wants his own bed. The Gale-Breaker goes for anything we fly in there.” Nan Plumb hands you a roll of canvas. “We’ll take him out low.”',
 'Where can we rig a litter?',[
 {do:'find',x:-16465,z:-4405,r:6,label:'Lay the sail out on the west of the island',winter:'Spread the sail on the west bank for a sledge',
  text:'Jon has stitched two sleeves up the sail for the poles. Where a man’s head will go he has left a hole the size of a hand.',
  memory:{id:'thorn.tub',jon:'There’s coal on the inside. Jon has tried it over his own head.',crew:'Two taps from below the bank. Then thirty-nine answers.'},
  log:'The hole is to reach down and take a hand.'},
 choice(-16465,-4405,'Rig the litter and wait for the knock','litter',
 'The oarsman puts his hand up through the sail. “If I tap twice you can take the weight. Don’t you lift till you hear it.”',
 '“We swung one up with a man still under her. After that the little girl made us promise.” He puts his thumb over yours. “You wait till the man below says he’s clear.”',[
 answer('Fly the empty sling first. Bring him out under it.','fly','The empty sail climbs. The full one goes under it, low and steady. On the beach they’ve mended all forty oars.'),
 answer('Keep him low. Take him round by the bank.','low','At the first bend he wants to stop. You put him down. “Nothing wrong,” he says. “I wanted to see if you would.”')
 ],'Lash the runners and wait for two taps')
 ],{gold:30,food:5},['elm.chain'])

// A story already told at sea changes what the people on shore ask for.
coats.lead='“You took Wick’s colours. Did you see what else she flew?” Nell wipes the hook clean. “Coats. All the little ones are home. It’s their good coats I’m after. Her bell line caught our post.”'
cradle.lead='“You cleared the carrying place? Good. Just this last bend to go.” Lottie nods at a woman asleep on a folded sail. “She’s carried him since yesterday. Give her the length of this bay.”'
gull.lead='“You’ve cleared the air over the Gull Islands. One of Thorn’s men broke his leg there.” Nan Plumb hands you a roll of canvas. “Leg’s set. Now he wants his own bed.”'

export const crossings=[tub,heron,coats,lining,gull]
