// The west end of the tow. The old road to the Salt Stair stays open alongside
// these leads. A sailor can take any one of them without doing the others.
const lead=(id,giver,title,offer,ask,steps,reward,onward)=>({
 id,giver,title,offer,ask,steps,reward,onward,personal:true,kind:'mystery',
 requires:['kiln.bricks'],after:steps.at(-1).options?.[0].after||'Kitto puts your penny on the sill of the gun port.'
})
const reply=(say,end,after)=>({say,end,after})
const choose=(at,label,text,...options)=>({do:'choose',x:at.x,z:at.z,at:at.at,r:at.r,yaw:at.yaw,post:at.post,bank:at.bank,label,text,options})
const work=(work,x,z,floor,yaw,label,winter,text,log,extra)=>({
 do:'find',work,x,z,floor,yaw,r:1.15,label,winter,text,log,...extra
})
const ask=(who,text,log,won)=>({do:'ask',who,text,log,won})

// Face out over the water, between the tally clerks and the quay bench.
const port=work('nail',5313.5,2714.27,1.7,0,'Straighten the gun nail west of the pier','Clear the snow from the gun port. Try the nail.',
 'The nail lies straight for the space of a breath. Then the point comes up between your fingers. You get your hand out just in time. The outside is good iron. Inside, where no fire could get at it, the iron has burnt to sugar.',
 'The nail curled inwards. The shot came back through the gun.')
export const nail=lead('ash.nail','ash.market','A Penny Each Way',
 '“Penny you can’t straighten that nail. I’ll give you the hammer. I’ll even hold it for you.” Old Kitto has a thumb the colour of a plum.',
 'Which end will you hold?',[
 ask('ash.market','“Bet you a penny you can’t get that nail straight. Fished up the whole gun port. Still a bit of deck on it. Down by the quay. Look which side the head’s on before you hit it.” Kitto puts a penny on your palm. “Save us coming back up.”','Old Kitto has a piece of the gun deck west of the pier.'),
 choose(port,'Find Kitto’s gun port west of the pier','The head is on the outside. You can see the lake through the hole it tore on the way in.',
  reply('Heat the bend in Kitto’s brazier.','hot','“Well, I saw it straight.” Kitto lets you keep the penny. “Hollis at Pine-Reach has the man who fished it up. If the shot went out over the water, what came back through the gun?”'),
  reply('Beat it cold. Watch the point.','cold','“Well, I saw it straight.” He slips you another penny. “For the other way. Ask Hollis at Pine-Reach about the man who fished it up. Poor devil was standing behind the gun.”')),
 {...port,memory:{id:'lamp.wick',tom:'You remember the cold wick in Tom’s hand.',below:'It looks like the wick you left below.'}}
 ],{gold:2,tools:1},'rook.flight')

const bird=work('jess',7445.54,4440.86,1.29,.26,'Loose the messenger at the end of the long pier','Warm the jess. Send her over the white road.',
 'The little bell goes out over the lake. When it comes back there is a twist of dirty rag tied to the empty loop. Inside, in Marrow’s hand, a barrel of gold for a file. A fold sticks to your thumb. Two more words. Barrel only.',
 'Marrow wants a file hidden in an empty barrel.')
export const flight=lead('rook.flight','rook.local','Barrel Only',
 '“I’ve a man with glass in both feet. A web right across the litter road. If you won’t go near the Weaver, will you fly my girl over it?”',
 'What does she bring back?',[
 ask('rook.local','“We’ve a man with glass in both feet. She’ll carry a line across the Weaver’s web. Cut it with the line or leave it up and have her find a road round. Put your hand out by the last lamp.” Hollis turns his glove over. There is a little stitched patch for every claw.','Hollis has a way round the Pine-Hollow Weaver.',
 {beast:'pineweaver',text:'“I thought you’d got her. Bird came back without a hair of web on her. She’s found the man who lost his boots. Take her down to the last lamp and send her for his answer.”'}),
 bird,choose(bird,'Read the rest','“I can have a file there by morning,” says Hollis. “Got to put a price on it. Otherwise it’s charity and the beggar won’t have it.”',
 reply('Put a penny on the file.','penny','He takes a penny off you. A week later the bird brings it back. There is a hole through the middle. Someone’s been trying out the file. Ask Ulgan at Ash Isle what else Marrow ordered.'),
 reply('Charge him for the barrel.','barrel','“Very dear, cooperage.” He writes PAID across the bottom. “I’ll have Ulgan at Ash Isle put the cost down to the well.”'))
 ],{gold:15,cloth:2},'kiln.tally')

const fuse=work('matchcord',22300,2095,.73,0,'Board the Broken Keel. Follow the fuse forward.','Walk to the bow of the Broken Keel. Find the cord on the east side.',
 'The cord runs through a brick. There’s a second sheet of figures in the wet clay under it. Every twelfth row costs twice as much. The last little sum is in Marrow’s hand.',
 'A second tally hides in the brick. Compare it with the oven at Ash Isle.',{post:'bones',bank:[22309,2095]})
const oven=work('tally',645.612,1901.752,3.443,2.621646,'Rub the right oven inside the Brick Moot','Warm the wax on the right oven in the Brick Moot.',
 'The long cuts are paid for. The short ones, too. Your thumb finds another cut under every twelfth. On the back of the wax a stair goes up. All the way up the inside.',
 'Marrow has ordered steps up the inside of the well.',{reach:.955})
export const tally=lead('kiln.tally','kiln.local','The Short Count',
 '“Nine hundred I can lose. Nine thousand I can lose. Twelve I can’t lose.” Ulgan counts his fingers. “Coming up short on fingers too.”',
 'Show me the twelve.',[
 ask('kiln.local','“Wrecker on the Broken Keel bought the tally. Now the Red Tusk off Ash Isle wants to burn it. Douse his fuse if you like. Water enough. Or get me the wet copy under the brick. Then bring it to my oven.”','Find the wet copy on the Broken Keel. The Red Tusk is after it too.',
 {flag:'match',text:'“You’ve put out the Red Tusk. Good. Little end of his fuse is still on the Broken Keel. Follow it to the brick. Bring me what’s underneath.”'}),
 fuse,oven,choose(oven,'Show Ulgan the stair','“Him in the hood paid for a well. Who paid for the steps?” A little circle of filings falls out of the wax. Ulgan closes his hand on it.',
 reply('Put them down to the hood.','hood','“Escape stair. Against a fire. Very necessary.” He makes the bill out twice. “Let him argue.” Someone at the Rag Fair is making the top half out of sailcloth.'),
 reply('Keep a count for Marrow.','marrow','Ulgan copies the stair on the inside of his belt. “If ever I take this off, look away.” He has a scrap of sailcloth from the Rag Fair with exactly the same marks.'))
 ],{gold:25,tools:2},'fair.sail')

const cloth=work('sailsteps',8400,-1956,2.05,Math.PI,'Board the Rag Fair. Spread the sail on the aft loft floor.','Go round the stern of the Rag Fair. Unroll the sail on the ice.',
 'You put your boot into a pocket in the sail. It takes your weight. A pace higher there is another. Behind each one a pair of smaller pockets, just the width of two hands.',
 'The prisoners can climb the sail from either side.',{post:'float',bank:[8400,-1945],reach:1.29})
export const sail=lead('fair.sail','kiln.local','A Sail You Can Climb',
 '“The sailmaker paid me in buttonholes. Want to see?” Ulgan puts his thumb through one. “Big, isn’t it?”',
 'I’ll ask her what they’re for.',[
 {...cloth,won:{flag:'needle',text:'The sailmaker takes the pin out herself. “I slept right through last night. First time since the Gale-Spire came. I woke up angry I’d missed it.” She puts your boot in the first pocket. There are two little handholds above it.'}},
 choose(cloth,'Take the sail down','“The Gale-Spire had me down to half a fathom. Another yard and I’d have had to walk.” The sailmaker tests a seam with her teeth. “They get as far as the gunwale. Man’s got to let go of a rung to take your hand. Twice I’ve had one say no. With this he can crawl in over the side and never let go at all.”',
 reply('Rig it on our ship.','ours','She sews a red hand on the highest step. When you reach the Salt Stair, put that end inboard. Lissk at Silt-Fang has been sending messages the other way.'),
 reply('Give it to Jon for the boats.','jon','“How many boats has he?” You tell her. She takes out a little pair of scissors. “Send word to Lissk at Silt-Fang. I’ll want every scrap she’s got.”'))
 ],{cloth:4,gold:19})
