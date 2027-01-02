// Four ways off the main road. The crossings at Stone Keel, the Acre,
// Crown Shore and Ash Isle keep their old page numbers in open journals.
const lead=(id,giver,title,requires,offer,ask,steps,reward)=>({
 id,giver,title,personal:true,kind:'mystery',requires:[requires],offer,ask,steps,reward,
 after:steps.at(-1).options[0].after
})
const work=(x,z,label,winter,kind,text,log,at)=>({do:'find',x,z,r:5,at,label,winter,work:kind,text,log})
const decide=(step,label,text,options)=>({do:'choose',x:step.x,z:step.z,at:step.at,r:step.r,label,text,options})
const end=(say,end,after)=>({say,end,after})

const wick=work(-20545,-7460,'Climb the north lip above the Warden. Open the lamp.','Keep to the snowy north lip. Lift the iced cap.','wick',
 'The cold wick comes alight against your nail. The little flame you brought up from Stone Keel lies down in its cup and goes black. Both wicks are burnt white down the middle. The outsides are clean.',
 'One light for two lamps. At the quarry I moved it with my hand.')
export const lamp=lead('lamp.wick','lamp.market','A Light to Lend','elm.chain',
 '“He came down out of the quarry on his backside, going like a hare. Left my best lamp up there.” Tom Little puts a smaller one in your hand. “Go round by the north lip. The Warden can’t get his shoulders through.”',
 'Lend me a light.',[wick,decide(wick,'Put a finger to the cold one',
 'You touch the little wick. At the bottom of the quarry a man drops a very expensive hammer. Tom’s voice comes up quite clearly. “Please don’t do that again.”',[
 end('Leave the light below.','below','Tom gets his hammer back. You come down the long way, feeling for the cuts his boots made in the rock. On the last step a warm hand shuts over yours.'),
 end('Give it back to Tom.','tom','You come down together with one small light. Tom lends you the big lamp to keep your matches in. He takes the wick out first.')
 ])],{oil:3,gold:14})
lamp.lead='“I hear you’ve settled the Quarry-Warden. My best lamp’s still up there on the north lip. Would you fetch it? Take this one to see by.” Tom Little looks at the one he’s giving you. “This’ll be the best one now, I suppose.”'

const cap=work(0,49,'Float his cap past the snag at the mill pier','Slide his cap along the saw cut at the mill pier','cap',
 'The cap goes out on its string and stops. Two little tugs. Under the planks the missing hand is sitting on a crosspiece, eating a very large lunch. One boot is pressed against the pin. There’s a second stop in. He put it in himself.',
 'The boom is safe. Somebody still has to take his place.','boompoint')
export const pin=lead('boompoint.pin','callum','Somebody Say It','elm.chain',
 '“Short a boy. Found his cap in the boom. Heard him whistle for his dinner, sent it down. Half an hour later he whistled for a second one.” Callum McNab gives you the cap. “Find out where he’s putting it.”',
 'Give me a length of line.',[cap,
 work(0,49,'Put a foot to the pin','Clear the socket. Put a foot to the pin.','pin',
 'You sit down beside him. He waits. You plant your heel. He waits. You can feel his boot through yours. “I can see you’ve got it. That isn’t how we do it.”',
 'The man below must hear his relief answer.','boompoint'),
 decide(cap,'Answer the hand below','The pin rests against both heels. He’s looking at you now.',[
 end('I’ve got the pin. You’re clear.','clear','He lifts his foot. A second boy rolls out of the shadow with a slice of pie. “That’s who the other dinner was for.”'),
 end('I’ve got it. Pass me the other half.','share','“That’s for my relief.” He thinks this over and gives you a whole dinner. In the book that night, under hands taken on, Callum writes one.')
 ])],{food:5,gold:11})

const stave=work(0,32,'Cut the news into a spade haft at the Acre landing','Warm the haft in your sleeve. Cut the news.','haft',
 'Seven upright cuts. A low roof over them. Pip used to read a whole village off a stick that way. On the far side there’s a little boat, one thwart rubbed almost through. Wren gave up her place on the fever boat. “Leave off who took it.”',
 'Wren gave somebody her seat on the tender. Hob won’t say who.','quiet-acre')
stave.memory={id:'saint.graves',home:'The seven bundles are packed for the barge.',hidden:'From the bone house comes the slow scrape of a file.'}
export const handle=lead('acre.haft','hob','Room on the Other Side','saint.graves',
 '“I’ve had four goes at Dear Pip. I can get as far as Dear. I’m all right then till I get to the P.” Hob Marlow takes a spade down off its peg. “He’ll know my cutting.”',
 'We can do it on the landing.',[stave,decide(stave,'Turn the spade over',
 '“Our Wren? Oh, she cried all right. She wanted to come with us. You don’t have to go making her good.” Hob turns the spade over. “Do the other side. There’s room.”',[
 end('Send it west on the barge.','west','Pip sets the spade by the door with the other letters. All winter the neighbours bring news and have to stand theirs up beside it.'),
 end('I’ll carry it.','keep','Hob cuts a little hand round the shaft just where yours closes. “There. Now he’ll know who brought it.”')
 ])],{tools:1,gold:16})

export const brake=work(-2190.04,-9021.88,'Pull the axle pins on the quay or fight the runners inland','Unhitch the sledges on the quay or fight the runners inland','brake',
 'You take the two pins to the pay office. The runners can guard the salt till they’re blue. They can’t put a wheel under it without signing for the load.',
 'The runners have left the last load on the shore. Their receipt is still there.')

const first=work(-2182.69,-9015.1,'Hail the leading escort at the inner post','Free the inner shutter. Signal the lead ice boat.','hail',
 'One wink. Two. Then the long flash for men aboard. The first escort sends the carters’ names. There are three more than there ought to be.',
 'The dawn convoy has three men aboard who aren’t on the roll.')
const second=work(-2175.34,-9008.32,'Hail the stern escort at the outer post','Break the rime on the outer shutter. Hail the rear guard.','reply',
 'Your own colours come up astern. The answering light signs The Iron-Ledger. On the back of the wage sheet, in three different hands, the same words. Until next summer.',
 'Three deserters signed on for a year. Somebody expects the well to take that long.')
export const convoy=lead('salt.dawn','salt.court','Until Next Summer','salt.casks',
 '“I’ve my salt back. Where are my carters?” Vanna Tin folds a wage sheet into a boat. “Two escorts for the dawn run. Hail them from the two posts on the long pier. Even at night they leave a hand to answer.”',
 'What do I ask for?',[first,second,decide(second,'Send your answer',
 '“They want to come in,” says Vanna. “My men won’t work a boat that’s fired on them. These three wouldn’t fire. That’s why they’re deserters.”',[
 end('Bring them aboard. I’ll stand for them.','aboard','Three men at your rail, caps in their hands. In the morning there are four. One of the carters wanted to ask how his brother was.'),
 end('Send a pilot. Let them bring their own boat in.','pilot','Vanna puts the youngest carter at the tiller. His father taught him the channel. Halfway in, his father steps out from behind the sail.')
 ])],{cloth:3,gold:24})
convoy.lead='“You’ve met Jacob Pike. Then you know his colours.” Vanna Tin folds a wage sheet into a boat. “Three of his men have tucked in behind the dawn convoy. I want my carters out of there. Hail both escorts from the long pier.”'
