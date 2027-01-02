import {familyStory} from './shoreTalk.js'
import {banks} from './banking.js'
import {calendar} from './season.js'
import {weatherAt} from './skies.js'

// Each exchange has a question, an answer, a follow-up and its answer.
// Keep these in the ordinary dialogue graph. Only the speaker's words are voiced.
// Questions about a particular person's day, in court, market, local order.
const neighbours={
 crown:{
  court:['Which key do you keep closest?','This little one. It opens a door under the stairs. Behind it I can sit for five minutes without being asked to open a door.'],
  market:['How do you feed four hundred?','I start with the scullery boy. He knows which dishes came back full yesterday.'],
  local:['What never comes out in the wash?','Pride. I once had a man send a shirt back because I’d put the crease on the wrong side of his scar.']
 },
 salt:{
  court:['Can you tell where salt came from?','By the grit that’s left on my tongue. I knew my father’s pans three years after they’d gone under.'],
  market:['What makes a good cask?','A bad night. Fill it before bed and sleep underneath. In the morning we’ll know.'],
  local:['Anything you won’t pickle?','Pears. My mother put away six jars the night I was born. We opened the last one when she died.']
 },
 lamp:{
  court:['What happens if two lights go out?','The third one stays lit. That’s why I keep the oil in three places and the keys on three different belts.'],
  market:['Why such a long breath?','The glass waits for no one. Stop to breathe and I’ve made you a splendid knob where your chimney ought to be.'],
  local:['Do you ever see the boats you guide?','Just the little lights going past. One boy always lifts his twice. He’s forty now.']
 },
 pine:{
  court:['How do you measure a tree without climbing it?','Stand a stick beside it. Measure both shadows. If it’s cloudy, send for Will.'],
  market:['What’s the best rosin worth?','Ask a fiddler halfway through a dance. You’ll get a very different price in the morning.'],
  local:['Have you ever fallen?','Once. There was a great deal of tree below me at the time. I hit most of it.']
 },
 kiln:{
  court:['How hot does a kiln get?','Hot enough to make a brick shrink. Leave the gap wrong and a whole wall comes home in your apron.'],
  market:['Why do you work barefoot?','One pebble will split a dozen tiles. My left foot’s worth more than the whole gang with shovels.'],
  local:['Do you count the broken ones?','Twice. Once against the maker. Once for the boy who hauls them away.']
 },
 elm:{
  court:['Who gets the last warrant?','The one who’s still waiting when I blow the candle out. Rich men send a boy. Poor men bring a stool.'],
  market:['What sells the night before a march?','Needles. Buttons. A little thread. Big lads come to me with a loose cuff and ask if I’ll do it like their mother did.'],
  local:['Why sew a pocket on the inside?','A man coming out of here ought to have one place the rest of us haven’t looked.']
 },
 saint:{
  court:['When do you sleep?','Between the last hungry mouth and the first cold pair of feet. Sometimes they belong to the same man.'],
  market:['Who gets the bed by the stove?','Whoever needs carrying in. Last week it was a goat. You should’ve heard the complaints when she got the pillow too.'],
  local:['Do you remember all their names?','No. I remember the weight of them. You can tell when the bearers are brothers. Nobody wants to set the load down.']
 },
 powder:{
  court:['Why weigh a shoe?','A nail hidden in the heel adds half an ounce. A man hiding one won’t stand still long enough to weigh it.'],
  market:['How much for a tree?','Ask the elf. Then tell him what the ship will be called. You’ll get a better price.'],
  local:['How far can you hear the bell?','To the far end of the slip. I sign the wind with flags for the folk who lost their hearing there.']
 },
 drift:{
  court:['Who owns a wreck?','First I ask who’s missing. Then I ask who’s wet. The dry ones can wait outside.'],
  market:['What was your worst bid?','A barrel of boots. Every one a left. I spent a season looking for the other half of that wreck.'],
  local:['Can you play in a swell?','Better than I can on land. When she rolls to port I get the long stroke for nothing.']
 },
 west:{
  court:['Which pupil do you remember?','One who rowed backwards all the way home. Said she wanted to see what she’d survived.'],
  market:['How do you start an auction?','Whisper the first price. Everybody leans in. After that I can sell them the sand under their boots.'],
  local:['Do you eat on the crossing?','I taste. One spoon for salt. Another for pepper. By the far bank I’ve usually tasted a whole bowl.']
 },
 oak:{
  court:['Who planted the first tree?','A jay with a short memory. All our best planting is done by thieves.'],
  market:['How do you measure a raft in a swell?','I measure the rope before it goes out. Then I wait till the fellow holding the other end stops lying.'],
  local:['What makes a good handle?','Follow the grain all the way down. If it runs out the side, that’s where the handle will break.']
 },
 veil:{
  court:['How do you mark the edge of town?','With a plait in the reeds. Every spring we undo it and see where the children have built their nests.'],
  market:['Do leeches ever get loose?','I take a count before bed. If I’m short, I put a foot in the water. They know me.'],
  local:['How do you know an egg is ready?','Hold it to your cheek. A little scratch inside. Then a long rest. Making a door is hard work.']
 },
 thorn:{
  court:['Why leave the gate so narrow?','I want every lord who comes to see me to get down off his horse.'],
  market:['What makes a good pitch?','A patch of shade at noon. A little slope for the rain. Somebody selling hot onions upwind.'],
  local:['Do your hands hurt?','Only when I stop. That’s why you’ll hear me drumming on the table all through supper.']
 },
 cairn:{
  court:['Who weighs your weights?','Bram. I weigh his. Once a year a child swaps the boxes while we’re out of the room.'],
  market:['How small a weight can you make?','I’ve one behind my ear for weighing gold leaf. Don’t laugh. The last one went up my nose.'],
  local:['Do you ever print a song you hate?','Frequently. It costs a penny more if I can still hear it when I’m setting the next one.']
 },
 rook:{
  court:['What’s the first order of the day?','Dry socks. I lost more men to wet feet one autumn than I did to the whole western fleet.'],
  market:['What’s a prisoner worth?','Depends who writes back. Sometimes a letter comes with a lock of hair and I put my own money in.'],
  local:['Does she always come back?','No. That’s the part I like best about the mornings she does.']
 },
 white:{
  court:['Who cut the first step?','My mother. She needed a place to set me down while she cut the second.'],
  market:['How do you find things in the dark?','I let the silt fall. Then I spread my fingers and wait for the current to tell me what it’s going round.'],
  local:['How do you choose a stone?','I put my cheek against it and tap the far side. If there’s a crack, the sound never reaches me.']
 },
 bell:{
  court:['How do the blowers take a vote?','Each puts a bead in the same cup. We count them by colour. We used to use a clear cup. Once.'],
  market:['Will you buy broken glass?','By colour. A single blue chip in a pot of clear and I’ve bought a whole sky by mistake.'],
  local:['How do you know which chime is wrong?','I put a finger on it. If my headache goes away, that’s the one.']
 },
 tarn:{
  court:['How close was the vote?','Four votes. Five if you count the small one’s snail. I keep the shell.'],
  market:['Which part of a trap wears out first?','The bit I mended last week. A pike will find a new knot in the dark.'],
  local:['Do the ducks ever fool you?','One sits on my bench. Still as stone. I dip my brush. She sneezes.']
 },
 ash:{
  court:['Who gets the first iron?','Whoever can show me a broken tool. A new sword can wait for a man to mend his plough.'],
  market:['How many nails in a handful?','My hand or yours? That’s why I brought a scale.'],
  local:['What did you cast first?','A bell for my sister. I forgot the loop at the top. She still carries it in her pocket.']
 }
}
const home={
 human:['Who taught you your trade?', 'My mother kept the books. Every night I had to find the missing penny before I could go out.', 'Did she ever lose one?', 'No. She put it in my shoe. Took me three winters to think of looking there.'],
 dwarf:['What’s that tapping?', 'Somebody telling the floor we’re still up here. Three knocks before a load goes down. Two on the way up.', 'And one?', 'One means drop everything and run. Unless you’re the one holding the rope.'],
 elf:['Why leave that branch uncut?', 'We kept a thrush in that fork for eleven springs. In the twelfth we took the tree down.', 'What happened to the bird?', 'She followed the timber. Built in the rafters. Now we leave her a fork in every roof.'],
 orc:['How do you settle a quarrel here?', 'Put the pair on the same oar. Big one at the end. Little one close to the pin.', 'Does that work?', 'My brothers haven’t spoken in years. You should see that boat go.'],
 vesk:['How do you find home in the reeds?', 'Listen for a spoon on the side of a pot. Ours has a crack below the lip. Hear the little second note?', 'What if somebody mends it?', 'I’ll have to drop it again.'],
 gral:['Is it quiet under the ice?', 'Put your jaw to the planks. There. You can hear a boot land. A cup set down. A tooth loose in a great head.', 'Whose tooth?', 'Mine. It has been asking to come out since the thaw.'],
 krell:['Where did you learn to fly?', 'My aunt took me up the south face. Says she, “Down is easy. Tell me where you mean to stop.”', 'Where did you stop?', 'Halfway through a wedding supper. I still get a place at that table.']
}
// The four visitors in the mirror, as seen by each of the seven hosts.
const crossing={
 human:{
  human:['Do you remember the year we used a wedding sheet for a sail?','Did they get there in time?','Just. They were still picking the knots out of it when the bride came down the steps.'],
  dwarf:['A dwarf once told me he could hear a lie in a hammer blow. Can you?','Only if I know the smith.','That explains why he took me home to meet his sister.'],
  elf:['How long does a cut branch remember which way the sun comes up?','Plant it and see.','I did. The leaves have turned towards the window.'],
  orc:['An orc showed me how to tie a knot with one hand. Kept the other round my wrist till I could do it.','Want to try again?','With you? No. I like this wrist.']
 },
 dwarf:{
  human:['You put a mark on wood to say how tall a child is. We cut one in a doorpost of stone.','Does it last?','Too long. My little sister shows people the day she passed me.'],
  dwarf:['Hold still. I know that ring in your heel. Who shod you?','A cousin.','Mine too, at a guess. She always leaves a copper tack among the iron.'],
  elf:['I’ve seen your people fit a sill without a single nail. Doesn’t it move?','The whole house moves together.','I owe an old joiner a drink. I said he’d made that up.'],
  orc:['A crew of yours helped us lift a lintel. Started singing halfway up.','Did it help?','We raised the roof as well, while they still had a verse left.']
 },
 elf:{
  human:['Why do you cut your names into the bark so low down?','So the children can read them.','Mine did. We spent the better part of a summer looking for a boy called Tom.'],
  dwarf:['A mason of your people once offered to put a stone under a leaning tree.','Did you let him?','I did. The roots have grown round his initials. He comes to visit.'],
  elf:['Turn your hand over. Do you still get that little green stain at tapping time?','It never washes off.','Nor does mine. My father knew where I’d been before I opened my mouth.'],
  orc:['I watched an orc bend a bow in the smoke of a wet fire.','What did you learn?','That I’ve wasted a lot of good yew by being too proud to ask.']
 },
 orc:{
  human:['Is it true you keep a fork just for eating cake?','Sometimes two.','Good. I’ve been using the same one to hold the door shut.'],
  dwarf:['A dwarf made me an axe so true I could split a hair.','Did you?','Tried. My brother won’t sit still for a second go.'],
  elf:['An elf taught me to count the years in a stump. Took all day.','How old was it?','Three hundred and six. Then we counted his.'],
  orc:['Left hand up. I know that grip. Which end of the oar were you on?','The hard end.','Right answer. They’re both the hard end.']
 },
 vesk:{
  human:['I can tell a human boat in the dark. There’s always a kettle rattling.','How do you quiet yours?','We keep it full. You may come aboard thirsty.'],
  dwarf:['We traded reed mats for little iron shoes. I had to ask what went in them.','The ends of your poles.','Now we hear the bottom change from mud to stone before the boat turns.'],
  elf:['Is it true an elf can name a wood from the sound it makes?','Sometimes.','Then tell me what my neighbour is building at night.'],
  orc:['An orc carries a boat across the marsh. Why carry it?','Better than dragging it.','Yes. Three nests underneath it. I take the oars.']
 },
 gral:{
  human:['Your people nail a coin under the mast. I’ve found a few of those.','Did you keep them?','I put them back. If the ship ever rises, it will need its luck.'],
  dwarf:['That iron on you hums. I could pick you out in a crowd with my eyes shut.','What does it sound like?','Like a small bell under a great deal of water.'],
  elf:['I brought up a length of wood with writing on it. An elf read it and wept.','What did it say?','Three names. Hers was the last.'],
  orc:['An orc once challenged me to a breath holding match.','Who won?','I came up at dusk. He’d gone home. I think he’s still counting.']
 },
 krell:{
  human:['Why do your people put a little cock on a roof to tell the wind?','What would you put there?','A perch. I could tell you myself.'],
  dwarf:['I counted a dwarf’s steps from above. Eighty, eighty-one. Didn’t look down once.','Sensible.','I tried it. Missed the best view of the falls.'],
  elf:['An elf let me sleep in the crown of a pine. In the morning I found a cup beside me.','What was in it?','A cloud. By the time I woke up it was water.'],
  orc:['Do all your people sing that loud when they row?','Only when we’re lost.','I followed a boat like that for two days. I wish I’d known.']
 }
}
// A local reads the day from the thing it changes. Morning and late shifts
// have their own lines, even in the long light at midsummer.
const signs={
 human:{
  wet:'I’ve put a pan under the drip. It was a cup when I came in.',
  morning:'First boat was in before the baker. Six hungry men sat there watching a loaf rise.',
  late:'I said I’d be home by dark. If my wife asks, the sun was still up when you saw me.',
  Winter:'The pump handle froze solid. The children are selling snow by the pail.',
  Spring:'Half the landing came loose with the ice. We got it back with the washing still on it.',
  Summer:'Hot enough to melt the wax on a letter. My youngest knows what she’s getting for her birthday.',
  Autumn:'Geese all night. By morning even the baby was answering them.'
 },
 dwarf:{
  wet:'That brown run down the stone is iron. The green one’s copper. I get a free assay every time it rains.',
  morning:'First shift left me a heel of bread and a bill for sharpening the knife.',
  late:'No more hammering tonight. The little ones sleep a handspan from the other end of that stone.',
  Winter:'Measure the gap in a door now and you’ll know how much iron to shave off in June.',
  Spring:'Water in the bottom cut. Two crews pumping. One lad holding a candle and giving advice.',
  Summer:'The stone holds the heat till midnight. Put your bread on it at supper. Turn it once.',
  Autumn:'We chalk the high mark before the first frost. That way we know how far the stone moved.'
 },
 elf:{
  wet:'See how the grain lifts? Tomorrow I’ll shave it smooth. Tonight I can read it with my thumb.',
  morning:'The day starts when that thin band of sun reaches the sill. I had an hour to myself once. Then they cut a pine.',
  late:'Hear that? The last little creaks in the rafters. The wood lets go of the day before we do.',
  Winter:'Snow caught in a fork is heavier than a child. I go round with a long pole after every fall.',
  Spring:'The sap is up. If you want to keep a secret, stay clear of the tapping paths.',
  Summer:'A swallow took the hair from my brush for her nest. There’s a white stripe in it this year.',
  Autumn:'I save the last leaf for my brother. He presses them flat. A whole wood in a book.'
 },
 orc:{
  wet:'Wet ash makes fine soap. Makes a fine mess of the first person through the door, too.',
  morning:'Breakfast was a race. I came third. There are two of us and a dog.',
  late:'Long day. I put my boots by the fire and told them to go on home without me.',
  Winter:'We burn the bad oars first. Old grudges go up with a good hot crack.',
  Spring:'Ice went out loud. My brother tried to shout it down. He’s drinking honey through a reed.',
  Summer:'Hot boards. Bare feet. Fastest I’ve ever seen the watch move.',
  Autumn:'Last smoke of the year. Tie your meat up high. The dogs have learned to stand on one another.'
 },
 vesk:{
  wet:'Rain flattens a path in the reeds. Wait till it stops. The first stalks to rise mark shallow water.',
  morning:'A frog sits in my boot. We wait for each other to leave.',
  late:'Two calls left in the marsh. One is a bittern. The other is my son practising.',
  Winter:'Leave one reed standing through the ice. Come back in the dark and it will whistle you home.',
  Spring:'The nests are low. Keep your wake down. An egg floats just long enough to break your heart.',
  Summer:'Mosquitoes hear you breathe. Hum a little lower than they do. There. Both of us look fools.',
  Autumn:'We cut the long reeds now. My mother can weave a sleeping mat in the time it takes me to tie a bundle.'
 },
 gral:{
  wet:'The whole skin of the lake prickles. Below it, every drop sounds like a little bite.',
  morning:'Cold light on the top. Warm mud below. I lay there till a perch took me for a bank.',
  late:'The deep water goes dark first. I’ve had a long night already.',
  Winter:'The ice sings low tonight. Leave a little slack in the rope. The shore will move.',
  Spring:'Hear the plates grind? Once I slept through that. Woke up a bay away from my clothes.',
  Summer:'Too warm on the surface. Dive till your teeth ache. Stay there a while.',
  Autumn:'The cold water rolls under. All the old smells come up. I can smell a boat I lost as a child.'
 },
 krell:{
  wet:'One wet feather? Nothing. Ten? Nothing. A thousand? I take the stairs.',
  morning:'The east wall catches sun first. Stand in the lift. Even your coat wants to go up.',
  late:'Last light lasts longer high up. I used to climb for another five minutes with my book.',
  Winter:'Frost on the edge of a feather cuts like glass. Shake once before you fold.',
  Spring:'The first warm updraught is full of lost hats. I’ve made a fair living out of spring.',
  Summer:'Watch the gulls over the rock. No wingbeats. That’s a free ride all the way to the far point.',
  Autumn:'The young ones fly in a line behind me. I turn twice to count them. They turn twice too.'
 }
}
const craft={
 baker:['How do you tell it’s done?','Knock on the bottom. A good loaf sounds like an empty house.','And a bad one?','Sounds like my husband trying to get in after midnight.'],
 fish:['Which fish was caught first?','That little one. The rest followed it in. I ought to pay it a wage.','What would it buy?','A smaller hook, I expect.'],
 jeweller:['Where do the filings go?','Into that leather fold. At year’s end I melt the sweepings down.','How much do you get?','One narrow ring. My daughter wears the year she was born.'],
 stable:['Which end bites?','Front. Back end throws you within reach of the front.','How do you get on?','Call her by name. Stand still. She likes to do the choosing.'],
 charts:['Why is that stretch blank?','Three good pilots gave me three different depths. I left room for the fourth.','What if I sound it myself?','Write down the day as well. The water moves. So does the sand.'],
 chandler:['Can you save a split sail?','If there’s sound cloth either side. Give me a palm and a needle and I’ll show you.','Does the patch go inside?','Both sides. Put the seams a finger apart or you’ve made a lovely line to tear along.'],
 fletcher:['Why turn the shaft?','Watch the point. If it draws a little circle, that’s how far you’ll miss by at the door.','And across the lake?','Across the lake you’ll miss by a lake.'],
 healer:['What’s in the copper pot?','Water. The mint goes in the next vessel. Smell that cloth.','It smells of apples.','Then somebody’s borrowed the still again.'],
 tanner:['What happened to that hide?','See those two holes? A wolf got him as a calf. He lived another twelve years.','How do you know?','I stood up half the night sewing him back together.'],
 gun:['How do you test a barrel?','With a long cord. I’ve got a short one for people who ask for credit.'],
 herbs:['Do people pay you in kind?','A boatman brings me honey for his throat syrup. He stays to lick the spoon.'],
 general:['Do people still bring things to trade?','Somebody brought me a dozen eggs in a hat. I bought the hat too.'],
 cloth:['Can you let out a coat?','I leave a thumb of cloth inside every seam. People come home a different size.'],
 hardware:['Why keep bent nails?','The iron’s good. Give me five minutes and I’ll sell the same nail twice.']
}
// The same question at different benches. An answer and, where there is
// a second question, the exchange that follows it.
const bench={
 orc:{
  general:['My fool of a brother pays in eggs. Brings them in his cap. I pack his lunch in it.'],
  herbs:['I trade salve for clean jars. Old man up the hill brings one a day.','Does he need that much salve?','No. He likes the walk back. I go with him.'],
  cloth:['Give it here. Arms up. There. Put the thick shirt under it. You’ll need both.'],
  gun:['Tie a cord. Get behind stone. Pull.','Who gets to pull?','I do. I made it.'],
  hardware:['Knock it straight. Give it back. The lad who brought it wants to build a boat. He’s up to four nails.'],
  stable:['Both. Vak. Hold still. See how she comes to you?','What’s she after?','My sleeve. She sucks it when she’s scared. Let her.'],
  fish:['The big one. Took two of us to get it in. Hire it to haul nets, I said.','What would it buy?','Us. It earned more than we did.'],
  chandler:['I can. Sit down, mok. Give me that thumb too. You’ve split both.','Which do you mend first?','Thumb. Then you can hold the sail.']
 },
 elf:{
  general:['A woman brought in a jar of plum stones. I had sold her the sapling seventeen years earlier. I gave her back her penny.'],
  herbs:['One family pays in lavender. I know the bend of their path from the burrs that come in with it.'],
  cloth:['Easily. See that pale line inside? That was the size you said you were.'],
  gun:['A cord, a stone wall and a moment of silence. It’s the silence I have most difficulty arranging.'],
  hardware:['Each tells me which way the grain ran. The last man to mend this door hung it upside down.'],
  tanner:['Two little holes. A wolf caught him in his first winter. He had twelve more.','How do you know?','I sewed those holes by moonlight. That crooked stitch is where the moon went behind the roof.'],
  healer:['Spring water. The leaves go in later. Tell me, what does that first drop smell of?','It smells of apples.','How interesting. My sister assured me she had rinsed it.'],
  fletcher:['See the point describe a circle? A small error here grows handsomely with distance.','And across the lake?','You may choose which shore to miss.'],
  fish:['That perch. She led the others in, just as she did last spring. I owe her a wage.','What would it buy?','A certain gap in the net. I have left it open for her.'],
  charts:['In my first copy that was an island. I used to sit under a birch there.','What if I sound it myself?','Allow for the birch. It was still standing the last time I passed over it.'],
  jeweller:['Into this fold of leather. On the last day of winter I cast a ring from them.','How much do you get?','Just enough to carry the year inside the band. That thin one was a very good year. I wasted almost nothing.']
 },
 dwarf:{
  general:['Three dozen eggs for two hammers. Fair enough. Next day the lad brought back one hammer and asked for eighteen hens.'],
  herbs:['Four clean bottles for a pot of salve. Five if I have to fetch the corks out.'],
  cloth:['Two fingers each side. Four in all. Any more and I’ll need a piece of your trousers.'],
  gun:['Two wedges. One long cord. A good stout wall. If the breech moves a hair, I start again.'],
  tanner:['Twelve years of good leather. Two holes from a wolf. Bill me for the holes if you like.','How do you know?','I put nine stitches in that calf. Should’ve been ten. He stood up.'],
  charts:['Three pilots. Three depths. Same day, same rock, same blasted pole.','What if I sound it myself?','Measure the pole first. I’ve had time to think.'],
  chandler:['Two patches. Thirty stitches a side. I’ll do one. You do the other.','Does the patch go inside?','Yours does. If you sew like you tie knots I’d rather the quay saw mine.']
 },
 vesk:{
  general:['A soft step outside. A sack of mussels on the sill. Someone settles a debt.'],
  herbs:['Yes. A basket of moss pays for a salve. Leave the roots. We trade again next spring.'],
  cloth:['Sit. Let the cloth settle. The seam pulls here. I leave you space for a winter shirt.'],
  gun:['A cord from the far side of the bank. I wait till the last nest is empty.'],
  healer:['Water. Listen. The hiss stops when the seal sits right. Smell the cloth.','It smells of apples.','Yes. My sister owes me a clean cloth.'],
  chandler:['Yes. Pass the needle. Sit on this edge. Feel where the pull stops?','Does the patch go inside?','One each side. Leave a space between the seams. Water finds a straight path.'],
  fletcher:['See the tip sway? The reed still leans towards the sun.','And across the lake?','Across the lake I take a boat.'],
  fish:['The little one. It swims in first. The others follow. A good guide deserves a wage.','What would it buy?','Safe passage. I slip it back.']
 },
 gral:{
  general:['Someone sets a jar down. I feel a small storm inside it. A hundred little fish. All turning together.'],
  cloth:['Breathe in. I can feel the thread tighten under my hand. There. Now there is room for the breath after that one.'],
  gun:['From behind the stone. I rest one hand on it. When the barrel cracks I feel two blows. Very close together.'],
  baker:['I rest my palm on the crust. A good loaf ticks very softly as it cools.','And a bad one?','It makes one loud sound. When I put it down.'],
  healer:['Water. Each bubble strikes the lid. Put a finger here. There is a smell as well.','It smells of apples.','Yes. I am learning to make a drink for a friend who cannot swallow the leaves.'],
  chandler:['Yes. Stretch the cloth between us. I can feel the tear go on past your hand.','Does the patch go inside?','A patch on each face. Now pull again. There. The strain passes around the tear.']
 },
 krell:{
  cloth:['How much? No, wait. Lift your arms. Higher. I can give you another handspan.','Both sides?','Of course both. What do you want to do, fly in circles?'],
  healer:['Hear that? Three knocks, then a whistle. My own design. Catch the first drop. Quick.','It smells of apples.','Apples? Oh. Wrong pot.']
 }
}
// An answer knows only what happens on *every* branch of its story.
const news={
 west:['town-bowls','Did you hear about the ninth bowl?','You’re the one who counted! Each time the ferry ties up now, somebody counts the bowls twice.'],
 oak:['town-oak','Still arguing about that tree?','Since you heard the case, people have been asking who owns the shade of a moving cart.'],
 veil:['town-veil','How’s the fishing since that business with the heron?','Quieter. Half the bank is watching the bird to see where to cast. You taught them that.'],
 thorn:['town-thorn','Do you remember the drum?','After what you heard I tried counting the strokes myself. I get to six and my hand stops.'],
 elm:['town-elm','Have you seen the blue coat?','I heard how you came to wear it. I check my lining now. Turned up three pins and a very flat plum.'],
 lamp:['town-lamp','Are the moths still about?','I kept one of the wings after you went. Hold it up to a light and you can see each little scale.'],
 saint:['town-saint','Is that grave still giving trouble?','People used to hurry past. Since you went down there, they stop. A few have taken to bringing flowers.'],
 salt:['town-salt','Do people still tell the story of the eggs?','You’re in it. Only now there are thirty eggs and you caught the lot in your hat.'],
 kiln:['town-kiln','More hollow bricks?','You started something. Half the town is tapping on the other half’s walls.'],
 rook:['town-rook','Any more ransom notes?','Every time a hawk lands now, somebody looks under its feet. That’s your doing.'],
 white:['town-white','Do you remember my climb?','Every step. I felt the weight go from one foot to the other. Even up there.'],
 crown:['crown','Heard anything from the laundry?','Since you went through those pockets, the washing comes back with a list of what fell out. I miss the little surprises.'],
 bell:['town-bell','Did you hear about the singing glasses?','After you left, a child tried it with the soup bowls. Quite a lovely note. Soup all up the wall.'],
 pine:['town-pine','Did you hear the knock at the inn?','You heard it too? That makes three of us. Four, counting whoever knocked back.'],
 tarn:['town-tarn','Seen a wooden duck lately?','One on the water yesterday. I called your name and it turned round.'],
 drift:['town-drift','Did anybody ask after that figurehead?','A little boy with a fiddle. I told him you’d been looking into it. He asked me to play.'],
 ash:['town-ash','Have you found another bent nail?','I kept one from that batch you tested. It holds my coat well enough.'],
 cairn:['cairn','Seen a copy of the forbidden sheet?','Since you got mixed up in it, the printers leave a line blank for us to fill in. I wrote a very short poem.']
}
const memory={
 human:'I’ve heard what you did ashore. In three different ports. The part about you gets longer every time.',
 elf:'I heard your name ashore. Someone cut it into the underside of a bench. You have to lie down to read the good part.',
 dwarf:'I hear they paid you for that job ashore. Did they count out the money in front of you?',
 orc:'You finished that business ashore and came back in one piece. I won a little money on that.',
 vesk:'Your name reached the reeds before your boat did. Voices travel a long way over still water.',
 gral:'I heard them telling your story through the bottom of a boat. I stayed till they got to the part where you came back.',
 krell:'You’ve made a name for yourself ashore. I heard it shouted from one roof to another.'
}
const watch={
 human:['Will you stand the next watch with me?','Only if you tell me when I start talking in my sleep.','What do you say?','Last time I sold the boat.'],
 elf:['How do you know we’re drifting?','I line up two trees on the shore. Near one stays put. Far one walks away.','And in the dark?','Two lamps. Or I wake you.'],
 dwarf:['What do you listen for on watch?','A change in the knock of the mast step. A loose wedge can cost you the whole rig.','Have we got a spare?','Three. One under your bunk. That’s why it lies level.'],
 orc:['How do you keep warm on watch?','I wrestle the next one awake.','And on a quiet night?','I let them win.'],
 vesk:['Can you tell where the shoal starts?','Small ripples cross the swell. Count three. Set the pole down.','What if it goes deep?','Then I was wrong and we’re both dry. A happy mistake.'],
 gral:['How do you know the anchor holds?','I lay my jaw on the rope. A dragging anchor makes a low, hungry sound. I go down to listen.','Alone?','There’s an old pike down there. We take turns being startled.'],
 krell:['What’s the view from the mast?','You can see the rain coming well before it gets here.','Why didn’t you warn me?','I did. You waved.']
}

export function workLines(people,town,kind){
 const day=signs[people],at=new Map()
 if(!day)return at
 const own=kind==='bank'?banks[town]?.work:neighbours[town]?.[kind]
 if(own)at.set('work',own)
 if(!kind||kind==='local')at.set('home',home[people])
 if(kind==='crew')at.set('watch',watch[people])
 else if(craft[kind]){
  const reply=bench[people]?.[kind]
  at.set('work',reply?[craft[kind][0],...reply]:craft[kind])
 }
 for(const [id,exchange] of Object.entries(crossing[people]))at.set(id,[id===people?'Do I remind you of home?':'Have you met many of my people?',...exchange])
 for(const [key,text] of Object.entries(day))at.set(key,['How’s the day treating you?',text])
 if(town&&news[town])at.set('news',news[town].slice(1))
 if(kind==='crew')at.set('news',['Any word from shore?',memory[people]])
 return at
}

// Build only when someone asks. No poll while a shop is open or a ship sails.
export function workTalk(g,people,voice,town,kind){
 const p=g.p,w=g.w,q=g.walker||p.ship||{},sky=weatherAt(w.time,q.x||0,q.z||0),hour=w.time%2400
 const moment=sky.rain>.3||sky.storm>.35?'wet':hour<200?'morning':hour>=1160?'late':calendar(w).season
 const done=p.jobs?.done||{},heard=town?done[news[town]?.[0]]:Object.keys(done).length>0
 const options=workLines(people,town,kind),nodes={},choices=[]
 const family=people==='human'&&familyStory(town,voice)
 if(family){
  choices.push({say:family[2],to:'shore'})
  nodes.shore={text:family[3],voice,choices:[{say:'I had another question.',to:'first'}]}
 }
 for(const key of [heard&&'news',kind==='crew'?'watch':'work',moment,p.look?.people||'human','home']){
  const pair=options.get(key)
  if(!pair)continue
  const [say,text,ask,reply]=pair,to='ask-'+key
  choices.push({say,to})
  const back={say:'I had another question.',to:'first'}
  nodes[to]={text,voice,choices:ask?[{say:ask,to:to+'-again'},back]:[back]}
  if(ask)nodes[to+'-again']={text:reply,voice,choices:[back]}
 }
 return {nodes,choices}
}
