// A site is a real door, pier or inn. The item left with a merchant is visible
// to the whole lake. The traveller keeps their own decision in the journal.
const find=(site,label,text)=>({do:'find',site,label,text,log:text})
const ask=(who,text)=>({do:'ask',who,text,log:text})
const decide=(who,text,...options)=>({do:'choose',who,text,options})
const at=(site,label,text,...options)=>({do:'choose',site,label,text,options})
const go=(say,log,...then)=>({say,log,then})
const end=(say,title,after,reward,keep,extra)=>({say,end:title,after,reward,changes:{keep},...extra})
const tale=(id,giver,kind,title,rumour,offer,ask,...steps)=>({id,giver,kind,title,rumour,offer,ask,steps})

const hatch=at('crown.inn','Find the second receipt','Inside the hatch, a row of floured handprints runs along the wall at waist height. Someone has written, “For every Tuesday the king stood in line, we got one sack free.” The last space is blank.',
 end('Take his place in the queue.','The Tuesday line','A small hand slips into yours. Nobody asks your name. On the last receipt someone writes “tall”.',{gold:9,stew:2},'loaf',{cost:{food:2}}),
 end('Let Iris sell the secret of the pocket.','A fashionable cut','Soon every courtier has a bread pocket. Some of them remember to fill it before they go out.',{gold:9},'bolts'),
 end('Stamp the blank with nine little stars.','A ferry to the hatch','Per brings the first breakfast boat into the capital. Eight apprentices tumble ashore, each carrying a loaf exactly as long as an arm.',{gold:16,stew:2},'handbasket',{need:'stars'}))

const print=decide('cairn.local','“The king was a man.” Lark grins. “That was the whole business. Imagine the trouble if I’d put in what kind.”',
 end('Print it under my name.','Six ounces of treason','Your name comes out backwards. Lark swears it’s safer that way.',{gold:10},'books'),
 end('Sell it to the town crier.','A human voice','The crier has to practise saying the last word without laughing. He pays for the lesson.',{gold:7},'bell'))
const bill=at('cairn.inn','Recover the bill from the censor','A man in a long coat reads you a bill for the difference. A little crown is stamped beside his thumb.',
 end('Pay the difference and print a rest.','A bar of silence','The new edition sells out before dinner. At every performance the whole room stops breathing together.',{gold:4},'ledger'),
 {...go('Lift a rubbing of the bill.','The bill says “king” and “man”. I have it under the censor’s seal.',print),need:'hands'})

const tally=at('crown.pier','Count the sacks','Four sacks of oats, four of rye and three of barley. The waybill says twelve.',
 go('Mark one sack missing.','Take the short tally back to the scales.',
  decide('crown.market','“Six crowns. The missing sack left by sledge. I have its ticket and no idea who punched it.” A line of flour runs to the runners.',
   end('Patch the tear.','Twelve again','You shake a sack’s worth out of the sledge lining. The horses look offended.',{gold:6},'sack'),
   end('Sweep it up for the horses.','The first feed','Odo signs for eleven and charges the twelfth to the stable.',{gold:6},'grain'))))
const hoop=end('Tap the hoop down evenly.','A dry floor','Ça tient ! It holds water. So does the boot. Here’s your pay.',{gold:4},'tub',{need:'hammer'})

export const counterJobs=[
 tale('crown','crown.local','mystery','The Last Pocket',
  'Inside the late king’s best shirt there is a pocket large enough for a door key and small enough to hide from a valet.',
  '“Every Tuesday there was flour in that pocket. I took a cast of his key in soap. Help me find the door before the wash water cools.”','Look at the cast.',
  decide('crown.local','Where will you try the key?',
   go('Look among the kitchen keys.','Clemency keeps the palace keys.',
    decide('crown.court','“It fits the bread hatch. You had to turn it from the outside. He liked to queue on Tuesdays. Said it was the only way to find out how the war was going.”',
     go('Try the hatch at the inn.','The king queued for bread at the inn in disguise.',hatch))),
   go('Look for a flour merchant.','Odo supplied the royal flour.',
    decide('crown.market','“One sack every Tuesday. I billed the kitchen twice. Before you judge me, go and see who paid for the second one.”',
     go('Check the account at the inn.','The inn has the second receipt for every Tuesday.',hatch))))),
 tale('cairn','cairn.local','mystery','A Pound of Silence',
  'Lark’s latest song has a blank line in the middle. Humming the missing bar carries a fine.',
  '“They seized the type for one whole line. But I keep a weight for each word. Here. Boat weighs one. Man weighs two. King weighs four. The censor put six on the pan. Two words.”','I’ll weigh the missing words.',
  decide('cairn.market','“What was seized must be paid for in lead. You’re sure of your words? The censor’s men are upstairs.”',
   go('Boat and king.','Bram weighed out five. The scales fell short.',bill),
   go('King and man.','Six on the nose. Bram had the type waiting under his counter.',print),
   go('Man and boat.','Bram weighed out three. The scales fell short.',bill))),

 // The four jobs in the old mail yard retain their keys, step order and payment.
 {...tale('yellek-siding.missing-mailbag','crown.market','mystery','The Express Mail Snatch',
  'The mail hook came up empty. Odo has the only key to a sack he cannot find.',
  'The cutter came in at dawn. I watched the bag go on the hook. Now I’ve got the strap and half the court wants my head.','Search the fence.',
  find('crown.pier','Search the cedar rail by the mail hook','Caught neat as a hat on a weathered cedar rail sits the intact Royal Mail pouch, its leather cinch-strap pecked clean through beside two glossy black raven feathers.'),
  ask('crown.court','“I’ve had that bird in for stealing. He can undo a buckle while you’re still wearing it.” Clemency counts the seals. All there.'),
  ask('crown.local','Iris runs waxed twine through the new strap. She leaves a knot at the end for the raven.')),
  reward:{gold:18,bannock:2},after:'The bird gets the knot undone before the cutter sails. The bag stays on the hook.',changes:{keep:'crow'}},
 {...tale('yellek-siding.dry-water-tank','crown.court','delivery','Water for the Wall',
  'The east cistern is dry. Even the buckets have gone missing.',
  'If the roofs catch tonight, I’ve got enough water to put out one hat. Get word to Odo. He keeps the rain book.','Carry the query.',
  {do:'carry',parcel:'Clemency’s rain query',to:'crown.market',text:'Odo holds up a book swollen with rain. “Any wetter and I’d need oars. Try oiling the pump.”'},
  {do:'bring',good:'oil',n:2,to:'crown.local',text:'Iris works the handle. Water runs from the spout straight into the laundry. A bright new chain holds it there.'},
  {do:'bring',good:'bar',n:1,to:'crown.court',text:'Clemency has a second chain made. The spout can swing both ways.'}),
  reward:{gold:24,tourtiere:2},after:'The buckets turn up full of clean shirts. The watch puts them on before giving the buckets back.',changes:{keep:'bucket'}},
 {...tale('yellek-siding.turntable-wager','crown.market','wager','The Turntable Wager',
  'Odo has until noon to prove the quay turntable earns its grease.',
  'The inspector wants my oak wheel for firewood. There’s a brass warrant in the box by the quay. I’d like to see him burn that.','Find the plate.',
  find('crown.pier','Lift the canvas by the turntable','The cast brass plate grants a perpetual right to turn timber here. A thumb has polished the word “perpetual”.'),
  ask('crown.court','Clemency rubs the brass on her sleeve. “He’ll say a wheel that doesn’t turn is a table. So show him.”'),
  at('crown.pier','Meet the inspector','His boots are on the rim. His back is to the lake.',
   {say:'Put two shoulders to the bars.',end:'spin',then:[ask('crown.market','Odo leans with you. The inspector comes round facing open water. He puts his axe away.')],changes:{keep:'capstan'}},
   {say:'Frame the warrant in pine.',end:'plate',then:[{do:'bring',good:'wood',n:3,to:'crown.market',text:'Odo cuts the frame to fit the axe marks.'}],changes:{keep:'frame'}})),
  reward:{gold:28,cordial:2,stew:2},after:'The wheel keeps its place. The inspector has to walk round it like everyone else.'},
 {...tale('yellek-siding.platform-planks','crown.local','build','The Milk Run',
  'A white line runs from the frost-heaved freight ramp to the bakehouse.',
  'Every third board tips a can. The baker’s paying for milk and getting butter. Can you pin the boards down?','Brace the ramp.',
  {do:'mend',good:{wood:3,peg:2},site:'crown.pier',label:'Pin the freight ramp',text:'You lift three stringers and drive the pegs home. A loaded cart rolls down without a sound.'}),
  reward:{gold:16,oatcakes:2},after:'The baker gets a full can. A very thin queue of cats sits by the ramp until dark.',changes:{keep:'pitcher'}},
 tale('crown-scale','crown.market','mystery','The Baker’s Sack',
  'The baker paid for twelve sacks. Odo swears each weighs forty pounds.',
  'The grain must weigh forty pounds. The empty sack weighs two. Set the brass weight for a full sack.','Set the weight.',
  decide('crown.market','The baker watches the beam.',
   go('Forty pounds.','Two short.',decide('crown.market','The baker orders grain. We have yet to sell him a sack he can eat.',
    go('Forty-two pounds.','Count the stacks at the pier.',tally))),
   go('Forty-two pounds.','That balances. The waybill says twelve sacks.',tally))),
 tale('deux-boot','crown.local','build','A Boot in the Bath',
  'The wash water is running down the street. Iris has stopped the leak with a boot.',
  'One boot in the tub and a man hopping up the street. I’d like to reunite them.','Fish the boot out.',
  find('crown.inn','Turn the boot over by the fire','Au Cercle de Fer. The cooper’s stamp is on the heel.'),
  at('crown.hardware','Return the boot at the hardware shop','“Ma botte ! My boot! Help me fix this leaky tub for four crowns. One side of the hoop sits high.”',
   go('Hit the low side.','Another leak.',at('crown.hardware','Try the hoop again','Un autre trou ! Another leak. Even the boot’s full now.',hoop)),
   hoop)),
 tale('deux-letter','crown.court','delivery','To the Brightest',
  'One last letter. The address reads “To the brightest in High-Anchor”.',
  'Twelve scholars claim it. I’ll pay six crowns for a proper receipt. Try the schoolmistress at the inn.','Take the letter.',
  {do:'carry',to:'crown.local',parcel:'Unaddressed letter',text:'Iris is washing the school linen. The teacher laughs. “Brightest”? The lamp seller. Try the chandlery.'},
  find('crown.chandler','Deliver the letter','Une facture ! A bill for all the street lamps! Take this signed envelope back to the keeper of the keys.'),
  decide('crown.court','Signed in lampblack. I should have guessed.',
   end('Send the bill to the scholars.','Twelve equal shares','All twelve deny being bright. The lamps stay lit while they argue.',{gold:6},'books'),
   end('Pay for the lamp at the school.','A longer day','The teacher sends back twelve letters, each addressed to you.',{gold:6,oil:3},'lantern',{cost:{gold:2}}))),
 tale('crown-dues','crown.court','rescue','The Ice List',
  'A Gral salvage crew has paid harbour dues for a boat cut in two by ice.',
  'Their bow came in at noon. Their stern’s still out there with a man on it. Get me the roll from the strongbox under our buoy.','Read the roll.',
  find('crown.charts','Check the soundings','The iron strongbox lies below the buoy outside the piers. The chart seller can mark it. If it’s already up, the roll is at the pier.'),
  at('crown.pier','Read the recovered roll','The last entry is a thumbprint in pitch. A second print glistens on a rope beneath the pier.',
   {...go('Haul on the line.','The dues paid for a berth. He swam the rope in himself.',
    decide('crown.local','Iris wraps the dripping man in a sheet. He has one question. “Which half gets the berth?”',
     end('Give it to the stern.','A bed afloat','He ties up what’s left of his bunk. Iris puts his name on the pillow.',{gold:14,cloth13:2},'bedroll'),
     end('Join the two halves.','One ship, one bill','The Gral stitch the keel with copper. On the next roll there’s one thumbprint, right across the seam.',{gold:9,ribs:2},'coil',{cost:{bar:1}}))),need:'dues'}))
]
