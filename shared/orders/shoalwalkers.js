export const order={
 id:'shoalwalkers',name:'Shoalwalkers',colour:'#89d3bb',mark:'feather',house:'Low Water',
 line:'Run a blockade with a shallow keel and a straight face. Bring back what the watch took.',
 ranks:[
  {name:'Wader',need:0,gives:'A berth under the wharf'},
  {name:'Runner',need:4,gives:'A green silk neckcloth',keep:'shoal-silk'},
  {name:'Sounder',need:8,gives:'A key to the dry locker'},
  {name:'Pilot',need:13,gives:'Passage through the back channel'},
  {name:'Shoalwalker',need:20,gives:'A lookout for your crew'}
 ]
}

// Lot Fourteen. A reach with a trick is worked in the world, even under water.
// Keep the decision and the final conversation separate for a shared return.
const marks={scale:'declare-hat',pole:'lift-bar',lamp:'copper-drop-lantern',wheel:'mill-grapple-winch'}
const work=(trick,label,at,x,z,r,log)=>({do:'reach',trick,label,at,x,z,r,log,
 ...(marks[trick]&&{use:at+'.do.'+marks[trick]})})
const answer=(say,end,after,cost)=>({say,end,after,cost,log:say})
const decide=(text,...options)=>({do:'choose',text,options})
export const quests=[]
function chapter(key,title,giver,offer,ask,gold,steps,text){
 const prior=quests.at(-1)
 quests.push({id:'shoal.'+key,title,giver,offer,ask,kind:'mystery',order:order.id,
  rank:quests.length<4?1:2,requires:prior?[prior.id]:[],reward:{gold},together:{gold:5},
  steps:[...steps.map(s=>s.do==='choose'?{...s,who:giver}:s),{do:'ask',who:giver,text}]})
}
const island='gander-station',gate='portage-constable',scow='glass-well-scow'
chapter('alderman','The alderman',island+'.tommy',
 'See him drying his sleeves out there? That’s the alderman. Cormorant, strictly speaking. Léa gets a brass tag for each tray she lands. He’s had six off her. Get down behind the nets. When he lifts, follow him on your knees. Mind the corks.',
 'I’ll see who buys his fish.',22,[
  work('nets','Crouch behind the drying nets',island,5.9,11.7,2.4,'The bird has a tag in his bill.'),
  work('corks','Keep low to the jetty. Freeze when he turns.',island,0,30,2.5,'The alderman dropped the tag. A hand reached out.'),
  work('tags','Creep to the last piling',island,0,46,2.3,'Six tags nailed under a watch skiff. Someone is drawing her pay.'),
  decide('Under the watch boat? Well. If I was you I’d prise off one tag. Unless you fancy seeing where they sleep.',
   answer('Pry off a tag for Léa.','receipt','That nail’s bent double. He couldn’t have driven it in with his beak. I owe the alderman an apology.'),
   answer('Leave the tags. Mark the skiff’s berth.','berth','Slack water behind the scales at Crown Shore. He took you there for a fish? I’ve paid pilots dearer.'))
 ],'You’ll find Léa by the ice. Tell her it was a man with a hammer. I’ve been throwing stones at the wrong fellow.')
chapter('belly','Belly down',island+'.lea',
 'I can tell my own fish by touch. One has a hook in its lip from when I was eight. It’s older than my marriage. Lay them belly down in the loose tray. Put ice on top and take her in slow to Crown Shore. If they hail, hold steady or break away while they’re still counting.',
 'Which lid sticks?',58,[
  work('ice','Kneel by the icehouse to bed the loose tray',island,7,6,3,'The third lid catches on a nail.'),
  work('quay','Take the catch by boat to Crown Shore',null,-2112,-8985,110,'The buyer knew which lid to lift. Half Price had already sold the lot.'),
  decide('He offered you a commission? For selling my own fish back to me? Go on, tell me what you told him.',
   answer('Pay Léa. Twice, if the buyer asks twice.','lea','I had a speech ready in case you pocketed the money. A good one, too. Sit down. I’ll give you the short version.'),
   answer('I’ll work for him. Let him pay me.','factor','Keep his money separate. When he asks what you’ve done for it, I’d like you to be able to give it back.'))
 ],'The captain needs a quiet swimmer. I told him you were good at keeping your mouth shut. Now I wonder.')
chapter('supper','Supper ashore',island+'.angus',
 'My best sail’s trussed to a stern at Lampblack Bay. Leave your boat well out. Swim in under the lantern, get on the rope and climb halfway. Stop there. Let the beam pass under you before you touch the knots. If they cut her loose, follow the red float down.',
 'How do I know it’s yours?',74,[
  work('stern','Dive under the first stern at Lampblack Bay',null,-17954,-2201,3,'A lead line runs down the lee side.'),
  work('rope','Surface by the lee rope to take hold',null,-17952,-2200,1.9,'A pocket as yellow as fresh butter.'),
  work('lace','Climb halfway. Stop above the water in shadow.',null,-17952,-2200,2,'The cloth under Eero’s stitches is sound.'),
  decide('A pocket that size, and on the outside! Eero has a word for that kind of mending. Advertising. Where shall we hang it?',
   answer('On my sail. Make it show.','own','They’ll follow that yellow square like ducklings. Ask Eero what a good long search is worth.'),
   answer('On the empty tender.','tender','Every glass on the lake trained on an empty boat. I’d very much like a glass myself.'))
 ],'Ole needs a diver over at Goose-Reef. If he offers you a seat at his wedding, find out what you’ll be sitting on.')
chapter('oak','Under the table','reef-salvagers.ole',
 'I have invited my family to supper. And hers. The table is still under water. Follow my line down. Take a leg off at each end. Gently, please. I can feel the spanner in my teeth.',
 'How many are coming?',42,[
  work('bolts','Dive down Ole’s line and hold at the first bolt','reef-salvagers',-1.6,54,1.7,'The bolt passes through a customs stamp.'),
  work('legs','Swim under the far end. Ease the second bolt.','reef-salvagers',1.6,54,1.7,'Half a search counter. Ole knows where the other half is.'),
  decide('Mother has the other end. There is a mark in it where I used to strike my spoon. She still lays my plate over the dent.',
   answer('Keep the top. I’ll take the legs.','family','Mother will be pleased. You may borrow everybody. After supper.'),
   answer('I’ll build you trestles. I need the oak.','pattern','Good. There will be room to put our knees. There are rather a lot of knees.'))
 ],'Eero’s little gate has a squeak. I felt it in the parcel he sent. There is green silk for your neck. You are a Runner now.')
chapter('wake','Ada’s wake',island+'.eero',
 'First night they emptied every sack. Second night I took my mending. Third night the young one held the wool. Want to earn an honest purse? Take Ada’s night run west of Narrow Port. Follow the wake. Slow down, close the light and let the search go by. If Ada’s away, my relief takes her turn.',
 'Who pays for the hour?',64,[
  work('wake','At dusk follow the night boat west of Narrow Port',null,-15100,887,85,'A cradle went by in a skiff. Someone else had bought the hour.'),
  work('shutter','Slow to shutter the lamp. Let the search pass.',null,-15100,887,120,'A light flared ahead. The watch had eyes only for yellow silk.'),
  decide('There. A purse for the hour they wasted. We put a share aside for the boat that drew the search. Whose name goes on it?',
   answer('Write mine. I’ll stand the search.','self','I’ll stitch you a pocket for the purse. On the inside, this time.'),
   answer('Pay the night boat. I kept my light out.','pilot','I’ll take it round. I owe that crew a very long turn at the wool.'))
 ],'Vernon at the portage draws twice what we do in a night. It takes him one hat and about twelve feet of string.')
chapter('nil','Nil return',gate+'.vernon',
 'One hat over. Every day. If I report a head missing they’ll send a party out with dogs. Step on the brass pan, lift the pole, then come back under it bareheaded. I’d like to see where I’ve gone wrong.',
 'Keep your eye on the hat.',38,[
  work('scale','Declare the hat at the scale · 1 crown',gate,0,-.6,4,'One head in the book.'),
  work('pole','Lift the portage bar',gate,0,3,4,'The hat crossed alone. Two wages entered.'),
  work('hat','Remove your headgear and duck back to the pan',gate,1.6,-2,1.5,'Two wages. Somebody collects both.'),
  decide('My word. I’ve been paying the hat. If I strike the entry, there’ll be a vacancy. If I leave it, I shall have to charge it duty.',
   answer('Strike it. Stamp my papers.','stamp','There. A proper impression. You’ll have to blow on it. I’ve used up this month’s sand.'),
   answer('Here’s the duty. Leave both names.','double','I’ll let the hat know. There’s the matter of a widow’s pension if it blows off.',{gold:6}))
 ],'There’s another double entry at the Glass-Well Scow. Beatrice hears it every night. I rather hope it’s a hat.')
chapter('saw','A very slow saw',scow+'.bea',
 'Something strikes the bottom of my bed. I moved my bed. The knock moved with it. Lower the copper lamp through the well. Feel for the long pause. That is when you can set the hook.',
 'I’ll wait for the pause.',52,[
  work('lamp','Lower the copper drop-lantern',scow,-3.55,-.2,3.7,'The drowned wheel still turns.'),
  work('wheel','Work the grapple and hold through the pause',scow,3.55,-.2,4,'One board, two brands. Half Price sold each half as a whole.'),
  decide('Two marks. They make the same little hollow under my thumb. Would you like two shorter boards? It will take the wheel another nine days.',
   answer('Finish the cut. Keep the marks alike.','pair','I can wait. I shall put my bed back where it was.'),
   answer('Bring it up whole. We may need a lever.','lever','Rest it on my shoulder. A long piece of oak is very companionable. It tells you when the other person is tired.'))
 ],'There. The water is soft again. I had forgotten how much I like the little sound your feet make.')

// Short leads are separate takes. A change of weather never replaces a
// request or the response to a decision.
const greetings=[
 ['Wader, the alderman’s been asking for you.','Green silk! Hide the ends. He’ll have them off you.'],
 ['You can take the dry end of my bench.','Take a fish for the road, Runner.'],
 ['Come in out of the wind, Wader.','That green suits you. Mind it stays clear of the blocks.'],
 ['I felt you on the line a moment ago.','You have the quietest feet of all the Runners.'],
 ['Wader! Here, hold this end.','There’s only one good knot for green silk. Come here.'],
 ['One Wader, no dependants. Is that right?','The neckcloth counts as clothing. You’d be astonished how often I’m asked.'],
 ['Come a step nearer. The glass is thick here.','Green silk whispers against your collar. I like it.']
]
order.greetings=Object.fromEntries(quests.map((j,i)=>[j.giver,greetings[i]]))
export const leads={
 alderman:{krell:'You can tell me. Is the little villain laughing when he does that?',rain:'Listen to that rain on the floats. Perfect cover.'},
 belly:{receipt:'There’s my mark! Quick, put that in your sleeve.',berth:'Keep to the outside of the scales. That berth is clear.'},
 supper:{vesk:'You know the trick of taking a breath without breaking the water. I envy you that.',night:'They’ll be at their supper already. Smell the onions?'},
 oak:{gral:'Put your hand here, beside mine. That shiver is a loose leg.',winter:'The line hums under ice. Do wait for open water.'},
 wake:{own:'The yellow goes on your stern. Let them have a good long look.',tender:'The tender will take the long look for you.'},
 nil:{dwarf:'You’ll appreciate this. My sums come out perfectly. It’s the people who don’t.',elf:'You may remember when there was no duty on hats. We had a great many more hats.'},
 saw:{orc:'You stop walking when I start to speak. That is a kindness.',human:'Your heart beats four times between the knocks. Mine barely manages one.'}
}

// Private work. Take the order from a familiar face, work the pier, then
// settle with the same person. The house neither posts nor promotes for it.
function fence(giver,title,offer,ask,label,text,options,turnIn,gold){
 const port=giver.split('.')[0]
 return {id:'shoal.'+port,giver,title,kind:'mystery',offer,ask,
  steps:[{do:'choose',site:port+'.pier',label,text,options:options.map(([say,end,log,need,cost])=>({say,end,log,need,cost}))}],
  turnIn,reward:{gold},rank:1}
}
export const contacts=[
 fence('crown.market','Second best coat',
  'Watch took my best coat. Good. My fool brother’s in the lining. List of his runs, I mean. Coat goes up for sale on the pier. Get him out.',
  'What colour is it?', 'Feel along the hem of the coat at auction',
  'There’s a stitch for every crossing, in three colours. A watchman has his thumb in the other sleeve.',
  [['Slip a nail under the running stitch.','unpicked','One tug. Three years of crossings in a ball of wool.','hands'],
   ['Buy the coat for six crowns.','bought','The watchman goes home in his shirtsleeves.',null,{gold:6}]],
  'All three colours? Good. He gets my better coat this winter. No lining.',26),
 fence('elm.local','Eleven seconds',
  'The watch at Narrow Port allows eleven seconds for a barrel to roll down the plank. I timed it in the spring. It takes eight. I have sold the remaining three.',
  'Who bought them?', 'Catch the slow barrel at the foot of the plank',
  'Something inside holds the barrel back. Two little fingers curl out of a bung hole.',
  [['Ease the hoop off with a mallet.','opened','A little girl in a flour sack scampers ashore with her kitten.','hammer'],
   ['Catch the barrel and set it down behind you.','caught','A little girl crawls out. The kitten has to be coaxed.', 'hands']],
  'The passenger paid in advance. One white stone, smooth on both sides. I had been given to understand that the cat would be travelling alone.',23),
 fence('saint.market','A clean pair',
  'I sell boots. Man comes in barefoot, buys a pair, walks to the pier. Comes back barefoot. Fourth time today. Find out where my boots go.',
  'I’ll follow the wet prints.', 'Trace the wet feet on the pier',
  'Eight boots hang under the boards. Each has a heel full of salt and a toe full of pearls. The ninth is still warm.',
  [['Hold a light to each seam.','glass','Only the last pair holds real pearls. The rest are glass.','lantern'],
   ['Feel for a double sole.','sole','The genuine pearls are sewn into two soles. The salt is there to keep the boots down.','hands']],
  'Keep the salt. Leave the pearls. I’ll sew his money back into the next pair. He walks far enough for it.',24),
 fence('salt.local','An extra handle',
  'Will you take a little walk for me? There’s a basket of hens going out with the evening boat. I’ve sold what’s under them. I’ve sold the hens too. Different boats, I’m afraid.',
  'Which boat gets the basket?', 'Separate the two consignments at the pier',
  'Two handles, two bottoms. Lift the wrong half and a dozen hens will arrive at the barracks with a set of loaded dice.',
  [['Scatter feed and lift the nest.','fed','The hens follow the grain up the right plank.',null,{food:1}],
   ['Work the loose pin free with both hands.','pin','The false bottom swings out. A die rolls a six. So does the next one.','hands']],
  'Did you see which way the dice fell? Oh, thank goodness. I was afraid I’d sold them the square ones.',21),
 fence('pine.market','A fine for silence',
  'That bell on the pier once belonged to my sister’s boat. I know the chip on its lip. The collector has done me the kindness of leaving it on display. Would you recover the sound?',
  'I can carry a clapper.', 'Inspect the clapper at the landing',
  'There are two tongues inside the bell. One has been wrapped in felt. The other is a customs seal on a string.',
  [['Untie the felt without waking the bell.','felt','Inside the felt is the original tongue, engraved with a date.','hands'],
   ['Read the engraving by lamplight.','date','The collector stamped his seal with the boat’s own date. The knot slips free.','lantern']],
  'My sister used to ring twice when she came home. Once for the harbour, once for the dog. We shall try it at supper. His hearing is still very good.',27),
 fence('lamp.local','Short measure',
  'Six feet of chain out. Five feet back. Do that twenty times and somebody’s got a fine new anchor cable. Count the links on the pier. Mind your fingers.',
  'I’ll mark the last link.', 'Check the chain where it passes through the boards',
  'The chain has no end. It passes round a wheel below the landing. A second crew is paying by the foot on the other side.',
  [['Tap out the rhythm with a mallet.','knock','The crew below taps back. Both crews stop paying.','hammer'],
   ['Wedge a block under the wheel.','wedge','The wheel stops. Both paymasters arrive to complain.',null,{wood:1}]],
  'One chain, two rents, no wear on the ends. Beautiful. I’m taking that wheel apart before I start admiring the fellow.',25),
 fence('kiln.market','Mind the soup',
  'Old cook runs a pot down to the pier. Watch eats free. She still comes home with a heavy pot. Go easy. She fed me too.',
  'I’ll wait till they’ve eaten.', 'Lift the empty soup pot',
  'The ladle points straight down. A purse hangs from its handle through a slit in the bottom. There is a name on every coin.',
  [['Read the names by the light.','names','Every coin bears the name of a kitchen hand owed wages.','lantern'],
   ['Slip the cord off the ladle.','cord','A week’s pay, divided into little pockets. The cook nods.','hands']],
  'Back pay. Took it off the watch a bowl at a time. Good. You eat yet? Sit.',22)
]
