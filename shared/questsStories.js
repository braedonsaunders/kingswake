import {byRoad} from './marches.js'

// Paths are saved as indices. Append alternatives, never reorder published replies.
// A page only pays on its last line so a dropped story can always be begun again.
const page=(at,task,text,...choices)=>({at,task,text,choices})
const go=(label,to,note,need)=>({label,to,note,need})
const end=(label,ending,after,give,need,cost)=>({label,ending,after,give,need,cost})
const story=(title,kind,rumor,pages,requires)=>({title,kind,rumor,pages,requires})

export const quests={
 bowls:story('The Empty Ferry','Mystery','Every morning a hot breakfast crosses the lake on an empty ferry. Yesterday someone sent back a tooth.',{
  start:page('west.market','Ask Osric about the tooth','“Eight hands to a boat. I load eight bowls, Nell gets nine back for washing. Now look what came up in the ninth. See that little gold star in the enamel? I used to do tricks like that when I had a steady hand.”',
   go('Let me carry the bowl back.','kitchen','Osric lent me a bowl. There’s a gold star in the tooth.')),
  kitchen:page('west.local','Show Nell the gold star','“Little star, big mouth. My brother Per used to whistle through that gap. He took a ferry out the night the warrants came. I get a mark in the bowl once a week. They tell me I’m feeding a dead man.”',
   go('Who washes up at the inn?','sink','Nell thinks Per still works the crossing. I’m to look for his mark in the wash water.'),
   go('Let me see the ferry rolls.','roll','Nell gave me her brother’s berth number. I can check it with Kit.')),
  sink:page('west.inn','Read the bowl by lantern light','The glaze thins to amber over the flame. Scratched underneath, nine stick figures climb out of a boat. The smallest holds a star. A voice behind the partition whispers, “Ask Nell if I can bring them all.”',
   go('Fold nine places into a napkin.','table','Someone behind the wall asked for nine places. The missing ferry was a school boat.','lantern')),
  roll:page('west.court','Find berth nine in Kit’s register','“Per’s on my list of the drowned. So are eight little apprentices who ran from the rope house. We stand to lose our charter if they’re found aboard. You can put them back on my books, if you’ll put your own name down first.”',
   end('Sign as their surety.','Nine living names','Kit crosses out the date of the sinking. In the margin eight children practise your signature. Per draws a star in place of his.',{marks:7,dressing:1}),
   go('No names. Tell me where they eat.','table','Kit keeps Per and eight runaway apprentices dead on paper. Nell ought to know.')),
  table:page('west.local','Set the table with Nell','“Eight children! And here’s me sending the same porridge every day for a year.” Nell reaches for a ladle. “I could hire them on for the breakfast run. Or I could keep my mouth shut.”',
   end('Leave the back door on the latch.','A quiet table','Nell sets a row of little bowls behind the flour bin. A whistle comes from the wall. She answers very badly and has to start again.',{marks:3,stew:2}),
   end('Make the breakfast run a paying job.','A breakfast crew','Nell sews nine stars on nine aprons. The rope house sends a man to count them. She charges him for a seat.',{marks:9},null,{food:2}))
 }),
 coals:story('A Fire in the Rain','Survival','A tin matchbox is tied to the Bottle Post, along the shore from Still Water. The name on the lid has been struck through twice.',{
  start:page('west.pier','Open the matchbox at the head of the pier','One dry match, a curl of birch bark and a dare in a child’s hand. “Bet you can’t get a fire going as quick as Grandad. No taking wood from his pile. Cinders count.”',
   go('Take the dare.','coal','The children play by the Town Swing. I need to split a fresh trunk or strike a stone with my pick.')),
  coal:page('west.inn','Look for live coals at the back of the inn','A little hand has raked the ash into a nest. Beside it lies a stack of very small boots, all dripping. Someone downwind is doing their best to hold in a sneeze.',
   end('Build a high fire for the wet boots.','A tent of socks','You stack fresh splits in a square. Three children emerge to claim four pairs of boots. The fourth pair belongs to a patient old dog.',{stew:2,dressing:1},'logging'),
   end('Strike a spark into the birch curl.','One match to spare','A chip of ironstone flares on your pick. You tuck the dry match back in its box. On the lid, the word “Grandad” has been scratched out to make room for your name.',{wedge:2,marks:2},'pick'))
 }),
 toll:story('A Bell Without a Tongue','Expedition','The toll thieves left a boy tied up in a sack. According to the boy they also stole his voice.',{
  start:page('west.inn','Meet Fen at the inn','A boy holds out a slate. “I can have my voice back if I steal the bell again.” He wipes out “again” with his cuff. His wrists are raw.',
   go('Take me as far as the tracks.','camp','Fen saw the bell hauled uphill. Clear The Last Toll and search the camp.'),
   go('Can you write what you heard?','slate','Fen remembers the sound of two different bells.')),
  slate:page('west.pier','Listen at the end of the pier','Two knocks against the pilings. A pause. Three more. Fen rocks back on his heels, shaping the word “help” without a sound. There’s a string running down his sleeve.',
   end('Tug the string twice, then three times.','A private language','From below the boards a little girl bangs twice for yes. The pair taught themselves to call for help while the ferrymen were away. They teach you the reply.',{marks:3,oil:1}),
   go('Follow the string uphill.','camp','Fen’s alarm wire runs up the slope to The Last Toll. Clear the camp.')),
  camp:page('west.road','Inspect the fire at The Last Toll','The bell’s iron tongue lies in the fire, black with soot. Coiled about it is a finer wire leading back to the inn. Someone has been sounding the alarm from both ends.',
   go('Follow the thin wire back.','answer','I found the bell tongue at the fire. Someone in the inn had a line to the thieves.')),
  answer:page('west.inn','Ask Fen who rang first','“Me,” Fen croaks. “Two for a man alone. Three if he had friends. They promised they’d leave the dinner boats alone.”',
   end('Leave the signal in his hands.','Lookout','Two, then three. Even the merchants know the code now. Fen gets his first boots from a man he once sold for a penny.',{marks:8,dressing:2}),
   end('Cut the wire. Give him work at the oars.','An honest ache','He complains loudly of blisters all the way to the far bank. His sister can hear him from the inn.',{marks:11}))
 }),
 map:story('Where the Blue Thread Ends','Expedition','A blue thread caught on the Loon Bell runs straight into the lake. In places it has been spliced with human hair.',{
  start:page('lamp.pier','Take up the thread at the pier bell','The knots are a boat’s length apart. A needle of bone is stuck in the bell post, still threaded. The last knot points east.',
   go('Wind it round the needle.','line','The thread leads east, to the bench where the pilots sit near Lungehold.')),
  line:page('salt.pier','Trace the line at the pilots’ bench','Wound about the arm of the bench is a braid of grey hair. There’s a message in knots. You can feel where the old pilot stopped to warm her fingers. “Keep on to the east. Look into the light.”',
   go('Follow her last bearing.','glass','I should bring a lantern to Gull Rock Light, far out to the east.'),
   end('Leave the line here for the next boat.','A handrail in fog','Your needle fits a hole in the back of the bench. Under tension the hair sings low enough to feel through a hull.',{oil:2,marks:4})),
  glass:page('rook.pier','Hold a lantern up at the pier light','A pattern of needle holes throws a map onto your sleeve. A woman in a little boat has sewn a path between every house on the shore. One window in the north is still dark.',
   go('Copy the map onto my cuff.','last','Only one window is dark on the pilot’s map. It looks down on the Bench at the End, by High-Anchor.','lantern')),
  last:page('crown.pier','Light the last window at the end of the pier','Folded under the seat, in oilcloth, you find the pilot’s unfinished embroidery. She has stitched herself in the boat, standing up. There’s room on the seat for one more.',
   end('Sew in the needle as a silver oar.','The last crossing','A breeze catches the cloth. For the length of a breath her boat sets off, the bright oar dipping into the blue.',{marks:16,oil:2}),
   end('Unpick the boat and sew a house around her.','Home by water','You put her chair where she can see the lake. In the seams of the old sail you find a winter’s worth of provisions.',{food:7,stew:3,dressing:2}))
 }),
 oak:story('The Verdict of a Tree','Survival','At Sylhaven two families have inherited opposite halves of a living tree.',{
  start:page('oak.local','Hear Dory’s case','“My aunt gets the sunny half. I get the shady half. It’s a grandfather oak, and last week the whole blessed thing turned round. You work timber. Is that possible?”',
   go('I’ll split a fresh log to show you.','ring','Split a fallen trunk with an axe. Take a reading to Moss on the hill.'),
   go('Show me the deed.','deed','Dory’s aunt left the deed with Hester at the pier.')),
  ring:page('oak.court','Bring a fresh cross section to Moss','“See the tight little rings? That’s the side the wind leans on. Both halves have them. Look close where the grain curls round the old wound. Two saplings grew together.”',
   end('Rule for two trees, one to each.','A divided shade','Two fences go up, each with a gate in the middle for the other family’s swing.',{marks:8,wedge:2},'logging'),
   end('Give the whole tree to the children.','A third claim','Moss fits a ladder instead of a boundary post. The children hand down the first acorns in equal lots.',{wood:8,stew:2},'logging')),
  deed:page('oak.market','Read the deed with Hester','“Says here they inherit the shade. The tree belongs to the mill. I can sell it for you if you like.”',
   end('Sell the shade to the mill as well.','A fair day’s shadow','Hester buys a strip of darkness exactly as long as her lunch break. She pays you the broker’s fee.',{marks:5}),
   end('Buy the trunk for the family.','A living deed','Dory wraps the deed around a branch. By the time the ink fades there is new bark over the seal.',{marks:10,wedge:1},null,{gold:3}))
 }),
 veil:story('The Heron’s Fee','Survival','Bess pays for fish put back alive. The reward doubles if the fish has already been caught.',{
  start:page('veil.local','Find Bess on the reed walk','“I stitched up a pike once. Spent a month cutting thread out of myself with those teeth marks. Now a bird comes to my door for breakfast. Let a fish go for me, will you? I want to see which way she flies.”',
   go('I’ll cast and set one free.','flight','Catch and release a fish with K, then look out from the Reed-Hold pier.')),
  flight:page('veil.pier','Watch for the heron after a release','The heron lifts from the reeds with a wriggling tail in her bill. You lose sight of her behind the roofs. Three white heads bob up over the inn chimney.',
   go('Follow her to the nest.','nest','Three chicks live over the quayside inn.','released')),
  nest:page('veil.inn','Check the chimney from inside','“When the fire’s lit they settle,” says the cook. “When it goes out they scream. They’ve got us baking all night.”',
   end('Line the nest with clean tow.','A feather bed','A single plume drifts down the flue in the morning. The cook slips it into the band of your hat.',{marks:7,dressing:2}),
   end('Keep the ovens full.','Midnight bakery','With the first batch of bread the chicks go quiet. Bess takes to delivering both babies and breakfast.',{stew:4,marks:5},null,{wood:2}))
 }),
 thorn:story('Drumskin','Intrigue','Jon Brack has orders to announce an execution by drum. He asks if you can count to seven.',{
  start:page('thorn.local','Hear Jon’s orders','“Seven strokes for a hanging. Six to open the gate. Eight for a fire. My sister is the one in the cart. They caught her snaring a goose on the baron’s grass.”',
   go('Give me the sticks.','stroke','Six opens the gate, seven calls the hangman, eight sounds the fire alarm.')),
  stroke:page('thorn.court','Beat the signal before Lord Thorn','A white goose stakes out the middle of the execution yard. The baron watches from his chair. Six beats in, the guard takes his hand off the cart.',
   end('Stop at six.','An open gate','The cart rolls downhill. Jon’s sister climbs out at the bottom and briskly walks the horse through the gate too.',{marks:6,stew:1}),
   go('Strike a seventh.','goose','At seven, Lord Thorn stood to read the charge.'),
   end('Strike twice more.','The bucket line','Water comes from all sides. Nobody notices a dripping woman join the line. Jon passes her a pail and a change of clothes.',{marks:4,dressing:2})),
  goose:page('thorn.court','Enter a plea','“Theft of a white goose, sole bird of its kind within these walls.” A honk breaks the silence. The clerk looks down at his fine new quill.',
   end('Call the victim to the stand.','His lordship’s witness','The clerk reads the evidence into the record as one long hiss. Jon’s sister is fined a feather and sent home.',{marks:9}),
   end('Buy the bird its freedom too.','Loose feathers','You leave town in a small procession. The goose leads it.',{oil:2,marks:8},null,{gold:1}))
 }),
 cairn:story('A Pound of Silence','Mystery','Lark’s latest song has a blank line in the middle. Humming the missing bar carries a fine.',{
  start:page('cairn.local','Read Lark’s forbidden sheet','“They seized the type for one whole line. But I keep a weight for each word. Here. Boat weighs one. Man weighs two. King weighs four. The censor put six on the pan. Two words.”',
   go('I’ll weigh the missing words.','guess','Boat weighs one, man two, king four. Two words weigh six.')),
  guess:page('cairn.market','Order the missing type from Bram','“What was seized must be paid for in lead. You’re sure of your words? The censor’s men are upstairs.”',
   go('Boat and king.','bad','Bram weighed out five. The scales fell short.'),
   go('King and man.','true','Six on the nose. Bram had the type waiting under his counter.'),
   go('Man and boat.','bad','Bram weighed out three. The scales fell short.')),
  bad:page('cairn.inn','Recover the bill from the censor','A man in a long coat reads you a bill for the difference. A little crown is stamped beside his thumb.',
   end('Pay the difference and print a rest.','A bar of silence','The new edition sells out before dinner. At every performance the whole room stops breathing together.',{marks:4}),
   go('Lift a rubbing of the bill.','true','The bill says “king” and “man”. I have it under the censor’s seal.','hands')),
  true:page('cairn.local','Give Lark the missing line','“The king was a man.” Lark grins. “That was the whole business. Imagine the trouble if I’d put in what kind.”',
   end('Print it under my name.','Six ounces of treason','Your name comes out backwards. Lark swears it’s safer that way.',{marks:10}),
   end('Sell it to the town crier.','A human voice','The crier has to practise saying the last word without laughing. He pays for the lesson.',{gold:4,marks:3}))
 }),
 elm:story('Sentence in Blue','Intrigue','The tailor at Narrow Port makes a particular coat for men who have escaped him.',{
  start:page('elm.local','Try on Giles’s blue coat','“I put a map inside every lining. The last fellow came back to tell me I’d put a tree on the wrong side of the road. Would you see what’s out there now?”',
   go('I’ll check the tree line.','wood','Inspect the deserted patrol’s camp at The Gallows Wood. Clear it first.'),
   go('I know what it’s like to stand before the watch.','bench','Giles will trust my word about the courts. I can show the judge his work.','record')),
  wood:page('elm.road','Search the old patrol’s fire','Blue strips hang from the branches. A half-finished coat lies in the ashes. Someone has added a path coming back the other way, marked with a little house.',
   go('Take the coat to the assize.','bench','The patrol was using the coats to find its way home.')),
  bench:page('elm.court','Petition Lord Alder','“Every man in that patrol is under sentence for desertion. Every winter I send one of them a new coat.” He opens the cupboard. “What colour for this year?”',
   end('Turn the blue inside out.','A road in plain sight','Soldiers start taking the house path in daylight. Giles hires two of them to sew.',{marks:11,dressing:1}),
   end('Make him a coat to match.','The judge walks home','Alder walks the return path himself. In spring he orders the first mile paved.',{marks:6,oil:3}))
 }),
 lamp:story('Moths at Noon','Mystery','Sola has been buying up broken chimneys. She pays best for the ones that hold a shadow.',{
  start:page('lamp.local','Inspect Sola’s glass','“Put your lantern behind this. Careful, that edge is hungry.” On the wall a tiny ship rolls onto its side and rights itself. “Every chimney saves the last thing it saw. This one keeps changing.”',
   go('Line up the cracks.','lens','Hold a lantern to the green glass on the pier.','lantern')),
  lens:page('lamp.pier','Look through the green glass','The wreck is upside down. When you turn the glass, a dozen moths become little sails. They’re trapped between the walls of a double chimney.',
   end('Pry the seam open with a pick.','A fleet of moths','For a moment the whole fleet hangs over the harbour in battle order. Then a child walks by with a candle.',{oil:3,marks:4},'pick'),
   go('Carry the fleet to the light keeper.','shadow','Els will know how to draw the moths out alive.')),
  shadow:page('lamp.court','Show Els her fleet','“Leave them in the dark and they’ll follow the first light they see. Where shall I put it?”',
   end('In the window of the sickroom.','Night watch','Patients count the little shadows drifting across the ceiling. One of them sleeps for the first time in a week.',{marks:8,dressing:2}),
   end('Shine it over the lake.','A new constellation','The pilots name the swarm after you. It lasts a night.',{marks:10}))
 }),
 saint:story('The Borrowed Grave','Mystery','Rufus has dug the same grave on four mornings. By noon each day someone has filled it in.',{
  start:page('saint.local','Speak with the gravedigger','“There’s something warm in there. I’ve dug enough holes to know when a body’s had time to cool. Bring a spade and meet me where the guests sleep.”',
   go('Keep the earth loose for me.','dig','Take a spade to the inn at Sturgeon’s Gate.')),
  dig:page('saint.inn','Lift the loose hearthstone','A draught of hot air flutters your sleeves. In the clay under the inn a woman is drawing loaves from an oven. “If you’ve come for the burial fee you can have it in bread.”',
   go('Hand her the spade to turn the loaves.','linnet','The grave is a chimney for an underground bakehouse.','shovel')),
  linnet:page('saint.court','Tell Mother Linnet what rises','“A grave costs a penny a year to keep. A bakery costs thirty in tax.” The abbess rustles through a stack of invoices. “Have you thought about what you’d like on your stone?”',
   end('Let the grave bear my name.','Here lies a hungry soul','Mother Linnet sends a loaf down to the boats each week in memory of your appetite.',{stew:3,marks:6}),
   end('Register it as the hospice kitchen.','Bread for the living','A queue forms over the hearthstone. Rufus comes in from the yard and joins it, spade in hand.',{marks:11,dressing:1}))
 }),
 salt:story('Thirteen Eggs','Survival','Adel’s shipwreck provisions include a sealed egg for the thirteenth day. She wants a volunteer.',{
  start:page('salt.market','Volunteer at Sim’s stall','“Thirteen days on a wreck and the only egg left rattled. Adel swears she can do better. Want to try one?”',
   go('I’ll eat with Adel.','egg','Adel tests hunger cures in Crown Shore. Turn up hungry or bring a fresh catch record.')),
  egg:page('salt.local','Test the last egg','“If it rattles, it’s full of salt. If it sings, we’ve got trouble.” A faint piping comes from your pocket.',
   end('Give it the warmth of a hungry belly.','The fourteenth day','A damp yellow chick tumbles into your lap. Adel fetches you a very large bowl of soup by way of apology.',{marks:9,stew:3},'hungry'),
   end('Set out some fresh fish as bait.','A saltwater chicken','A beak pokes out and grabs the first scrap. Sim writes a new label for his cask. “May contain poultry.”',{marks:8,food:4},'landed'),
   end('Trade my own lunch for a basket of straw.','First hatch','Adel finds a broody hen and slips the egg under her. Your next cask comes with a small clawed footprint on the lid.',{marks:5,dressing:1},null,{food:1}))
 }),
 kiln:story('The Hollow Brick','Survival','Pip can hear a heartbeat in one brick out of every hundred. Today an entire wall is beating.',{
  start:page('kiln.local','Put an ear to Pip’s wall','“Tap the bricks in pairs. Any hollow one, lift it out. If the captain comes, tell her you’re here about the cracks.”',
   go('I’ll need a sample of fresh stone.','sample','Mine stone or dig fresh earth, then bring a sample to the quay.')),
  sample:page('kiln.market','Test the new clay with Arthur','A sharp tap and a hollow brick opens along the seam. Inside it a little clay bird swings on a nail. A draught through the wall makes it peck.',
   go('Fit the bird with a stone clapper.','bird','The birds are wind gauges. A whole wall beating means the kiln is drawing too hard.','mining')),
  bird:page('kiln.court','Warn Mag about the draught','“Shut it down and the last hundred tiles will crack. Keep it hot and we’ll need a screen between here and the houses.”',
   end('Pull the dampers closed.','An expensive quiet','Mag lays the broken tiles into a red path. With the kiln cold you can hear the real birds outside.',{marks:7,wedge:2}),
   end('Build a screen across the yard.','A hundred roofs','The tiles come out a rich dark violet. Pip saves one for you, with a tiny beak print in the corner.',{marks:14,wedge:2},'hammer',{stone:4}))
 }),
 rook:story('The Ransom Bird','Intrigue','The fort’s fastest falcon has come back with a ransom tied to its leg. The prisoner named on the note is the falcon.',{
  start:page('rook.local','Look under the bird’s jesses','“Ames insured her against capture. Now every time she comes home he has to buy her freedom. Look there. That little strip of red leather comes from a cavalry boot.”',
   go('Follow the boot prints uphill.','spur','Clear A Rook in Winter. Look for the falcon’s red leather at the fire.'),
   go('Ask who collects the money.','ledger','Ames keeps the list of ransom payments by the water.')),
  spur:page('rook.road','Match the leather at the camp','The boot has a hole through the heel large enough for a thumb. Inside, a dozen receipts made out to the widows of the garrison.',
   go('Bring the receipts to Vey.','vey','The ransom is a pension for the widows of Pine-Reach.')),
  ledger:page('rook.market','Follow the money with Ames','“I collect it. I also pay it. In between there’s an hour where I’m the richest man on the lake.” He asks if you’d care to watch his books while he goes for a walk.',
   end('Sign a release for the bird.','Paid in full','The bird takes the signed release to the far shore. She comes back with a bill for carriage.',{marks:6,oil:1}),
   go('Find the account under the blotter.','vey','Ames borrows the ransom for the widows’ fund and pays it back on payday.','hands')),
  vey:page('rook.court','Lay the pension scheme before Vey','“A falcon eats a pigeon a day. A widow eats rather more. I could make those women my creditors, or give them the bird.”',
   end('Make the fort owe them.','First in line','The widows arrive on payday with their own accountant. Ames has never looked so relieved.',{marks:13}),
   end('Give them the falcon.','Ladies of the hunt','The first rabbit goes to the woman who taught Hollis to whistle. The second goes to you.',{food:5,marks:8}))
 }),
 white:story('The Weight of a Promise','Expedition','May Dove carves footsteps into new stairs. Her commission calls for the tread of a person with nothing to lose.',{
  start:page('white.market','Take Rain’s wax impressions','“Up to the very top. No tools in your hands. No shortcuts. If you’re careful you’ll leave a little of yourself in every step.”',
   go('Press the soles of my boots into wax.','top','Climb to Orrin at Drowned Reach on foot. Walk at least 55 m from the pier and empty my hands with R.')),
  top:page('white.court','Present the wax to Orrin','“You drag your left heel. My brother walked like that. I’d know the sound of him coming up the stair even now.” Orrin turns the wax over. “Will you give him a way down?”',
   go('Carry the wax back to May.','cut','Orrin wants May to carve a descending set of treads.','climb')),
  cut:page('white.local','Choose a direction for the footprints','“Look at this.” May lays two prints side by side. “The feet of a man going up and the feet of a man going down. Side by side it looks like they’re dancing.”',
   end('Set them heel to heel.','The pilgrims’ reel','By evening the whole flight is a dance floor. An old man takes Orrin’s arm for the difficult turn.',{marks:10,stew:1}),
   end('Let the tracks lead down to the lake.','A shorter pilgrimage','Pilgrims start giving thanks at the bottom too. Rain sells more wax than ever.',{marks:7,oil:2}))
 }),
 crown:story('The Last Pocket','Intrigue','Inside the late king’s best shirt there is a pocket large enough for a door key and small enough to hide from a valet.',{
  start:page('crown.local','Search the laundry with Iris','“Every Tuesday there was flour in that pocket. I took a cast of his key in soap. Help me find the door before the wash water cools.”',
   go('Look among the kitchen keys.','key','Clemency keeps the palace keys.'),
   go('Look for a flour merchant.','flour','Odo supplied the royal flour.')),
  key:page('crown.court','Fit the cast to Clemency’s keys','“It fits the bread hatch. You had to turn it from the outside. He liked to queue on Tuesdays. Said it was the only way to find out how the war was going.”',
   go('Try the hatch at the inn.','bake','The king queued for bread at the inn in disguise.')),
  flour:page('crown.market','Check Odo’s Tuesday orders','“One sack every Tuesday. I billed the kitchen twice. Before you judge me, go and see who paid for the second one.”',
   go('Check the account at the inn.','bake','The inn has the second receipt for every Tuesday.')),
  bake:page('crown.inn','Find the second receipt','Inside the hatch, a row of floured handprints runs along the wall at waist height. Someone has written, “For every Tuesday the king stood in line, we got one sack free.” The last space is blank.',
   end('Take his place in the queue.','The Tuesday line','A small hand slips into yours. Nobody asks your name. On the last receipt someone writes “tall”.',{marks:9,stew:2},null,{food:2}),
   end('Let Iris sell the secret of the pocket.','A fashionable cut','Soon every courtier has a bread pocket. Some of them remember to fill it before they go out.',{gold:4,marks:5}),
   end('Stamp the blank with nine little stars.','A ferry to the hatch','Per brings the first breakfast boat into the capital. Eight apprentices tumble ashore, each carrying a loaf exactly as long as an arm.',{marks:16,stew:2},'stars'))
 }),
 bell:story('An Election in Glass','Mystery','The last vote in Lothalen ended in a chord nobody will admit to playing.',{
  start:page('bell.local','Learn the rules from Joy','“The highest note gets the floor. Water lowers the pitch. On the night of the vote, Colm’s glass was full to the brim and mine was bone dry. His rang higher.”',
   go('Inspect the glass before anyone drinks.','test','Water lowers a note. Colm won with a full glass.')),
  test:page('bell.market','Test Colm’s glass','It sloshes. A line of bubbles rises along the outside. Colm turns his back and invites you to name the trick.',
   go('Hold it to the lantern.','light','The bubbles sit between two walls of glass. The cup itself is dry.','lantern'),
   end('Accuse him of changing the water.','A very wet recount','Colm tips the glass over your head. Nothing comes out. The gallery takes up a collection for your wounded dignity.',{marks:3})),
  light:page('bell.court','Demonstrate the trick to Fara','“A cup that looks full when it’s empty. Think what it would save us in hospitality.”',
   end('Break it for the record.','A single clear note','The highest note ever heard in the chamber belongs to a shard on the floor. Joy gets the deciding vote.',{marks:11}),
   end('Give every voter a double glass.','The silent toast','The election ends in a perfect unison. After three more rounds they agree to draw straws.',{oil:3,marks:6}))
 }),
 pine:story('A Ladder for the Wind','Survival','Valnairia will pay a finder’s fee for the first person to hear the next storm.',{
  start:page('pine.local','Listen with Will Tern','“A storm sounds like a hundred little doors opening. You feel it in your knees before you hear a thing. Stand under a roof you put up yourself and put your hand to the beams.”',
   go('I’ll test a building on the lake.','roof','Stand by a completed building of your own, in your town or at an outpost. Your crew’s work counts.')),
  roof:page('field','Test a completed building with a mallet','Your mallet strikes once. Twice. A third knock comes back from the other side of the timber, soft as a moth.',
   go('Record the echo.','report','The wood answered. Dot Kett can grade the pitch that came out of the join.','roof')),
  report:page('pine.market','Let Dot smell the pitch','“That’s the sound of a beam settling. You’ve found a roof that can stand a gale. Put its name on this list?” The heading reads “Places to sleep in a storm”.',
   end('Mark the shelter on the list.','A roof in bad weather','A parcel arrives from the first guest. Folded inside the dry blankets is a note describing the sound of rain on your roof.',{marks:13,dressing:2}),
   end('Keep the place quiet. Share the joinery.','A better joint','Dot carves the joint into a pine block. Builders borrow it long enough to trace the angles with a knife.',{wedge:3,marks:9}))
 }),
 tarn:story('A Decoy for Winter','Survival','Every decoy in the marsh faces the same way. Win swears one turns to watch her work.',{
  start:page('tarn.local','Look for the painted duck','“It takes bait. Either I’ve got very good at painting or there’s a fish in my duck. I’d like an angler’s opinion.”',
   go('I’ll check the feeding grounds.','bait','Land a fresh fish with K and inspect the decoys at the pier.')),
  bait:page('tarn.pier','Check the decoys after a catch','The duck dives when you lift the line. A little cork pops out of its back. Rolled up inside is a damp marriage proposal addressed to Win.',
   go('Dry the note on my sleeve.','yes','The duck carries a proposal from Bay Red.','landed')),
  yes:page('tarn.local','Bring Win her proposal','“It’s been circling the same patch of water for two years. Oh, Bay.” Win takes out a brush. “What should I send him back?”',
   end('A duck of his own.','A pair for life','Two decoys sail side by side. Each carries a short list of things to bring to the wedding.',{marks:9,stew:1}),
   end('Tell him in person. I’ll mind the shop.','While the paint dries','You sell six ducks, a jar of white paint and, by mistake, Bay’s hat. Win splits the proceeds.',{gold:4,marks:6}))
 }),
 drift:story('Salvage of a Shadow','Intrigue','Rue lost her shadow in a shipwreck. It has turned up at auction attached to somebody else.',{
  start:page('drift.market','Examine Lew’s strangest lot','“Goes with the figurehead. Broad hat, violin under the chin. Any time after noon you can see the likeness.” A woman in the crowd wears exactly that hat.',
   go('Ask the woman to play.','rue','The woman in the broad hat is Rue Moss.')),
  rue:page('drift.local','Hear Rue’s claim','“They took a tracing of me at the shipyard. My contract said I’d play six crossings. That figurehead’s made ninety. I’d settle for half.”',
   go('Argue for unpaid wages.','judge','Pike Summer hears salvage claims above the street.'),
   end('Offer to take the next six watches.','A second shadow','You pose in the hat until your neck aches. Rue teaches you to tuck a folded cloth under your chin.',{marks:5,dressing:1})),
  judge:page('drift.court','Plead before Pike Summer','“If I rule for her, every statue in the province will want wages. If I rule against her, I’ll never get another dance.”',
   end('Ask for payment in dances.','Ninety turns','Pike is still dancing when the lanterns go out. Rue counts each turn aloud.',{marks:8,stew:1}),
   end('Call the figurehead a member of the crew.','An able seaman','Lew deducts ninety dinners from the bill. Rue asks to see the empty plates. You win on appeal.',{marks:12}))
 }),
 ash:story('Cold Iron','Expedition','Someone at Ashen Spit is making nails that bend in the cold. Old Kitto wants his reputation back.',{
  start:page('ash.market','Test Kitto’s bent nail','“Take this up to the charcoal camp. If they’ve been cooling iron in the bog again, I’ll know it from the colour.”',
   go('I’ll look among the ashes.','forge','Clear Ash and Antler. Search the camp with your pick.')),
  forge:page('ash.road','Break the slag at Ash and Antler','Under the slag you find a mould for a tiny iron antler. Each tine has been cut off and hammered straight. A maker’s mark runs up the stem.',
   go('Take a cast of the mark.','ren','The maker’s mark belongs to Ren Ash.','pick')),
  ren:page('ash.local','Show Ren the broken antler','“They paid me for a hundred good nails. I made a hundred and one. That last one was for my little boy’s toy deer. They melted the whole herd.”',
   end('Give Ren the mould and fresh iron.','A herd returns','The new deer stand in a row on the sill. The smallest has a bent nail for a tail.',{marks:17,wedge:2},null,{ore:2}),
   end('Make Kitto a witness to the theft.','The hundred and first','Old Kitto stamps every good nail with a pair of antlers. He pays Ren for the use of the mark.',{marks:12,oil:2}))
 }),
 // These leads surface from actual play, even away from a port. Once taken,
 // they stay in the journal when the triggering condition has passed.
 hook:story('A Ring on the Line','Encounter','Your last catch left a fine brass ring in the net. There is a tiny notch for each day of the week.',{
  start:page('field','Examine the ring in your net','The notches open into a clasp. Caught inside is a slip of skin stamped with the words “Return to water”.',
   go('Keep it until the next cast.','release','Release another fish to send the clasp on its way.'),
   end('Prize out the slip and keep the brass.','A small profit','The inscription flakes away. You make a fine brass guide for your line.',{marks:3})),
  release:page('field','Release a fish with K','The fish cuts a bright figure eight. For an instant a dozen other rings gleam just beneath the surface.',
   end('Watch until the last glint fades.','The seventh shoal','By the seventh turn you can read the current by the ripples alone. A line of hungry fish follows you back to shore.',{marks:6,food:2},'released'))
 },(_,p)=>p.angling.landed>0),
 ache:story('The Traveller’s Stitch','Encounter','An old field surgeon stitched instructions into your cuff. You can read them now that the thread has gone red.',{
  start:page('field','Turn back the stained cuff','“When the blood comes through, fold twice. If there’s a friend close enough to tie the knot, buy them a drink. If there isn’t, use your teeth.”',
   end('Pull the knot tight with my teeth.','The single-handed knot','A neat double loop stays in place when you let go. The surgeon left you just enough linen to practise.',{dressing:2}),
   go('Learn the surgeon’s name.','grave','The cuff bears the hospice stamp of Sturgeon’s Gate.')),
  grave:page('saint.local','Ask Rufus about the surgeon','“That was my mother’s stitch. She made me sew my own sleeve shut till I could do it in the dark.”',
   end('Trade sleeves with Rufus.','Left handed','You give Rufus his mother’s handwriting. He gives you a lifetime of practice in six tidy rolls.',{dressing:6,marks:6}))
 },(_,p)=>p.hp<65),
 snow:story('What the Wolf Left','Encounter','On an empty stomach you smell it from a long way off. A little cache of smoked meat hangs just out of reach.',{
  start:page('field','Search for the source of the smoke','There’s a leather tag on the string. “Emergency stores. Take one. Replace it when you can.” The last two words have been gnawed nearly away.',
   end('Take only what I need.','A fair share','You hang the rest a little higher. A damp nose under your elbow registers a strong objection.',{stew:1}),
   go('Cut the string and follow the tracks.','wolf','A grey dog has been guarding the cache. It keeps looking towards Lungehold, where somebody hangs boots on a fence.')),
  wolf:page('tarn.inn','Lead the dog home to the fence behind the inn','Four boots lie in a row. The dog sniffs each one in turn before sitting on the smallest.',
   end('Fold a new tag around the string.','Property of Grey','You write the dog’s name on the tag. Someone adds a bowl to the row of boots.',{stew:2,marks:4}))
 },(_,p)=>p.food<45),
 charcoal:story('The Fifth Hearth','Encounter','In the ash of a cleared camp you find a chalk diagram of five fires. Someone has put a cross through the first four.',{
  start:page('field','Unfold the camp diagram','A list of five companies. The first four are familiar. The fifth is simply called “The ones who stayed behind”. Under the paper is a little purse of back pay.',
   go('Trace the fifth company.','meet','Ask the sutler at Narrow Port about the cooks and stretcher bearers.'),
   end('Divide the purse among our crew.','Spoils','At the bottom of the purse you find a shopping list for onions, salt and a new pair of mittens.',{gold:3})),
  meet:page('elm.market','Ask Nan about the fifth hearth','“There were no wages for the people who followed the carts. I used to knit on the road. I could make a pair of mittens in the time it took to bury a man.”',
   end('Make good on the shopping list.','A pair of mittens','Nan buys a ball of red wool. Before you leave, she asks how far apart you can spread your fingers.',{marks:9,stew:2}))
 },(_,p,w)=>p.travel&&Object.entries(w.province.encounters||{}).some(([id,c])=>{
  const camp=byRoad.get(id)
  return c.looted&&camp&&Math.hypot(camp.x-p.travel.x,camp.z-p.travel.z)<28
 })),
 soundings:story('A Lungful of Bells','Expedition','A bead of air clings to the treasure your crew brought up. Held to the ear, it ticks like a watch.',{
  start:page('field','Listen to the bubble','A tiny brass bell falls into your palm. Its clapper moves when you breathe. Around the rim a line of pinpricks spells out “Maud Lye, sounding diver, one of three”.',
   go('Listen for the second diver.','second','My crew needs two distinct underwater finds. Swim to a floating marker, hold X to dive, E to recover, Space to rise.')),
  second:page('field','Compare two underwater finds on dry land','The edge of the second find has a little socket full of silt. You can fit Maud’s bell to the opening or pack the hole with wax and have someone else try it.',
   go('Fit the bell and breathe out.','third','The second bell blows a note too high to hear. For the low note we need a third find.','twoFinds'),
   go('Stop here. Ask a pilot about Maud.','maud','Two of Maud’s marks are enough to ask Kit about the sounding crew.','twoFinds')),
  third:page('field','Sound the chord with three finds','Three pinpricked names. Three notes. Three rings in the water. The rings meet right under your feet. A voice like a boot in wet mud says, “Still waiting.”',
   go('Answer with three knocks.','reply','The tapping down below means someone is listening. The bell carries sound both ways.','threeFinds')),
  reply:page('west.pier','Lower the bell from the pier','The rope jerks alive. A broad copper helmet surfaces with a snort. “Twenty years I’ve got away with sleeping down there,” says a woman inside. “Who taught you the dinner knock?”',
   go('Tell her whose name was on the rim.','maud','Maud is very much alive. She wants word with Kit about her pension.'),
   end('Point down. Say nothing.','The dinner knock','Maud considers this for a long moment. Then she drops a purse in your hand and tells you to send the other two up for soup.',{marks:15,stew:3})),
  maud:page('west.court','Read the names to Kit','“We paid them by the minute until we found out about the air hose. Now they’ve got a claim in for twenty years’ immersion. I have the hose right here.” Kit offers you the speaking end.',
   end('Negotiate a settlement in hot meals.','Soup by the fathom','You settle on one bowl a day delivered by hose. Nell has to pick out all the bigger potatoes.',{marks:10,stew:2}),
   end('Charge the pilots for every sounding.','Three shares','The divers mark the shallows in bright copper. The pilots make up the cost in saved rudders and give you a share of the difference.',{marks:20,oil:2},'threeFinds'))
 },(_,p,w)=>Object.keys(w.salvage||{}).length>0),
 // The ferryman's story continues across the western shore. The terms of
 // the settlement follow the player all the way to the royal laundry.
 star:story('The Star Printer','Intrigue','Nine stars have appeared on a handbill in Hammer Point. Per has sent a corner of it back in a breakfast bowl.',{
  start:page('cairn.local','Ask Lark who ordered the stars','“A fellow with a gap in his teeth. Ordered a hundred copies of a schoolbook. Paid for a hundred and one. The spare one has every letter turned round.”',
   go('Hold the book up to the light.','copy','The reversed page is a stencil for the ropemakers’ brand.','lantern')),
  copy:page('cairn.inn','Read the stencil at the inn','The brand fits over the nine stars. A note in a careful child’s hand reads “Teacher, can you teach us to be somebody else?”',
   go('Take the page to the ferry cook.','quiet','Nell will need flour and a clean piece of cloth for each new name.','quiet'),
   go('Go before the Oar Court.','court','The children need the protection of the Oar Court.')),
  quiet:page('west.local','Make a paste to lift the ink','“Still good at keeping secrets, are you?” Nell takes a brush. The brands float off the page, leaving nine blank places.',
   end('Give the children the pen.','A hundred names','They try a new name every day. On Tuesdays they are all called Per.',{marks:16,stew:3})),
  court:page('west.court','Put the book before Kit','“I can give them the ferry’s name or I can give them mine. If I take them in, someone will have to teach me to cook.”',
   end('Register them as Free Keels.','A floating school','Eight children sign the charter in eight different hands. The ninth signature belongs to a man learning to write at forty.',{marks:12,oil:2}),
   end('Teach Kit the breakfast run.','A family of pilots','Every morning eight small Gannets march aboard and remind the first pilot to take the pot off the fire.',{marks:14,dressing:3},'public'))
 },b=>!!b.done.bowls),
 beacon:story('Three Lights Inland','Expedition','The moths of Stone Keel have begun to gather on your sleeves. Each carries a fleck of the blue glass made at Lothalen.',{
  start:page('bell.local','Tell Joy about the moths','“Blue glass is for the dead. If you put a light behind it on Drowned Reach, a person on the far shore can see it right through fog. I owe somebody an apology. Would you carry it up?”',
   go('Take the blue shard.','high','Carry Joy’s apology to Drowned Reach. Bring a lantern.')),
  high:page('white.court','Light the blue shard beside Orrin','A second blue light answers from the lower terrace. A third flickers in the window of the inn. Orrin smiles. “We have been waiting for her to play the last note.”',
   go('Follow the third light.','last','Someone waiting at the Drowned Reach inn knows Joy’s last note.','lantern')),
  last:page('white.inn','Find the player behind the screen','An old glassblower sits with a bowl between her knees. “My girl made the first cup that ever sang. I dropped it. We haven’t exchanged a word since.”',
   end('Let her see the moths.','A wing against the glass','One moth lands on the rim. The faintest hum fills the room. Her face crumples. “That was it. That was exactly it.”',{marks:18,oil:3}),
   end('Bring the bowl back to Joy.','A letter in blue','You wrap the bowl in your coat. When the boat leaves, three clear notes follow you across the water.',{marks:14,stew:3}))
 },b=>!!b.done.lamp&&!!b.done.bell)
}
