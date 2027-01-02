import {letters} from './letters.js'
import {coast} from './coastJobs.js'
import {narrows} from './narrows.js'
import {counterJobs} from './counterJobs.js'
// Town work uses the same steps and saved branches as the hamlets.
const bowlsTable={do:'choose',who:'west.local',text:'“Eight children! And here’s me sending the same porridge every day for a year.” Nell reaches for a ladle. “I could hire them on for the breakfast run. Or I could keep my mouth shut.”',options:[
 {say:'Leave the back door on the latch.',end:'A quiet table',after:'Nell sets a row of little bowls behind the flour bin. A whistle comes from the wall. She answers very badly and has to start again.',reward:{stew:2,gold:3}},
 {say:'Make the breakfast run a paying job.',cost:{food:2},end:'A breakfast crew',after:'Nell sews nine stars on nine aprons. The rope house sends a man to count them. She charges him for a seat.',reward:{gold:9}}
]}
const tollCamp={do:'choose',site:'west.road',label:'Inspect the fire at The Last Toll',text:'The bell’s iron tongue lies in the fire, black with soot. Coiled about it is a finer wire leading back to the inn. Someone has been sounding the alarm from both ends.',options:[
 {say:'Follow the thin wire back.',log:'I found the bell tongue at the fire. Someone in the inn had a line to the thieves.',then:[{do:'choose',site:'west.inn',label:'Ask Fen who rang first',text:'“Me,” Fen croaks. “Two for a man alone. Three if he had friends. They promised they’d leave the dinner boats alone.”',options:[
   {say:'Leave the signal in his hands.',end:'Lookout',after:'Two, then three. Even the merchants know the code now. Fen gets his first boots from a man he once sold for a penny.',reward:{dressing:2,gold:8}},
   {say:'Cut the wire. Give him work at the oars.',end:'An honest ache',after:'He complains loudly of blisters all the way to the far bank. His sister can hear him from the inn.',reward:{gold:11}}
  ]}]}
]}
const elmBench={do:'choose',who:'elm.court',text:'“Every man in that patrol is under sentence for desertion. Every winter I send one of them a new coat.” He opens the cupboard. “What colour for this year?”',options:[
 {say:'Turn the blue inside out.',end:'A road in plain sight',after:'Soldiers start taking the house path in daylight. Giles hires two of them to sew.',reward:{dressing:1,gold:11}},
 {say:'Make him a coat to match.',end:'The judge walks home',after:'Alder walks the return path himself. In spring he orders the first mile paved.',reward:{oil:3,gold:6}}
]}
const rookVey={do:'choose',who:'rook.court',text:'“A falcon eats a pigeon a day. A widow eats rather more. I could make those women my creditors, or give them the bird.”',options:[
 {say:'Make the fort owe them.',end:'First in line',after:'The widows arrive on payday with their own accountant. Ames has never looked so relieved.',reward:{gold:13}},
 {say:'Give them the falcon.',end:'Ladies of the hunt',after:'The first rabbit goes to the woman who taught Hollis to whistle. The second goes to you.',reward:{food:5,gold:8}}
]}
const soundingsMaud={do:'choose',who:'west.court',text:'“We paid them by the breath. Then Maud found a charm that lets a breath last all winter. She says we owe her twenty years. I make it twenty breaths.” Kit shows you the tally.',options:[
 {say:'Negotiate a settlement in hot meals.',end:'Soup by the fathom',after:'You settle on one bowl a day lowered on a line. Nell puts a stone in the bowl to get it past the pike.',reward:{stew:2,gold:10}},
 {say:'Charge the pilots for every sounding.',need:'threeFinds',end:'Three shares',after:'The divers mark the shallows in bright copper. The pilots make up the cost in saved rudders and give you a share of the difference.',reward:{oil:2,gold:20}}
]}

export const townJobs=[
 {id:'town-bowls',title:'The Empty Ferry',kind:'mystery',giver:'west.market',
  rumour:'Every morning a hot breakfast crosses the lake on an empty ferry. Yesterday someone sent back a tooth.',
  offer:'“Eight hands to a boat. I load eight bowls, Nell gets nine back for washing. Now look what came up in the ninth. See that little gold star in the enamel? I used to do tricks like that when I had a steady hand.”',ask:'Let me carry the bowl back.',
  steps:[{do:'choose',who:'west.local',text:'“Little star, big mouth. My brother Per used to whistle through that gap. He took a ferry out the night the warrants came. I get a mark in the bowl once a week. They tell me I’m feeding a dead man.”',options:[
   {say:'Who washes up at the inn?',log:'Nell thinks Per still works the crossing. I’m to look for his mark in the wash water.',then:[{do:'choose',site:'west.inn',label:'Read the bowl by lantern light',text:'The glaze thins to amber over the flame. Scratched underneath, nine stick figures climb out of a boat. The smallest holds a star. A voice behind the partition whispers, “Ask Nell if I can bring them all.”',options:[
     {say:'Fold nine places into a napkin.',log:'Someone behind the wall asked for nine places. The missing ferry was a school boat.',need:'lantern',then:[bowlsTable]}
    ]}]},
   {say:'Let me see the ferry rolls.',log:'Nell gave me her brother’s berth number. I can check it with Kit.',then:[{do:'choose',who:'west.court',text:'“Per’s on my list of the drowned. So are eight little apprentices who ran from the rope house. We stand to lose our charter if they’re found aboard. You can put them back on my books, if you’ll put your own name down first.”',options:[
     {say:'Sign as their surety.',end:'Nine living names',after:'Kit crosses out the date of the sinking. In the margin eight children practise your signature. Per draws a star in place of his.',reward:{dressing:1,gold:7}},
     {say:'No names. Tell me where they eat.',log:'Kit keeps Per and eight runaway apprentices dead on paper. Nell ought to know.',then:[bowlsTable]}
    ]}]}
  ]}]},
 {id:'town-coals',title:'A Fire in the Rain',kind:'collection',giver:'west.local',
  rumour:'Some children in Still Water have a bet on who can light a fire in the rain.',
  offer:'My grandsons left you a dare. One curl of birch bark, one flint. “Bet you can’t get a fire going as quick as Grandad. No taking wood from his pile. Cinders count.”',ask:'Take the dare.',
  steps:[{do:'choose',site:'west.inn',label:'Look for live coals at the back of the inn',text:'A little hand has raked the ash into a nest. Beside it lies a stack of very small boots, all dripping. Someone downwind is doing their best to hold in a sneeze.',options:[
   {say:'Build a high fire for the wet boots.',need:'logging',end:'A tent of socks',after:'You stack fresh splits in a square. Three children emerge to claim four pairs of boots. The fourth pair belongs to a patient old dog.',reward:{stew:2,dressing:1}},
   {say:'Strike a spark into the birch curl.',need:'pick',end:'One flint to spare',after:'A chip of ironstone flares on your pick. You tuck the dry flint back in its birch box. On the lid, the word “Grandad” has been scratched out to make room for your name.',reward:{wedge:2,gold:2}}
  ]}]},
 {id:'town-toll',title:'A Bell Without a Tongue',kind:'delivery',giver:'west.court',
  rumour:'The toll thieves left a boy tied up in a sack. According to the boy they also stole his voice.',
  offer:'Fen came to me with his wrists rubbed raw. He held out a slate. “I can have my voice back if I steal the bell again.” Then he wiped out “again” with his cuff. Will you go with him?',ask:'Let me hear more.',
  steps:[{do:'choose',who:'west.court',text:'What will you do?',options:[
   {say:'Take me as far as the tracks.',log:'Fen saw the bell hauled uphill. Clear The Last Toll and search the camp.',then:[tollCamp]},
   {say:'Can you write what you heard?',log:'Fen remembers the sound of two different bells.',then:[{do:'choose',site:'west.pier',label:'Listen at the end of the pier',text:'Two knocks against the pilings. A pause. Three more. Fen rocks back on his heels, shaping the word “help” without a sound. There’s a string running down his sleeve.',options:[
     {say:'Tug the string twice, then three times.',end:'A private language',after:'From below the boards a little girl bangs twice for yes. The pair taught themselves to call for help while the ferrymen were away. They teach you the reply.',reward:{oil:1,gold:3}},
     {say:'Follow the string uphill.',log:'Fen’s alarm wire runs up the slope to The Last Toll. Clear the camp.',then:[tollCamp]}
    ]}]}
  ]}]},
 {id:'town-map',title:'Where the Blue Thread Ends',kind:'delivery',giver:'lamp.market',
  rumour:'A blue thread caught on the Loon Bell runs straight into the lake. In places it has been spliced with human hair.',
  offer:'See the thread on that bell? The knots are a boat’s length apart. A needle of bone is stuck in the post, still threaded. The last knot points towards Crown Shore.',ask:'Wind it round the needle.',
  steps:[{do:'choose',site:'salt.pier',label:'Trace the line at the pilots’ bench',text:'Wound about the arm of the bench is a braid of grey hair. There’s a message in knots. You can feel where the old pilot stopped to warm her fingers. “Keep on to the east. Look into the light.”',options:[
   {say:'Follow her last bearing.',log:'I should bring a lantern to the pier at Pine-Reach.',then:[{do:'choose',site:'rook.pier',label:'Hold a lantern up at the pier light',text:'A pattern of needle holes throws a map onto your sleeve. A woman in a little boat has sewn a path between every house on the shore. One window in the north is still dark.',options:[
     {say:'Copy the map onto my cuff.',log:'Only one window is dark on the pilot’s map. It looks down on the pier at High-Anchor.',need:'lantern',then:[{do:'choose',site:'crown.pier',label:'Light the last window at the end of the pier',text:'Folded under the seat, in oilcloth, you find the pilot’s unfinished embroidery. She has stitched herself in the boat, standing up. There’s room on the seat for one more.',options:[
       {say:'Sew in the needle as a silver oar.',end:'The last crossing',after:'A breeze catches the cloth. For the length of a breath her boat sets off, the bright oar dipping into the blue.',reward:{oil:2,gold:16}},
       {say:'Unpick the boat and sew a house around her.',end:'Home by water',after:'You put her chair where she can see the lake. In the seams of the old sail you find a winter’s worth of provisions.',reward:{food:7,stew:3,dressing:2}}
      ]}]}
    ]}]},
   {say:'Leave the line here for the next boat.',end:'A handrail in fog',after:'Your needle fits a hole in the back of the bench. Under tension the hair sings low enough to feel through a hull.',reward:{oil:2,gold:4}}
  ]}]},
 {id:'town-oak',title:'The Verdict of a Tree',kind:'collection',giver:'oak.local',
  rumour:'At Sylhaven two families have inherited opposite halves of a living tree.',
  offer:'“My aunt gets the sunny half. I get the shady half. It’s a grandfather oak, and last week the whole blessed thing turned round. You work timber. Is that possible?”',ask:'Let me hear more.',
  steps:[{do:'choose',who:'oak.local',text:'What will you do?',options:[
   {say:'I’ll split a fresh log to show you.',log:'Split a fallen trunk with an axe. Take a reading to Moss on the hill.',then:[{do:'choose',who:'oak.court',text:'“See the tight little rings? That’s the side the wind leans on. Both halves have them. Look close where the grain curls round the old wound. Two saplings grew together.”',options:[
     {say:'Rule for two trees, one to each.',need:'logging',end:'A divided shade',after:'Two fences go up, each with a gate in the middle for the other family’s swing.',reward:{wedge:2,gold:8}},
     {say:'Give the whole tree to the children.',need:'logging',end:'A third claim',after:'Moss fits a ladder instead of a boundary post. The children hand down the first acorns in equal lots.',reward:{wood:8,stew:2}}
    ]}]},
   {say:'Show me the deed.',log:'Sorrel’s aunt left the deed with Tansy at the pier.',then:[{do:'choose',who:'oak.market',text:'“Says here they inherit the shade. The tree belongs to the mill. I can sell it for you if you like.”',options:[
     {say:'Sell the shade to the mill as well.',end:'A fair day’s shadow',after:'Tansy buys a strip of darkness exactly as long as her lunch break. She pays you the broker’s fee.',reward:{gold:5}},
     {say:'Buy the trunk for the family.',cost:{gold:3},end:'A living deed',after:'Sorrel wraps the deed around a branch. By the time the ink fades there is new bark over the seal.',reward:{wedge:1,gold:10}}
    ]}]}
  ]}]},
 {id:'town-veil',title:'The Heron’s Fee',kind:'collection',giver:'veil.local',
  rumour:'Tessik pays for fish put back alive. The reward doubles if the fish has already been caught.',
  offer:'“I stitched up a pike once. Spent a month cutting thread out of myself with those teeth marks. Now a bird comes to my door for breakfast. Let a fish go for me, will you? I want to see which way she flies.”',ask:'I’ll cast and set one free.',
  steps:[{do:'choose',site:'veil.pier',label:'Watch for the heron after a release',text:'The heron lifts from the reeds with a wriggling tail in her bill. You lose sight of her behind the roofs. Three white heads bob up over the inn chimney.',options:[
   {say:'Follow her to the nest.',log:'Three chicks live over the quayside inn.',need:'released',then:[{do:'choose',site:'veil.inn',label:'Check the chimney from inside',text:'“When the fire’s lit they settle,” says the cook. “When it goes out they scream. They’ve got us baking all night.”',options:[
     {say:'Line the nest with clean tow.',end:'A feather bed',after:'A single plume drifts down the flue in the morning. The cook slips it into the band of your hat.',reward:{dressing:2,gold:7}},
     {say:'Keep the ovens full.',cost:{wood:2},end:'Midnight bakery',after:'With the first batch of bread the chicks go quiet. Tessik takes to delivering both babies and breakfast.',reward:{stew:4,gold:5}}
    ]}]}
  ]}]},
 {id:'town-thorn',title:'Drumskin',kind:'mystery',giver:'thorn.local',
  rumour:'Jon Brack has orders to announce an execution by drum. He asks if you can count to seven.',
  offer:'“Seven strokes for a hanging. Six to open the gate. Eight for a fire. My sister is the one in the cart. They caught her snaring a goose on the baron’s grass.”',ask:'Give me the sticks.',
  steps:[{do:'choose',who:'thorn.court',text:'A white goose stakes out the middle of the execution yard. The baron watches from his chair. Six beats in, the guard takes his hand off the cart.',options:[
   {say:'Stop at six.',end:'An open gate',after:'The cart rolls downhill. Jon’s sister climbs out at the bottom and briskly walks the horse through the gate too.',reward:{stew:1,gold:6}},
   {say:'Strike a seventh.',log:'At seven, Lord Thorn stood. The clerk read the charge.',then:[{do:'choose',who:'thorn.court',text:'“Theft of a white goose, sole bird of its kind within these walls.” A honk breaks the silence. The clerk looks down at his fine new quill.',options:[
     {say:'Call the victim to the stand.',end:'His lordship’s witness',after:'The clerk reads the evidence into the record as one long hiss. Jon’s sister is fined a feather and sent home.',reward:{gold:9}},
     {say:'Buy the bird its freedom too.',cost:{gold:1},end:'Loose feathers',after:'You leave town in a small procession. The goose leads it.',reward:{oil:2,gold:8}}
    ]}]},
   {say:'Strike twice more.',end:'The bucket line',after:'Water comes from all sides. Nobody notices a dripping woman join the line. Jon passes her a pail and a change of clothes.',reward:{dressing:2,gold:4}}
  ]}]},
 {id:'town-mill',title:'Three in the Wood',kind:'hunt',giver:'elm.market',
  rumour:'The timber boom east of Narrow Port has started to squeak.',
  offer:'“Venn counted three voices in the timber. They answer if you scratch. He left a cutting plan on the pier.”',
  ask:'How do I open it?',
  steps:[{do:'find',site:'elm.pier',r:7,label:'Read the cutting plan',
   text:'Two outside braces first. Save the middle one. Below the drawing are three small wet prints.\n\nAt first light in June, go east to the notch. Speak to Venn.',
   log:'Find Venn at the broken boom east of town at first light in June.'},
   {do:'slay',beast:'millwright',x:-7820,z:1753,r:34,label:'Let the kits out of the lodge',
    text:'Three small heads above the water. All three dry.',log:'The kits have a way out.'}],
  reward:{gold:21},after:'Venn took the rest of the day off. The beaver didn’t.'},
 {id:'town-haul',title:'Four Pairs of Mitts',kind:'hunt',giver:'cairn.market',
  rumour:'Hammer Point still sets four places for the winter netters.',
  offer:'“Sivven orders four pairs of mitts every winter. Three come back dry. Read the bill on the pier.”',
  ask:'Who takes the fourth pair?',
  steps:[{do:'find',site:'cairn.pier',r:7,label:'Read the mitten bill',
   text:'Four pairs. Left thumbs patched in red. Three returned. The fourth worn through at the palms.\n\nSouth at the narrows, an hour before dawn in deep winter, listen for cork under ice. Give line when the floats stand up. Haul when they lie flat.',
   log:'Find Sivven before dawn in deep winter. Listen for the corks.'},
   {do:'slay',beast:'lasthaul',x:-30331,z:13942,r:26,label:'Help Sivven bring the net home',
    text:'Three rows of wet tracks go up the bank. The fourth starts beside you.',log:'All four came ashore.'}],
  reward:{gold:18},after:'Next winter the order comes in four different hands.'},
 {id:'town-knock',title:'The Fourth Knock',kind:'hunt',giver:'saint.court',
  rumour:'The night watch has a deserter. He sleeps in the guardroom.',
  offer:'“He won’t take the north road again. Read his statement before you laugh.”',
  ask:'What scared him?',
  steps:[{do:'find',site:'saint.pier',r:7,label:'Read the watchman’s statement',
   text:'Two slow. Two quick. Only the watch knows that knock. I heard it under my feet. I knocked back with the butt of my spear.\n\nThe leaves came at me in a ring. I jumped. That great red bird stood quiet till I struck him. Then the earth answered where I stood.',
   log:'Jump the leaves or shelter behind a hollow trunk. Strike the red breast.'},
   {do:'slay',beast:'reddrummer',x:-2649,z:-12855,r:31,label:'Silence the Red Drummer',
    text:'You tap a hollow trunk. For the first time you hear the wood itself.',log:'The north road is quiet.'}],
  reward:{gold:32},after:'The watchman takes the north road. He whistles the new password.'},
 {id:'town-carry',title:'A Length of Red Wool',kind:'hunt',giver:'elm.market',
  rumour:'A boatbuilder keeps the two ends of a canoe ten miles apart.',
  offer:'“His girl walked home with the stern. He’s still charging her rent for the bow.”',
  ask:'Let me see the bill.',
  steps:[{do:'find',site:'elm.pier',r:7,label:'Read the boatbuilder’s bill',
   text:'One half canoe, on loan. My girl says a snapper walked off with the other half. I laughed. Then at dawn on the French River I saw my own stitching go by above the pines.\n\nDuck the beak. Up the tail, cut the rope. My hook has red wool on it.',
   log:'At dawn on the French River, follow the broken bows. Climb the tail and cut the rope.'},
   {do:'slay',beast:'longcarry',x:-12722,z:10718,r:84,label:'Free the bow from the Long Carry at dawn',
    text:'Under the thwart, in a child’s hand, are the words I told you so.',log:'The bow is ashore again.'}],
  reward:{gold:27},after:'The bill comes back stitched down the middle. Paid in full.'},
 {id:'town-elm',title:'Sentence in Blue',kind:'mystery',giver:'elm.local',
  rumour:'The tailor at Narrow Port makes a particular coat for men who have escaped him.',
  offer:'“I put a map inside every lining. The last fellow came back to tell me I’d put a tree on the wrong side of the road. Would you see what’s out there now?”',ask:'Let me hear more.',
  steps:[{do:'choose',who:'elm.local',text:'What will you do?',options:[
   {say:'I’ll check the tree line.',log:'Inspect the deserted patrol’s camp at The Gallows Wood. Clear it first.',then:[{do:'choose',site:'elm.road',label:'Search the old patrol’s fire',text:'Blue strips hang from the branches. A half-finished coat lies in the ashes. Someone has added a path coming back the other way, marked with a little house.',options:[
     {say:'Take the coat to the assize.',log:'The patrol was using the coats to find its way home.',then:[elmBench]}
    ]}]},
   {say:'I know what it’s like to stand before the watch.',log:'Giles will trust my word about the courts. I can show the judge his work.',need:'record',then:[elmBench]}
  ]}]},
 {id:'town-quarry',title:'The Cost of a Chain',kind:'hunt',giver:'lamp.local',requires:['town-lamp'],
  rumour:'Sola found an old page under the lamp glass.',
  offer:'“Here’s Grandad’s hand. Tiny writing. Dwarves paid for paper by the inch.”',
  ask:'Read the page.',
  steps:[{do:'find',x:-20470.5,z:-8088.8,r:6,label:'Read the quarry account',
   text:'Six hundred paces south, under the west face. One chain for the Quarry-Warden. Seven links. He put out his hand for it. I think he thought we meant to help him up.\n\nBring fire for the moss and heavy iron for the plates. Leave the other wrist alone.',
   log:'Grandad chained the Quarry-Warden south of Stone Keel. Fire dries the moss. Heavy iron cracks the plates.'},
   {do:'slay',beast:'quarrywarden',x:-20525,z:-7411,r:36,label:'Break the Quarry-Warden’s chain',
    text:'The last link comes away in your hand. On the inside, worn almost smooth, is the price.',log:'The Quarry-Warden is free.'}],
  reward:{gold:24},after:'Sola rules a line under the account.'},
 {id:'town-lamp',title:'Moths at Noon',kind:'mystery',giver:'lamp.local',
  rumour:'Sola has been buying up broken chimneys. She pays best for the ones that hold a shadow.',
  offer:'“Put your lantern behind this. Careful, that edge is hungry.” On the wall a tiny ship rolls onto its side and rights itself. “Every chimney saves the last thing it saw. This one keeps changing.”',ask:'Line up the cracks.',
  steps:[{do:'choose',site:'lamp.pier',label:'Look through the green glass',text:'The wreck is upside down. When you turn the glass, a dozen moths become little sails. They’re trapped between the walls of a double chimney.',options:[
   {say:'Pry the seam open with a pick.',need:'pick',end:'A fleet of moths',after:'For a moment the whole fleet hangs over the harbour in battle order. Then a child walks by with a candle.',reward:{oil:3,gold:4}},
   {say:'Carry the fleet to the light keeper.',log:'Els will know how to draw the moths out alive.',then:[{do:'choose',who:'lamp.court',text:'“Leave them in the dark and they’ll follow the first light they see. Where shall I put it?”',options:[
     {say:'In the window of the sickroom.',end:'Night watch',after:'Patients count the little shadows drifting across the ceiling. One of them sleeps for the first time in a week.',reward:{dressing:2,gold:8}},
     {say:'Shine it over the lake.',end:'A new constellation',after:'The pilots name the swarm after you. It lasts a night.',reward:{gold:10}}
    ]}]}
  ]}]},
 {id:'town-saint',title:'The Borrowed Grave',kind:'mystery',giver:'saint.local',
  rumour:'Rufus has dug the same grave on four mornings. By noon each day someone has filled it in.',
  offer:'“There’s something warm in there. I’ve dug enough holes to know when a body’s had time to cool. Bring a spade and meet me where the guests sleep.”',ask:'Keep the earth loose for me.',
  steps:[{do:'choose',site:'saint.inn',label:'Lift the loose hearthstone',text:'A draught of hot air flutters your sleeves. In the clay under the inn a woman is drawing loaves from an oven. “If you’ve come for the burial fee you can have it in bread.”',options:[
   {say:'Hand her the spade to turn the loaves.',log:'The grave is a chimney for an underground bakehouse.',need:'shovel',then:[{do:'choose',who:'saint.court',text:'“A grave costs a penny a year to keep. A bakery costs thirty in tax.” The abbess rustles through a stack of invoices. “Have you thought about what you’d like on your stone?”',options:[
     {say:'Let the grave bear my name.',end:'Here lies a hungry soul',after:'Mother Linnet sends a loaf down to the boats each week in memory of your appetite.',reward:{stew:3,gold:6}},
     {say:'Register it as the hospice kitchen.',end:'Bread for the living',after:'A queue forms over the hearthstone. Rufus comes in from the yard and joins it, spade in hand.',reward:{dressing:1,gold:11}}
    ]}]}
  ]}]},
 {id:'town-salt',title:'Thirteen Eggs',kind:'collection',giver:'salt.market',
  rumour:'Adel’s shipwreck provisions include a sealed egg for the thirteenth day. She wants a volunteer.',
  offer:'“Thirteen days on a wreck and the only egg left rattled. Adel swears she can do better. Want to try one?”',ask:'I’ll eat with Adel.',
  steps:[{do:'choose',who:'salt.local',text:'“If it rattles, it’s full of salt. If it sings, we’ve got trouble.” A faint piping comes from your pocket.',options:[
   {say:'Give it the warmth of a hungry belly.',need:'hungry',end:'The fourteenth day',after:'A damp yellow chick tumbles into your lap. Adel fetches you a very large bowl of soup by way of apology.',reward:{stew:3,gold:9}},
   {say:'Set out some fresh fish as bait.',need:'landed',end:'A saltwater chicken',after:'A beak pokes out and grabs the first scrap. Sim writes a new label for his cask. “May contain poultry.”',reward:{food:4,gold:8}},
   {say:'Trade my own lunch for a basket of straw.',cost:{food:1},end:'First hatch',after:'Adel finds a broody hen and slips the egg under her. Your next cask comes with a small clawed footprint on the lid.',reward:{dressing:1,gold:5}}
  ]}]},
 {id:'silk-mitten',title:'A Left Mitten',kind:'mystery',giver:'kiln.market',
  rumour:'A mitten came back to Ash Isle wrapped in silk.',
  offer:'“Look what came out of the net. My stitch. Turn it inside out.”',ask:'Read the page in the lining.',
  steps:[{do:'find',x:610,z:1852,r:10,label:'Read the note by the water',
   text:'South of Ash Isle, a dip in the pines. My lamp is still alight up there. Mind the cords. Go on bent knees and strike the heart-knot once for me. Fire brings her down in a temper.\n\nI have the other mitten. Keep looking.',
   log:'The Weaver hangs her catch in a hollow on the island south of Ash Isle.'},
   {do:'slay',beast:'pineweaver',x:1466,z:5616,r:34,label:'Cut down the Pine-Hollow Weaver',
    text:'Two thumb marks in the wax of the lamp. One is still warm.',log:'The silk is down. Someone got out.'}],
  reward:{gold:24},after:'A second mitten lies on the step, wet to the wrist.'},
 {id:'town-kiln',title:'The Hollow Brick',kind:'collection',giver:'kiln.local',
  rumour:'Ulgan can hear a heartbeat in one brick out of every hundred. Today an entire wall is beating.',
  offer:'“Tap the bricks in pairs. Any hollow one, lift it out. If the captain comes, tell her you’re here about the cracks.”',ask:'I’ll need a sample of fresh stone.',
  steps:[{do:'choose',who:'kiln.market',text:'A sharp tap and a hollow brick opens along the seam. Inside it a little clay bird swings on a nail. A draught through the wall makes it peck.',options:[
   {say:'Fit the bird with a stone clapper.',log:'The birds are wind gauges. A whole wall beating means the kiln is drawing too hard.',need:'mining',then:[{do:'choose',who:'kiln.court',text:'“Shut it down and the last hundred tiles will crack. Keep it hot and we’ll need a screen between here and the houses.”',options:[
     {say:'Pull the dampers closed.',end:'An expensive quiet',after:'Mag lays the broken tiles into a red path. With the kiln cold you can hear the real birds outside.',reward:{wedge:2,gold:7}},
     {say:'Build a screen across the yard.',need:'hammer',cost:{stone:4},end:'A hundred roofs',after:'The tiles come out a rich dark violet. Ulgan saves one for you, with a tiny beak print in the corner.',reward:{wedge:2,gold:14}}
    ]}]}
  ]}]},
 {id:'town-rook',title:'The Ransom Bird',kind:'mystery',giver:'rook.local',
  rumour:'The fort’s fastest falcon has come back with a ransom tied to its leg. The prisoner named on the note is the falcon.',
  offer:'“Ames insured her against capture. Now every time she comes home he has to buy her freedom. Look there. That little strip of red leather comes from a cavalry boot.”',ask:'Let me hear more.',
  steps:[{do:'choose',who:'rook.local',text:'What will you do?',options:[
   {say:'Follow the boot prints uphill.',log:'Clear A Rook in Winter. Look for the falcon’s red leather at the fire.',then:[{do:'choose',site:'rook.road',label:'Match the leather at the camp',text:'The boot has a hole through the heel large enough for a thumb. Inside, a dozen receipts made out to the widows of the garrison.',options:[
     {say:'Bring the receipts to Vey.',log:'The ransom is a pension for the widows of Pine-Reach.',then:[rookVey]}
    ]}]},
   {say:'Ask who collects the money.',log:'Ames keeps the list of ransom payments by the water.',then:[{do:'choose',who:'rook.market',text:'“I collect it. I also pay it. In between there’s an hour where I’m the richest man on the lake.” He asks if you’d care to watch his books while he goes for a walk.',options:[
     {say:'Sign a release for the bird.',end:'Paid in full',after:'The bird takes the signed release to the far shore. She comes back with a bill for carriage.',reward:{oil:1,gold:6}},
     {say:'Find the account under the blotter.',log:'Ames borrows the ransom for the widows’ fund and pays it back on payday.',need:'hands',then:[rookVey]}
    ]}]}
  ]}]},
 {id:'town-white',title:'The Weight of a Promise',kind:'delivery',giver:'white.market',
  rumour:'Glaum carves footsteps into new stairs. Her commission calls for the tread of a person with nothing to lose.',
  offer:'“Up to the very top. No tools in your hands. No shortcuts. If you’re careful you’ll leave a little of yourself in every step.”',ask:'Press the soles of my boots into wax.',
  steps:[{do:'choose',who:'white.court',text:'“You drag your left heel. My brother walked like that. I’d know the sound of him coming up the stair even now.” Uruul turns the wax over. “Will you give him a way down?”',options:[
   {say:'Carry the wax back to Glaum.',log:'Uruul wants Glaum to carve a descending set of treads.',need:'climb',then:[{do:'choose',who:'white.local',text:'“Look at this.” Glaum lays two prints side by side. “The feet of a man going up and the feet of a man going down. Side by side it looks like they’re dancing.”',options:[
     {say:'Set them heel to heel.',end:'The pilgrims’ reel',after:'By evening the whole flight is a dance floor. An old man takes Uruul’s arm for the difficult turn.',reward:{stew:1,gold:10}},
     {say:'Let the tracks lead down to the lake.',end:'A shorter pilgrimage',after:'Pilgrims start giving thanks at the bottom too. Hroom sells more wax than ever.',reward:{oil:2,gold:7}}
    ]}]}
  ]}]},
 {id:'town-bell',title:'A Contest in Glass',kind:'mystery',giver:'bell.local',
  rumour:'The last song contest in Lothalen ended in a chord nobody will admit to playing.',
  offer:'“The highest note gets the floor. Water lowers the pitch. On the night of the contest, Lorn’s glass was full to the brim and mine was bone dry. His rang higher.”',ask:'Inspect the glass before anyone drinks.',
  steps:[{do:'choose',who:'bell.market',text:'It sloshes. A line of bubbles rises along the outside. Lorn turns his back and invites you to name the trick.',options:[
   {say:'Hold it to the lantern.',log:'The bubbles sit between two walls of glass. The cup itself is dry.',need:'lantern',then:[{do:'choose',who:'bell.court',text:'“A cup that looks full when it’s empty. Think what it would save us in hospitality.”',options:[
     {say:'Break it for the record.',end:'A single clear note',after:'The highest note ever heard in the chamber belongs to a shard on the floor. Joy gets the last solo.',reward:{gold:11}},
     {say:'Give every singer a double glass.',end:'The silent toast',after:'The contest ends in a perfect unison. After three more rounds they agree to draw straws.',reward:{oil:3,gold:6}}
    ]}]},
   {say:'Accuse him of changing the water.',end:'A very wet encore',after:'Lorn tips the glass over your head. Nothing comes out. The gallery takes up a collection for your wounded dignity.',reward:{gold:3}}
  ]}]},
 {id:'town-cinder',title:'The Last Saddle',kind:'hunt',giver:'thorn.local',requires:['town-thorn'],
  rumour:'The siege ended. The bear stayed.',
  offer:'We kept the last page of the muster roll. You can see why.',
  ask:'Read the roll.',
  steps:[{do:'find',site:'thorn.inn',label:'Read the roll at the inn',
   text:'Nine spears. Two cooks. No riders. One bear.\n\nHe still walks the burnt ridge. Plant a spear in his path. Rain, snow and the wet mist cool the iron. Knock it off while it steams. Go round him when it shines.',
   log:'Look for the black stakes in the fireweed.'},
   {do:'slay',beast:'cinderback',x:22745,z:13990,r:58,label:'Follow the Cinder-Back',
    text:'For the first time in years the chains are quiet.',log:'The last saddle lies in the ash.'}],
  reward:{gold:24},after:'They have struck a line through the bear.'},
 {id:'third-stone',title:'The Fourth Bow',kind:'mystery',giver:'pine.local',
  rumour:'A page of birch bark has grown back on the fallen pine.',
  offer:'“I cut it off twice. Perhaps it wants a reader.”',ask:'Take the page to the shore.',
  steps:[{do:'find',x:28667,z:12753,r:10,label:'Wet the bark at the landing',
   text:'On the east shore, north of Valnairia, a bell walks in the night fog. Put away your blade. Follow the frost past three stones. Crouch before the stag and lower your eyes.\n\nI thought I was the third to bow. He was counting himself.',
   log:'Follow frost inland from the east shore in night fog. Pass the stones unarmed or face the antlers.'},
   {do:'slay',beast:'hollowking',x:31115,z:5323,r:6,label:'Bow to the Hollow-King or face him',
    text:'The bark peels away from the page. You can see the shore through it.',log:'The veil lifted on the eastern shore.'}],
  reward:{gold:24},after:'Next spring the tree grows a blank page.'},
 {id:'town-sedge',title:'The Wandering Alder',kind:'hunt',giver:'pine.local',requires:['town-pine'],
  rumour:'A heron has taken its island for a walk.',
  offer:'A page from the soundings book. The ink is still wet.',
  ask:'Read the soundings.',
  steps:[{do:'find',site:'pine.inn',label:'Read the page at the inn',
   text:'West of town. An alder in a fathom of mud. On Monday it stood east of my net. Today it stands west.\n\nLet her hear one boat. Drift past her blind eye in the other. Hammer the old irons when she comes up. When she bellows, take the throat.',
   log:'Old Sedge-Maw follows the oars. Drift on her blind side.'},
   {do:'slay',beast:'sedgemaw',x:26600,z:13140,r:86,label:'Find the wandering alder',
    text:'The heron takes the long way home.',log:'The island has come to rest.'}],
  reward:{gold:23},after:'The soundings book lies open. Someone has added a depth.'},
 {id:'town-pine',title:'A Ladder for the Wind',kind:'collection',giver:'pine.local',
  rumour:'Valnairia will pay a finder’s fee for the first person to hear the next storm.',
  offer:'“A storm sounds like a hundred little doors opening. You feel it in your knees before you hear a thing. Stand under the roof of the inn and put your hand to the beams.”',ask:'I’ll test a building on the lake.',
  steps:[{do:'choose',site:'pine.inn',label:'Test the inn beams with a mallet',text:'Your mallet strikes once. Twice. A third knock comes back from the other side of the timber, soft as a moth.',options:[
   {say:'Record the echo.',log:'The wood answered. Myrtle Sael can grade the pitch that came out of the join.',need:'hammer',then:[{do:'choose',who:'pine.market',text:'“That’s the sound of a beam settling. You’ve found a roof that can stand a gale. Put its name on this list?” The heading reads “Places to sleep in a storm”.',options:[
     {say:'Mark the shelter on the list.',end:'A roof in bad weather',after:'A parcel arrives from the first guest. Folded inside the dry blankets is a note describing the sound of rain on the roof.',reward:{dressing:2,gold:13}},
     {say:'Keep the place quiet. Share the joinery.',end:'A better joint',after:'Myrtle carves the joint into a pine block. Builders borrow it long enough to trace the angles with a knife.',reward:{wedge:3,gold:9}}
    ]}]}
  ]}]},
 {id:'town-tarn',title:'A Decoy for Winter',kind:'collection',giver:'tarn.local',
  rumour:'Every decoy in the marsh faces the same way. Lissk swears one turns to watch her work.',
  offer:'“It takes bait. Either I’ve got very good at painting or there’s a fish in my duck. I’d like an angler’s opinion.”',ask:'I’ll check the feeding grounds.',
  steps:[{do:'choose',site:'tarn.pier',label:'Check the decoys after a catch',text:'The duck dives when you lift the line. A little cork pops out of its back. Rolled up inside is a damp marriage proposal addressed to Lissk.',options:[
   {say:'Dry the note on my sleeve.',log:'The duck carries a proposal from Skeesh.',need:'landed',then:[{do:'choose',who:'tarn.local',text:'“It’s been circling the same patch of water for two years. Oh, Skeesh.” Lissk takes out a brush. “What should I send him back?”',options:[
     {say:'A duck of his own.',end:'A pair for life',after:'Two decoys sail side by side. Each carries a short list of things to bring to the wedding.',reward:{stew:1,gold:9}},
     {say:'Tell him in person. I’ll mind the shop.',end:'While the paint dries',after:'You sell six ducks, a jar of white paint and, by mistake, Skeesh’s hat. Lissk splits the proceeds.',reward:{gold:10}}
    ]}]}
  ]}]},
 {id:'town-gale',title:'Six Yards of Sail',kind:'hunt',giver:'lamp.local',requires:['town-lamp'],
  rumour:'The sailmaker at Stone Keel once stitched a wing.',
  offer:'My mother left one debt in her book. Read it at the inn.',
  ask:'Take the book.',
  steps:[{do:'find',site:'lamp.inn',label:'Open the sailmaker’s book at the inn',
   text:'Six yards of sail. Wire. Three fingers. On the high rock of the Gull Islands I sewed his wing shut against the wind. He took my boat for his trouble.\n\nWatch the needles. Get behind rock when they stir. Loose downwind at my stitches. That will keep him on foot.\n\nHis whistle makes the wind blow harder. To turn it, ask at the shingle mill on the Wasi.',
   log:'Look for the patched wing over the Gull Islands.'},
   {do:'slay',beast:'galebreaker',x:-16242,z:-4405,r:48,label:'Climb to the Gale-Breaker',
    text:'In the hem of the sail is a silver needle.',log:'The wind has dropped on the Gull Islands.'}],
  reward:{gold:24},after:'She draws a line through the debt. The needle goes behind her ear.'},
 {id:'town-drift',title:'Salvage of a Shadow',kind:'mystery',giver:'drift.market',
  rumour:'Rue lost her shadow in a shipwreck. It has turned up at auction attached to somebody else.',
  offer:'“Goes with the figurehead. Broad hat, violin under the chin. Any time after noon you can see the likeness.” A woman in the crowd wears exactly that hat.',ask:'Ask the woman to play.',
  steps:[{do:'choose',who:'drift.local',text:'“They took a tracing of me at the shipyard. My contract said I’d play six crossings. That figurehead’s made ninety. I’d settle for half.”',options:[
   {say:'Argue for unpaid wages.',log:'Pike Summer hears salvage claims above the street.',then:[{do:'choose',who:'drift.court',text:'“If I rule for her, every statue in the province will want wages. If I rule against her, I’ll never get another dance.”',options:[
     {say:'Ask for payment in dances.',end:'Ninety turns',after:'Pike is still dancing when the lanterns go out. Rue counts each turn aloud.',reward:{stew:1,gold:8}},
     {say:'Call the figurehead a member of the crew.',end:'An able seaman',after:'Lew deducts ninety dinners from the bill. Rue asks to see the empty plates. You win on appeal.',reward:{gold:12}}
    ]}]},
   {say:'Offer to take the next six watches.',end:'A second shadow',after:'You pose in the hat until your neck aches. Rue teaches you to tuck a folded cloth under your chin.',reward:{dressing:1,gold:5}}
  ]}]},
 {id:'town-ash',title:'Cold Iron',kind:'delivery',giver:'ash.market',
  rumour:'Someone at Ashen Spit is making nails that bend in the cold. Old Kitto wants his reputation back.',
  offer:'“Take this up to the charcoal camp. If they’ve been cooling iron in the bog again, I’ll know it from the colour.”',ask:'I’ll look among the ashes.',
  steps:[{do:'choose',site:'ash.road',label:'Break the slag at Ash and Antler',text:'Under the slag you find a mould for a tiny iron antler. Each tine has been cut off and hammered straight. A maker’s mark runs up the stem.',options:[
   {say:'Take a cast of the mark.',log:'The maker’s mark belongs to Ren Ash.',need:'pick',then:[{do:'choose',who:'ash.local',text:'“They paid me for a hundred good nails. I made a hundred and one. That last one was for my little boy’s toy deer. They melted the whole herd.”',options:[
     {say:'Give Ren the mould and fresh iron.',cost:{ore:2},end:'A herd returns',after:'The new deer stand in a row on the sill. The smallest has a bent nail for a tail.',reward:{wedge:2,gold:17}},
     {say:'Make Kitto a witness to the theft.',end:'The hundred and first',after:'Old Kitto stamps every good nail with a pair of antlers. He pays Ren for the use of the mark.',reward:{oil:2,gold:12}}
    ]}]}
  ]}]},
 {id:'town-hook',title:'A Ring on the Line',kind:'collection',giver:'tarn.market',
  rumour:'Skeesh has caught a brass ring in his net.',
  offer:'Look what I found in my net. A brass ring with seven notches. Caught inside is a slip of skin stamped with the words “Return to water”. Will you take it out on your next cast?',ask:'Let me hear more.',
  steps:[{do:'choose',who:'tarn.market',text:'What will you do?',options:[
   {say:'Keep it until the next cast.',log:'Release another fish to send the clasp on its way.',then:[{do:'choose',site:'tarn.pier',label:'Release a fish',text:'The fish cuts a bright figure eight. For an instant a dozen other rings gleam just beneath the surface.',options:[
     {say:'Watch until the last glint fades.',need:'released',end:'The seventh shoal',after:'By the seventh turn you can read the current by the ripples alone. A line of hungry fish follows you back to shore.',reward:{food:2,gold:6}}
    ]}]},
   {say:'Prize out the slip and keep the brass.',end:'A small profit',after:'The inscription flakes away. You make a fine brass guide for your line.',reward:{gold:3}}
  ]}]},
 {id:'town-ache',title:'The Traveller’s Stitch',kind:'collection',giver:'saint.market',
  rumour:'Albi has found a field surgeon’s instructions sewn into a cuff.',
  offer:'Found this cuff in the rag bag. An old field surgeon stitched instructions into it. “When the blood comes through, fold twice. If there’s a friend close enough to tie the knot, buy them a drink. If there isn’t, use your teeth.”',ask:'Let me hear more.',
  steps:[{do:'choose',who:'saint.market',text:'What will you do?',options:[
   {say:'Pull the knot tight with my teeth.',end:'The single-handed knot',after:'A neat double loop stays in place when you let go. The surgeon left you just enough linen to practise.',reward:{dressing:2}},
   {say:'Learn the surgeon’s name.',log:'The cuff bears the hospice stamp of Sturgeon’s Gate.',then:[{do:'choose',who:'saint.local',text:'“That was my mother’s stitch. She made me sew my own sleeve shut till I could do it in the dark.”',options:[
     {say:'Trade sleeves with Rufus.',end:'Left handed',after:'You give Rufus his mother’s handwriting. He gives you a lifetime of practice in six tidy rolls.',reward:{dressing:6,gold:6}}
    ]}]}
  ]}]},
 {id:'town-snow',title:'What the Wolf Left',kind:'collection',giver:'tarn.court',
  rumour:'A little cache of smoked meat hangs just out of reach at Silt-Fang.',
  offer:'There’s smoked meat hung by the inn. A leather tag on the string says “Emergency stores. Take one. Replace it when you can.” The last two words have been gnawed nearly away. Would you take a look?',ask:'Let me hear more.',
  steps:[{do:'choose',site:'tarn.inn',label:'Search for the source of the smoke',text:'There’s a leather tag on the string. “Emergency stores. Take one. Replace it when you can.” The last two words have been gnawed nearly away.',options:[
   {say:'Take only what I need.',end:'A fair share',after:'You hang the rest a little higher. A damp nose under your elbow registers a strong objection.',reward:{stew:1}},
   {say:'Cut the string and follow the tracks.',log:'A grey dog has been guarding the cache. It keeps looking towards Silt-Fang, where somebody hangs boots on a fence.',then:[{do:'choose',site:'tarn.inn',label:'Lead the dog home to the fence behind the inn',text:'Four boots lie in a row. The dog sniffs each one in turn before sitting on the smallest.',options:[
     {say:'Fold a new tag around the string.',end:'Property of Grey',after:'You write the dog’s name on the tag. Someone adds a bowl to the row of boots.',reward:{stew:2,gold:4}}
    ]}]}
  ]}]},
 {id:'town-charcoal',title:'The Fifth Hearth',kind:'collection',giver:'elm.court',
  rumour:'There’s a purse of back pay waiting for a company without a name.',
  offer:'We found a list of five companies in the ashes. The fifth is simply called “The ones who stayed behind”. Under the paper was a little purse of back pay. Who should have it?',ask:'Let me hear more.',
  steps:[{do:'choose',who:'elm.court',text:'What will you do?',options:[
   {say:'Trace the fifth company.',log:'Ask the sutler at Narrow Port about the cooks and stretcher bearers.',then:[{do:'choose',who:'elm.market',text:'“There were no wages for the people who followed the carts. I used to knit on the road. I could make a pair of mittens in the time it took to bury a man.”',options:[
     {say:'Make good on the shopping list.',end:'A pair of mittens',after:'Nan buys a ball of red wool. Before you leave, she asks how far apart you can spread your fingers.',reward:{stew:2,gold:9}}
    ]}]},
   {say:'Divide the purse among our crew.',end:'Spoils',after:'At the bottom of the purse you find a shopping list for onions, salt and a new pair of mittens.',reward:{gold:3}}
  ]}]},
 {id:'town-soundings',title:'A Lungful of Bells',kind:'delivery',giver:'west.market',
  rumour:'A bead of air clings to a chest at Still Water. Held to the ear, it ticks like a beetle.',
  offer:'A bell fell out of a chest we hauled up. Its clapper moves when you breathe. Around the rim a line of pinpricks spells out “Maud Lye, sounding diver, one of three”. Bring it down to the water and listen for the other two.',ask:'Listen for the second diver.',
  steps:[{do:'choose',site:'west.pier',label:'Compare two underwater finds on dry land',text:'The edge of the second find has a little socket full of silt. You can fit Maud’s bell to the opening or pack the hole with wax and have someone else try it.',options:[
   {say:'Fit the bell and breathe out.',log:'The second bell blows a note too high to hear. For the low note we need a third find.',need:'twoFinds',then:[{do:'choose',site:'west.pier',label:'Sound the chord with three finds',text:'Three pinpricked names. Three notes. Three rings in the water. The rings meet right under your feet. A voice like a boot in wet mud says, “Still waiting.”',options:[
     {say:'Answer with three knocks.',log:'The tapping down below means someone is listening. The bell carries sound both ways.',need:'threeFinds',then:[{do:'choose',site:'west.pier',label:'Lower the bell from the pier',text:'The rope jerks alive. A great bubble breaks the surface with a snort. “Twenty years I’ve got away with sleeping down there,” says a woman with weed in her hair. “Who taught you the dinner knock?”',options:[
       {say:'Tell her whose name was on the rim.',log:'Maud is very much alive. She wants her back pay.',then:[soundingsMaud]},
       {say:'Point down. Say nothing.',end:'The dinner knock',after:'Maud considers this for a long moment. Then she drops a purse in your hand and tells you to send the other two up for soup.',reward:{stew:3,gold:15}}
      ]}]}
    ]}]},
   {say:'Stop here. Ask a pilot about Maud.',log:'Two of Maud’s marks are enough to ask Kit about the sounding crew.',need:'twoFinds',then:[soundingsMaud]}
  ]}]},
 {id:'town-star',title:'The Star Book',kind:'mystery',giver:'cairn.local',requires:['town-bowls'],
  rumour:'Nine stars have appeared on the cover of a schoolbook in Hammer Point.',
  offer:'“A fellow with a gap in his teeth. Ordered ten copies of a schoolbook. Paid for eleven. The spare one has every letter turned round.”',ask:'Hold the book up to the light.',
  steps:[{do:'choose',site:'cairn.inn',label:'Read the stencil at the inn',text:'The brand fits over the nine stars. A note in a careful child’s hand reads “Teacher, can you teach us to be somebody else?”',options:[
   {say:'Take the page to the ferry cook.',log:'Nell will need flour and a clean piece of cloth for each new name.',then:[{do:'choose',who:'west.local',text:'“Still good at keeping secrets, are you?” Nell takes a brush. The brands float off the page, leaving nine blank places.',options:[
     {say:'Give the children the pen.',end:'A hundred names',after:'They try a new name every day. On Tuesdays they are all called Per.',reward:{stew:3,gold:16}}
    ]}]},
   {say:'Take the children to Kit.',log:'The children need the first pilot’s protection.',then:[{do:'choose',who:'west.court',text:'“I can give them the ferry’s name or I can give them mine. If I take them in, someone will have to teach me to cook.”',options:[
     {say:'Give them the ferry’s name.',end:'A floating school',after:'Eight children sign the charter in eight different hands. The ninth signature belongs to a man learning to write at forty.',reward:{oil:2,gold:12}},
     {say:'Teach Kit the breakfast run.',end:'A family of pilots',after:'Every morning eight small Gannets march aboard and remind the first pilot to take the pot off the fire.',reward:{dressing:3,gold:14}}
    ]}]}
  ]}]},
 {id:'town-beacon',title:'Three Lights Inland',kind:'delivery',giver:'bell.local',requires:['town-lamp','town-bell'],
  rumour:'The moths of Stone Keel have begun to gather on your sleeves. Each carries a fleck of the blue glass made at Lothalen.',
  offer:'“Blue glass is for the dead. If you put a light behind it on Drowned Reach, a person on the far shore can see it right through fog. I owe somebody an apology. Would you carry it up?”',ask:'Take the blue shard.',
  steps:[{do:'choose',who:'white.court',text:'A second blue light answers from the lower terrace. A third flickers in the window of the inn. Uruul smiles. “We have been waiting for her to play the last note.”',options:[
   {say:'Follow the third light.',log:'Someone waiting at the Drowned Reach inn knows Joy’s last note.',need:'lantern',then:[{do:'choose',site:'white.inn',label:'Find the player behind the screen',text:'An old glassblower sits with a bowl between her knees. “My girl made the first cup that ever sang. I dropped it. We haven’t exchanged a word since.”',options:[
     {say:'Let her see the moths.',end:'A wing against the glass',after:'One moth lands on the rim. The faintest hum fills the room. Her face crumples. “That was it. That was exactly it.”',reward:{oil:3,gold:18}},
     {say:'Bring the bowl back to Joy.',end:'A letter in blue',after:'You wrap the bowl in your coat. When the boat leaves, three clear notes follow you across the water.',reward:{stew:3,gold:14}}
    ]}]}
  ]}]},
 ...counterJobs,...narrows,...letters,...coast
]

// The original stories have fixed saved paths. Attach the evidence at the
// job level so their steps, replies and old branch indices never move.
const evidence={
 bowls:'bowl',coals:'embers',toll:'bell',map:'scrolls',oak:'woodpile',veil:'fishbasket',thorn:'goose',
 mill:'woodpile',haul:'glove',knock:'scrolls',carry:'coil',elm:'bolts',quarry:'block',lamp:'lantern',saint:'urnflowers',salt:'handbasket','silk-mitten':'glove',
 kiln:'owl',rook:'eagle',white:'stone1',bell:'goblet',cinder:'bedroll','third-stone':'quiver',
 sedge:'planter',pine:'ladder',tarn:'loon',gale:'helm',drift:'lute',ash:'hammer',hook:'hat_circlet',
 ache:'bottle',snow:'pelt',charcoal:'case',soundings:'bell',star:'books',beacon:'shiplamp'
}
for(const job of townJobs){
 const keep=evidence[job.id.replace(/^town-/,'')]
 if(keep)job.changes={keep}
}
