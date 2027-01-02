import {crowns} from '../purse.js'
export const order={
 id:'shoalwalkers',name:'Shoalwalkers',colour:'#89d3bb',mark:'feather',house:'Low Water',
 directions:'Look for the yellow awning on the far side of the islet a mile south of Cross Wake in West Bay. Tommy at Gander Island Fishery has the first job.',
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
const marks={clutch:'brake-clutch',snag:'winch-snag',prism:'rlight-brake',waltz:'waltz',scale:'declare-hat',pole:'lift-bar',lamp:'copper-drop-lantern',wheel:'mill-grapple-winch'}
const work=(trick,label,at,x,z,r,log)=>({do:'reach',trick,label,at,x,z,r,log,
 ...(marks[trick]&&{use:at+'.do.'+marks[trick]})})
const answer=(say,end,after,cost)=>({say,end,after,cost,log:say})
const decide=(text,...options)=>({do:'choose',text,options})
export const quests=[]
function chapter(key,title,giver,offer,ask,gold,steps,text){
 const prior=quests.at(-1)
 quests.push({id:'shoal.'+key,title,giver,offer,ask,kind:'mystery',order:order.id,
  rank:order.ranks.filter(r=>quests.length>=r.need).length,requires:prior?[prior.id]:[],reward:{gold},together:{gold:5},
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
  work('scale','Declare the hat at the scale · '+crowns(1),gate,0,-.6,4,'One head in the book.'),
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

// II. The customer is always right.
const pike='drift-skiff-camp',ferry='strait-ferry',shore='fishermen-shoal-point',cove='tug-wooders-cove'
const chain='chain-strider',tower='listing-range-light',hall='floating-pavilion'
const luc=pike+'.luc',nora=ferry+'.nora',celine=ferry+'.celine',sylvie=shore+'.sylvie',duncan=cove+'.duncan'
const sea=(k,label,x,z,r,log)=>work(k,label,null,x,z,r,log)
const iceWork={
 wet:['Kneel on the ice between the weighing floors and listen through the boards','A knock travels up the line. Someone is counting shoes.'],
 launch:['Lash the yellow shop front to the runners off Low Water','The canvas catches the wind. Every glass turns towards us.'],
 garden:['Haul the shop south-east between the inspection lights','Fourteen sledges slip past. Eero holds up a pot of clay. A green shoot above the rim.']
}
function low(k,label,x,z,r,log){
 const step=work(k,label,'low-water',x,z,r,log),cold=iceWork[k]
 if(cold)step.ice={do:'find',at:step.at,x,z,r,frozen:true,label:cold[0],log:cold[1]}
 return step
}
chapter('pike','Pike light',luc,
 'Used to be I could spear a pike by my own light. Now I lift it and a boat comes to arrest me. Take a lantern down to the gravel. Lift it by the first screen, put it away and get round the second one on your knees. If they take the glass, dive for the spare. Mind the teeth.',
 'Yours or the pike’s?',62,[
  work('flash','Equip a lantern at the fork in the reeds',pike,-5,29,2.3,'A launch turns. A second light answers too.'),
  work('screen','Stow the light and slip behind the second screen',pike,6,27,2,'Black paint. Wool round the oars. Nobody aboard but a girl with a needle.'),
  decide('Two answers? I only asked for one. The pilots want a mark on their chart. So does every man who ever sold a fish out of season.',
   answer('Let the pike have their privacy.','secret','Here. Take the jack light next time. I’ll show you where the spare glass lives.'),
   answer('Mark the channel for the pilots.','chart','I’ll ask them for the use of a skiff. A quiet one. The pike have enough to put up with.'))
 ],'Your dry locker’s ready. Push the knot in and lift. Don’t pull. I’ve only just got the door back on.')
chapter('fare','The return fare',nora,
 'My scow goes out heavy with carts. She comes back empty. On the way back she presses on the mud. Would you sit under the end of the landing and feel for a second drum? When the ramp goes up you will have time to take the hook out.',
 'I’ll count the knocks.',65,[
  work('drum','Crouch beside the west drum at the end of the landing',ferry,-1,103,1.9,'A slow knock. A quicker knock underneath it.'),
  work('hook','Dive for the hook as the ramp rises',ferry,-7,108,2.6,'A second boat surfaces. Her passenger asks for a refund.'),
  decide('He says he paid for a crossing. He crossed. He says he cannot remember the view. I am having some difficulty with the price of a view.',
   answer('Pay him for the harness.','harness','That is a fair exchange. Let me show you the knot that carries the weight.'),
   answer('Keep his boat against the fare.','split','I shall bring the two alongside. A big load is gentle if each carries half.'))
 ],'Céline has been holding a letter to her ear for some time. I think she would like to send it.')
chapter('inside','Wear it inside out',celine,
 'This little bag has been across the water three times. It comes home with a different man every time. Use the flag you learnt to fly at Still Water. Pass the Bent Hook with your bow towards the second boat. Let him feel the cloth before he hears your name.',
 'This time the letters stay across.',71,[
  sea('bend','Hoist out of sight and approach the outer buoy under colours',5920,4140,57,'A second glass opens.'),
  sea('mail','Keep the flag up. Show the clerk your bow and answer in Quests',5878,4058,52,'The guard knows the stitches. His mother always turned the hem out.'),
  decide('He knows the hands that made it. He wants the name of the boat that took the last search. May I write it down?',
   answer('Give him the name from Ada’s run.','name','I shall press very lightly. The next sheet must not remember it.'),
   answer('Let him follow me.','chase','Then I shall send the bag while his hands are busy rowing.'))
 ],'The first letter is for Sylvie. Eleven years of rent on an empty room. Someone has been walking there.')
chapter('loft','Low Water',sylvie,
 'There are two floors. When a customer comes in at the top, the bottom one rises. You can tell who it is by the pressure on your feet. Go under the yellow boards. Then come round by the wet steps and put your weight on the other side.',
 'I’ll come in by water.',72,[
  low('wet','At Low Water in West Bay, swim between the piles under the balance',0,25,2.4,'A knock travels up the outside line. Somebody is counting shoes.'),
  low('belay','Climb the west slip and crouch at the tackle',-4,17,2.2,'The line runs out of the loft to an empty seat in a boat.'),
  decide('I kept that seat for a friend. Now there is another ear on the end of my string. Shall I leave it there?',
   answer('Cut the line. Give the room its privacy.','private','There. The little sound of somebody deciding to sit down belongs to them again.'),
   answer('Splice in a tuft. Feel their bids.','tuft','Wool holds a tremble for a long time. Longer than a finger does.'))
 ],'Duncan sent up a cord of oak. There is a very small heartbeat in the middle of it.')
chapter('cord','One cord short',duncan,
 'Eight feet long. Four high. Four deep. That’s a cord. I put a whole one on the boat and the watch wrote down seven eighths. Start at the sawhorse. Stack from both ends and see which stick won’t lie straight.',
 'I’ll keep the stamped ends out.',78,[
  work('lift','Free both hands and lift the first billet',cove,-4,2,1.9,'A face cut into the end grain.'),
  work('stack','Kneel to set the billet at the far end',cove,4,2,1.9,'Half Price’s daughter steps out of the stack with a lapful of yellow pockets.'),
  work('measure','Stand at the horse and answer the search in Quests',cove,0,-2,2,'Vernon’s reckoning passes the cord.'),
  decide('She sews those pockets for her father. Two stitches in every hundred are hers to sell. I’ve a mind to give her all hundred.',
   answer('Hire her for a share.','seam','One full share. And she’ll charge me for the buttons. I like her.'),
   answer('Pay her fare home. Keep the pattern.','pattern','She left me the cutting lines. Told me to keep the offcuts. Her father measures those too.'))
 ],'Fourteen purses went down by the Chain-Strider. Beatrice wants the chain stopped before it takes her kitchen with it.')
chapter('chain','What the chain brings up',chain+'.beatrice',
 'My spoons are walking off the shelf. One at a time. Up on the crown there is a brake. Ask a hand to lean on it with you. Then down to the starboard winch. If the chain runs away, take shelter by the tally board. I can spare a spoon. I cannot spare you.',
 'I’ll start at the crown.',92,[
  work('clutch','Board the moving arch and throw the brake on the crown',chain,0,.2,3.65,'The heavy wheel takes the strain.'),
  work('snag','Get to the starboard winch before the clutch slips',chain,3.62,6.25,3.65,'A bag of fourteen pay purses. There is a pebble sewn into each one.'),
  work('lever','Brace at the davit and work the oak free',chain,4.3,5.1,1.7,'The pebbles are cut in halves. They are bidding stones.'),
  decide('A stone is very honest about how much it weighs. This one says it has been a week’s wages for a very long time.',
   answer('Keep one for the auction.','stone','Warm it in your palm. They remember a regular hand.'),
   answer('Send them back with a live crayfish.','claw','I have asked him to let go when they open the bag. He has made no promises.'))
 ],'Sylvie can put you in touch with the bidder. Listen for a small bell. The big one means something else entirely.')
chapter('bid','Unbranded oak',sylvie,
 'Mireille sells an hour at a time. One clear hour when nobody looks in your boat. Go to Mist-Hook. In clear weather the copper can on the cork float carries a voice very well. Set your bid on the pan when you feel the other weight lift.',
 'I’ll listen before I bid.',94,[
  sea('can','Swim to the copper canister off Mist-Hook',21200,4238,3,'The black gig bids for the same hour.'),
  sea('bid','Bid by weight in Quests when the pan tips',21200,4238,4,'The hour is clear because the watch is searching Gander. Eero is planting onions there.'),
  decide('I thought we had bought a little peace. We have bought quite a lot of noise for Eero. Mireille can still change the name on the back.',
   answer('Send the gig after my stern.','mine','I will tell Eero to keep his hands in the earth. He has nearly forgotten how.'),
   answer('Sell them the factor’s name.','his','A man who buys so many searches ought to know how one feels.'))
 ],'Mireille says he has asked for an old oak counter for his birthday. He is very particular about which one.')

// III. Going once.
chapter('six','Six degrees',tower+'.morag',
 'One cask a week. Twelve weeks. Nobody’s taken a single cask away and I’ve not got a drop of oil. Release the brake upstairs. Then get down to the low side while the glass is turning. Six degrees of lean ought to show us the leak.',
 'Keep a finger on the bung.',95,[
  work('prism','Release the prism brake in the lantern room',tower,1,2,3,'A narrow thread of gold runs against the chop.'),
  work('gleam','Follow the glint down past the cask into the water',tower,-9,28,3,'A tap through the bottom. A pipe under the water runs towards the Broken Keel.'),
  decide('A spoonful a minute. I worked it out twice and got angry both times. How shall we tell him we’ve found his pipe?',
   answer('Pinch it shut. Make his clerk come for oil.','dry','A quarter turn. Hear that? That’s the sound of somebody having to walk.'),
   answer('Put blue dye through it.','blue','I’ve a pot of blue that’ll outlast his boots. Mind where you put your fingers.'))
 ],'Céleste wants two empty casks. Take her twelve. I’m sick of the sight of them.')
chapter('skirt','A skirt for a table',hall+'.celeste',
 'The last time somebody took my floor away during a dance, the second fiddle continued for eleven bars. I should like to improve on that. Start the waltz. As the company turns, ease the hoops off the two outside casks.',
 'Can you keep them on the far side?',108,[
  work('waltz','Dance the first turn at the Cedar-Cask Pavilion',hall,0,.6,4,'All the weight goes onto the far side.'),
  work('hoop','Crouch by the west hoop on the third beat',hall,-4,0,2,'Half the floor rises.'),
  work('pleat','Release the east hoop and fit the skirt',hall,4,0,2,'The skirt falls over a sedan chair. Inside is room for a customs counter.'),
  decide('The chair lacks a passenger. I have a perfectly good dress. The goose, on the other hand, has been waiting to be asked since Tuesday.',
   answer('Give the lady the best seat.','lady','I shall require a hand at the first step. After that you may leave the indignation to me.'),
   answer('Give the goose her chance.','goose','Her manners are impeccable until somebody mentions the watch. Which is rather the point.'))
 ],'Duncan has arranged a viewing of the travelling shop. I understand that the proprietor will be absent.')
chapter('spoon','The finest spoon',duncan,
 'Half Price keeps a till on the Broken Keel. Sits crooked, like the rest of the boat. Moor alongside and get on the boards. Slip a bid under the pan while the clerk’s away. Sign it Nobody. He’ll check the spelling.',
 'How much is Nobody offering?',115,[
  sea('wreck','Board the Broken Keel and crouch in the lee of the rail',22300,2100,5,'The clerk leaves his oil can behind.'),
  sea('till','Creep to the pan and slip the bid under it',22300,2100,1.35,'A silver tasting spoon from Low Water. Its bowl holds exactly the shortfall on every pay packet.'),
  decide('One spoon per purse. Fourteen spoons a week. That little silver thing’s earned more than I have in twenty years.',
   answer('Take it home to Sylvie.','back','I’ll polish it first. She can feel a scratch through a glove.'),
   answer('Leave it to tip a close bid.','weight','Right. One last job. Then it retires to the soup.'))
 ],'Sylvie wants you at the Crossbolt. Bring the lady. Whichever one you chose.')
chapter('drawer','A chair with a view',sylvie,
 'The watch at the Crossbolt is very polite to a lady. They bend almost double to speak to her. When they do, get low under the counter. Tap the two pins out and change the tops. There is something breathing inside the drawer.',
 'I’ll keep my fingers clear.',120,[
  sea('chair','Land the chair beside the lamp at the Crossbolt',38096,2888,3,'The clerk leans down.'),
  sea('pins','Crouch behind the counter and let the two pins drop',38096,2888,2,'The stamp is bolted through the drawer. A very small dog is standing guard inside.'),
  decide('He has not made a sound. He has put one foot on the papers. I think he is asking us for terms.',
   answer('Offer him a piece of fish.','fish','Very gently. There. Now he has a foot on your sleeve as well.'),
   answer('Bring the drawer with us.','drawer','A bed with handles. A sensible arrangement for a travelling dog.'))
 ],'Céline says a clerk at the Red Gate knows that counter by touch. So does the dog now.')
chapter('gate','Nothing to declare',celine,
 'The Red Gate has a man who counts the scratches in his desk when he is lonely. Bring the chair past the south landing. Keep the light off the tow. Give him the side of the chair that has no scratches.',
 'He can search the luggage.',130,[
  sea('tow','Rig the load under colours south of the Red Gate',31900,1340,53,'The clerk is on the south landing.'),
  sea('gate','Approach the landing slowly and offer the chair in Quests',31900,1203,52,'His fingers have found two initials under the lip. He cut them on his first day.'),
  decide('He wants five minutes alone with the wood. He brought a little knife with him this morning. He has been thinking about this for some time.',
   answer('Give him time to carve his last day.','quit','He has put the knife away. I can hear him rubbing his thumb over the date.'),
   answer('Cast off before he comes aboard.','call','He called after you until his voice broke. I think he will know your boat again.'))
 ],'Duncan is waiting. The men in the black gig have stopped rowing. I would like to know what they are listening to.')
chapter('hammer','One careful owner',duncan,
 'Last lot. One customs counter, slightly used, with a lady thrown in. Take it to Gallows Roads. Shake off the gig or follow it in. Hoist the yellow pocket and get to the scales on the bank. When the pan goes down, cross over. He has to say he owns it.',
 'Keep the hammer up till I signal.',160,[
  sea('tail','Pass the black gig at Gallows Roads',19668,6610,58,'The gig drops back. The men aboard are waiting to hear their price.'),
  sea('pocket','Ease past the auction buoy and hoist the pocket in Quests',19668,6710,46,'Half Price reaches for his purse.'),
  sea('pan','Stand on the west pan until the clerk lifts his hand',19668,6848,1.65,'The dog pulls his bed apart. Fourteen wage contracts under the lining.'),
  sea('gavel','Cross to the other pan and crouch before the hammer falls',19668,6848,1.65,'The stamp has already gone. Half Price bids his whole till to get the contracts back.'),
  decide('He thinks he’s buying the papers. Mireille’s put down every last crown of back pay. Your hammer. Once, twice…',
   answer('Slip out the contracts and knock the oak down to him.','oak','Sold! One admirable piece of oak. If he wants the stamp he can pay us by the impression.'),
   answer('Let Mireille buy it with its own debt.','shop','Sold to the lady with the empty purse. First time I’ve seen a man buy his own unemployment.'))
 ],'Sylvie has your lookout ready. There’s a pot of dirt on the passenger list. Nobody will tell me what it weighs.')
chapter('onion','The last onion',sylvie,
 'Eero wants to be home before the soil dries. One more crossing. Put the stamp over our front door, take the front off its hinges and sail it straight through the search. Your lookout will tell you when every head has turned. The others can go home then.',
 'And the garden?',180,[
  low('stamp','Raise the stamp under the yellow awning at Low Water in West Bay',0,5,2.3,'The frontage comes free on the pavilion barrels.'),
  low('launch','Take the helm off Low Water and run up the yellow pocket',0,85,40,'Every glass turns to the only shop on the lake making way.'),
  low('garden','Steer the shop between the inspection lights',0,235,47,'Fourteen boats slip past. Eero lifts an onion in a clay pot. He has been gardening aboard for eleven years.'),
  decide('He has set the pot down here. He wants to know what an onion will do if the ground holds still. What shall we do with the contracts?',
   answer('Tear them up. Teach the crossing to everyone.','free','Give me a corner. I would like to feel the paper part. Tomorrow we will put the soundings on the bench.'),
   answer('Pay a watch. Let every hand refuse a night.','paid','I shall write the first name. Mine. And the first night I shall ask for off is tonight.'))
 ],'There is a very small noise under the bench. I think he has taken the onion out of its pot.')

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
const newGreetings=[
 [luc,'My good lamp’s in the boat.','Keep that silk out of the flame.','You can take a sounding with a spear too.','Where would you put the channel?','The pike are asking for your autograph.'],
 [nora,'You tread very softly.','The boards know you already.','Do you feel the second drum?','The mud will tell you when to turn.','I have kept the quiet seat for you.'],
 [celine,'There is a letter for the next boat.','Feel how thin this paper is.','The seam is on the inside today.','Your wake is a very straight line.','Even the mail boat waits for you.'],
 [sylvie,'Come and feel the floor lift.','There is a thread loose at your throat.','I can hear your key in the lock.','You have brought the long soundings home.','Let me have the weight of your hand.'],
 [duncan,'One stick short again.','Three more yards of that and I could retire.','Check the locker twice. Wood swells.','Pilot! Count these with me.','First measure’s on the house.'],
 [chain+'.beatrice','One step nearer, please.','There is a soft sound in your collar.','A hollow stone sounds very like a cup.','I can feel both banks from here.','My spoons have learnt your step.'],
 [tower+'.morag','Mind the third step.','Two hands on the rail, Runner.','Six degrees today. I’ve checked.','Give me your course to half a point.','I’ve lit both lamps for you.'],
 [hall+'.celeste','The dancing begins on the second note.','Your silk is exactly the green I remember.','Your key is tapping in perfect time.','Do steer the fiddler this way.','I have reserved the last turn for you.']
]
const older=[
 ['Don’t lend him your key.','Mind my net when you turn.','He takes his hat off to you now.'],
 ['Your tray’s in the dry locker.','I left two corks on your channel.','One extra fish for the lookout.'],
 ['Come hear that new cleat sing.','I’ll take your course today.','Shall I call all hands?'],
 ['I felt the lock turn.','There is a shelf under the sand here.','You carry a little of the lake with you.'],
 ['Turn the key twice.','The last bend’s the easiest.','Come see what came up in the pot.'],
 ['One locker, one key.','I can issue a licence for that.','I’ve put your hat down as a visitor.'],
 ['The key has a note all its own.','The well is very quiet today.','You may have my side of the bench.']
]
order.greetings=Object.fromEntries([...quests.slice(0,7).map((j,i)=>[j.giver,[...greetings[i],...older[i]]]),...newGreetings.map(([person,...lines])=>[person,lines])])
export const leads={
 pike:{pair:'Two boards like that would make a fine pair of skis for a fish.',lever:'Keep that long board. We can push off with it.',rain:'Hear the rain on the hoods? They can’t hear our feet either.'},
 fare:{secret:'The man with the lamp has kept his promise.',chart:'Your pilots have found a soft place to put the keel.'},
 inside:{harness:'That knot will take a letter as well as a boat.',split:'You have two boats now. I have one letter.'},
 loft:{name:'They have stopped asking for the name.',chase:'The boat behind you beats its oars very quickly.',gral:'I have left a little space on the rail for your hands.'},
 cord:{private:'Two doors and a room nobody can hear. Luxury.',tuft:'Good splice. One loose hair in the lot.'},
 chain:{seam:'Her needle touched each purse twice.',pattern:'There is a little space where the seamstress sat.'},
 bid:{stone:'I can feel the corner of the stone in your pocket.',claw:'There was a very sudden movement on the other end of the string.'},
 six:{mine:'Three boats on your tail. Four if you count the man in the tub.',his:'The man who bought the watch is being watched. About time.'},
 skirt:{dry:'Our supplier has gone to fetch his own oil. A first.',blue:'The blue on your cuff is most becoming.',elf:'I believe we learnt the same steps. At different speeds, perhaps.'},
 spoon:{lady:'She’s asked for a second cushion.',goose:'Two buttons off my best coat. She’s quick.'},
 drawer:{back:'The little spoon is warm from your hand.',weight:'There is an empty place in the silver roll.'},
 gate:{fish:'I can hear him licking his lips.',drawer:'He sleeps better when the drawer is moving.'},
 hammer:{quit:'An extra bidder. Two initials for a signature.',call:'He’s told them the colour of your socks as well.'},
 onion:{oak:'The man has come for his wood. He has brought a very small cart.',shop:'Mireille has brought a basket. She means to weigh the whole shop.'},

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
   ['Buy the coat for '+crowns(6)+'.','bought','The watchman goes home in his shirtsleeves.',null,{gold:6}]],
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
