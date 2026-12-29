// Region D (east middle, x 8000 to 26000): south shore boatyards, north clay farms,
// South River driving depot, Goose & Manitou islands, bush camps and trail stops.
// Historical references in comments where real facts from docs/history.md are used.

const villages=[
 {
  id:'cedar-slip',size:'village',kind:'Boatyard village',on:'shore',
  name:'Cedar Slip',x:9416,z:5270,yaw:2.09,r:46,
  text:'Cedar shavings drift into the cove like snow in July. A thirty-eight-foot steamboat hull sits high on cribbing in the square, and somebody has bolted her brass whistle to the smithy roof.',
  buildings:[
   {id:'yard',type:'boathouse',x:0,z:16,a:0,name:'Haldane Boat Works',paint:0x6d4c37,seed:11,open:true},
   {id:'smithy',type:'smithy',x:-15,z:6,a:.45,name:'Kerr Marine Forge',paint:0x4b4642,seed:12,open:true},
   {id:'chandlery',type:'store',x:15,z:4,a:-.45,name:'Morrow Chandlery & Post',paint:0x3f5b58,seed:13,open:true},
   {id:'inn',type:'inn',x:-14,z:-14,a:.2,name:'The Slipway Arms',paint:0x7d3f2d,seed:14,open:true},
   {id:'house1',type:'house',x:13,z:-16,a:-.25,paint:0x8a795d,seed:15,open:false},
   {id:'house2',type:'house',x:-28,z:-2,a:.9,paint:0x665847,seed:16,open:false},
   {id:'cabin1',type:'cabin',x:28,z:-8,a:-.8,paint:0x5e4938,seed:17,open:false},
   {id:'cabin2',type:'cabin',x:1,z:-27,a:.05,paint:0x6b5640,seed:18,open:false},
   {id:'netshed',type:'netshed',x:25,z:18,a:-.5,paint:0x525d61,seed:19,open:false},
   {id:'icehouse',type:'icehouse',x:-26,z:19,a:.55,paint:0x706c64,seed:20,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:44,a:0,to:[0,74]},
   {id:'hull-crib',type:'sawhorse',x:0,z:-2,a:.08},
   {id:'whistle-fitted',type:'flag',x:-11,z:10,a:.4},
   {id:'well',type:'well',x:6,z:-6,a:0},
   {type:'canoe',x:9,z:35,a:1.1},
   {type:'rowboat',x:-9,z:36,a:-.4},
   {type:'woodpile',x:-10,z:14,a:.3},
   {type:'woodpile',x:22,z:-14,a:-.5},
   {type:'barrels',x:12,z:11,a:.2},
   {type:'crates',x:19,z:9,a:-.2},
   {type:'grindstone',x:-11,z:2,a:.1},
   {type:'bench',x:-9,z:-9,a:.2},
   {type:'bench',x:10,z:1,a:-.4},
   {type:'washing',x:20,z:-19,a:.3},
   {type:'sign',x:-20,z:-14,a:.8},
   {type:'lantern',x:-3,z:42,a:0},
   {type:'lantern',x:-10,z:-11,a:0},
   {type:'lantern',x:11,z:6,a:0},
   {type:'hitch',x:-19,z:-11,a:.2},
   {type:'trough',x:-19,z:-7,a:.2},
   {type:'nets',x:22,z:25,a:-.3},
   {type:'fire',x:-4,z:-22,a:0}
  ],
  paths:[
   [0,-24,0,44,2],
   [-22,4,22,4,1.5],
   [-14,-10,12,-12,1.3],
   [-22,-14,-84,-50,1.8]
  ],
  beasts:[
   {kind:'dog',x:4,z:8,n:1},
   {kind:'cat',x:-11,z:-12,n:1},
   {kind:'hen',x:17,z:-20,n:5},
   {kind:'horse',x:-21,z:-9,n:1}
  ],
  people:[
   {
    id:'lachlan',name:'Lachlan Haldane',sex:'m',age:54,trade:'boatwright',
    looks:'gaunt, cedar dust in his beard, leather rule tucked in his belt',temper:'dry',
    day:[[6,'yard','planes ribs'],[11,'hull-crib','checks seams'],[18,'inn','drinks tea'],[22,'house1']],
    home:'house1',
    lines:{
     hello:[
      'Watch where you put your boot. That bent oak rib took three hours in the steam box.',
      'Thirty-eight feet of white cedar, and she’ll draw less than a goose when she’s afloat.',
      'If you’re selling paint, talk to Mairi. I only trust pitch and boiled oil.'
     ],
     again:[
      'Still poking round the slipway? Hand me that mallet if you’ve got nothing better on.',
      'The hull’s straighter today than yesterday, which is more than I can say for the bay.'
     ],
     evening:['Lantern light lies about a fair curve. Come back when the sun hits the garboards.'],
     rain:['Good weather for bending timber, rotten weather for keeping glue hot.'],
     winter:['Ice locks the cove, so I build two skiffs on the floor and pray the doors open in May.'],
     known:['You’ve got an eye for joinery. Most visitors just knock on the hull and ask if it floats.'],
     trouble:[
      'Somebody lifted my brass steam-gauge right off the bench. I’ll nail their boots to the slip.',
      'Drop that tool and step back from the cribbing before I drop a keelson on your toes.'
     ],
     about:[
      'Toby bolted that whistle to Kerr’s roof without asking. Nearly blew the rivets out of the anvil.',
      'Mairi thinks I’m marrying this steamer. She’s half right, and the steamer doesn’t audit my nails.'
     ]
    }
   },
   {
    id:'mairi',name:'Mairi Haldane',sex:'f',age:49,trade:'bookkeeper',
    looks:'neat wool shawl, pencil behind one ear, ink on two knuckles',temper:'brisk',
    day:[[7,'house1','does accounts'],[9,'yard','keeps books'],[17,'chandlery','checks mail'],[21,'house1']],
    home:'house1',
    trade:{sells:{peg:18,wood:24,oil:38},buys:{gum:55,cloth:42,maple:260}},
    lines:{
     hello:[
      'If you’ve got spruce gum or clean canvas, put it on the scale. If you want credit, keep walking.',
      'Lachlan wants a brass steering wheel from Montreal. I want the transom caulked before October.',
      'State your business briskly. Half this cove owes me for white pine.'
     ],
     again:[
      'Back again? Good, you owe me nothing yet, which makes you my favourite caller.',
      'Did Lachlan try to talk you into buying a share in that hull? Don’t.'
     ],
     evening:['Ledger’s shut for the night. My eyes aren’t what they were under coal oil.'],
     rain:['Every drop of rain is another day Pierre sits inside talking about oakum.'],
     winter:['Winter is when we settle last summer’s freight bills, mostly in firewood and excuses.'],
     known:['You bring straight weight and dry goods. I’ll keep a fair price on the board for you.'],
     trouble:[
      'Put that weapon away before I dock your account for broken glass.',
      'Rough work in the boatyard? Try it and see how fast Kerr comes out with tongs.'
     ],
     about:[
      'My brother can eye a hull curve to a sixteenth of an inch and lose forty dollars in his own pocket.',
      'Clara Morrow knows every rumour on the lake, though she charges two cents extra for the good ones.'
     ]
    }
   },
   {
    id:'brennan',name:'Toby Brennan',sex:'m',age:67,trade:'retired engineer',
    looks:'white muttonchops, grease-spotted cap, brass pocket watch on a chain',temper:'boisterous',
    day:[[6,'jetty','watches lake'],[10,'smithy','tends whistle'],[15,'inn','tells yarns'],[22,'cabin2']],
    home:'cabin2',
    lines:{
     hello:[
      'Ran the boiler on the old Inter-Ocean back in eighty-three! You could hear her cough from Callander.',
      'Twelve o’clock sharp I pull that cord, and every clock between here and Tarnmouth jumps half a minute.',
      'Looking for a real steamboat man? You’re staring at the last one with both eyebrows.'
     ],
     again:[
      'Ready to test your hull against my pocket watch? The wind’s steady off the islands.',
      'Gideon’s still sulking about the chimney bracket. A little soot builds character.'
     ],
     evening:['Sun’s down, pressure’s off. Even a good boiler needs to cool its belly.'],
     rain:['Steam loves a wet sky. Whistle carries an extra two miles when the clouds sit low.'],
     winter:['Nothing sadder than an idle piston in January. I oil the valve just to hear it sigh.'],
     known:['Ha! Here’s the only skipper on the south shore who doesn’t flinch at my noon blast.'],
     trouble:[
      'Easy there, mate! I’ve stared down bursting flues uglier than you.',
      'Take your scrap outside the yard before someone knocks a boiler plate loose.'
     ],
     about:[
      'Lachlan builds a sweet hull, I grant him that. Needs a louder whistle, though.',
      'Young Willy Pegg drops screws like a leaky sieve, poor lad. Hands shake whenever cards come up.'
     ]
    }
   },
   {
    id:'kerr',name:'Gideon Kerr',sex:'m',age:42,trade:'blacksmith',
    looks:'broad shoulders, singed leather apron, soot streak across his forehead',temper:'gruff',
    day:[[6,'smithy','lights forge'],[12,'well','drinks'],[13,'smithy','forges bolts'],[21,'house2']],
    home:'house2',
    trade:{sells:{bar:85,tools:75,wedge:48},buys:{ore:32,wood:18,soapstone:450}},
    lines:{
     hello:[
      'Stand clear of the quench tub. Last man who leaned there went home with boiled shins.',
      'Rudder pintles, chain plates, keel bolts. If it’s iron and gets wet, I beat it into shape.',
      'Wait till noon passes before you ask a subtle question. Brennan’s whistle shakes the rafters.'
     ],
     again:[
      'Need iron drawn or a chisel dressed? Lay it on the horn.',
      'Still got all ten fingers? Then you’re doing better than half the loggers off the road.'
     ],
     evening:['Fire’s banked. If your axle broke at dusk, it’s staying broke till six.'],
     rain:['Rain on hot roof tin is fine. Rain down the flue is not.'],
     winter:['Cold iron cracks if you look at it crossways. I keep the hearth bright all day.'],
     known:['Good steel for a steady customer. Tell me what broke and don’t lie about how.'],
     trouble:[
      'You’re standing three feet from a hot poker. Think about your next move.',
      'Get out of my forge before I shoe you like a mule.'
     ],
     about:[
      'One of these nights I’m climbing up with a hacksaw and silencing Toby Brennan’s brass nuisance.',
      'Willy Pegg was hanging round my scrap bin after dark Tuesday. Boy’s hiding something.'
     ]
    }
   },
   {
    id:'morrow',name:'Clara Morrow',sex:'f',age:58,trade:'chandler',
    looks:'steel spectacles, crisp dark apron, key ring heavy enough to anchor a skiff',temper:'sharp',
    day:[[7,'chandlery','sweeps steps'],[9,'chandlery','keeps store'],[19,'inn','sups'],[22,'chandlery']],
    home:'chandlery',
    trade:{sells:{oil:42,cloth:46,food:22,grain:20,ink:90,whitefish:58},buys:{fish:18,furs:60,berries:44,sugar:34}},
    lines:{
     hello:[
      'Lamp oil’s by the door, mail’s behind the glass, and credit’s buried out back under a stump.',
      'If you’re shipping letters east, seal them twice. The South Bay packet leaks like a basket.',
      'Come in and wipe the cedar bark off your soles. I just swept.'
     ],
     again:[
      'Forgot half your list again, didn’t you? Everybody does.',
      'Mail’s sorted. Nothing for you yet, unless you’re answering to three names.'
     ],
     evening:['One more customer and I’m turning the wick down. Speak up.'],
     rain:['Canvas and oilskin move fast on a day like this. Take a look at the shelf.'],
     winter:['Winter mail comes by dog sleigh if the lake freezes clean, and late if it doesn’t.'],
     known:['I saved a clean tin of beacon oil under the counter in case you dropped by.'],
     trouble:[
      'Put that away right now. My husband left me a duck gun under this counter and it still fires.',
      'Trouble in the post office gets your name sent straight to the magistrate in North Bay.'
     ],
     about:[
      'Hector Goss puts twice as much cream in his chowder when lake captains are in port.',
      'Orville Finch measures every shingle he buys off me with that little brass caliper.'
     ]
    }
   },
   {
    id:'goss',name:'Hector Goss',sex:'m',age:46,trade:'innkeeper',
    looks:'rolled shirtsleeves, flour on his waistcoat, friendly crooked nose',temper:'wry',
    day:[[6,'inn','stokes range'],[12,'inn','serves noon'],[18,'inn','pours'],[23,'inn']],
    home:'inn',
    trade:{sells:{chowder:85,sprucebeer:36,bannock:48,oatcakes:72},buys:{fish:20,meat:72,berries:42,sugar:35}},
    lines:{
     hello:[
      'Chowder’s hot, beds are flat, and the roof only drips over the table reserved for lawyers.',
      'Pull up a stool. Nobody leaves Cedar Slip hungry unless they’ve insulted Mairi’s ledger.',
      'The spruce beer’s cold from the icehouse. Fair warning, last week’s batch has a kick.'
     ],
     again:[
      'Back for another bowl? I’ll skim the extra whitefish off the top for you.',
      'Your usual bench is clear, if you don’t mind the cat claiming the warm end.'
     ],
     evening:['Best hour at the Slipway Arms. Nobody’s hammering ribs and everybody’s lying about pike.'],
     rain:['Wet coats on the pegs by the stove, please. Floor’s slick enough already.'],
     winter:['When the snow packs against the shutters, we burn birch and play euchre till midnight.'],
     known:['Sit down, friend. First mug’s poured before you even clear the sill.'],
     trouble:[
      'Not in my taproom! Take that brawling out to the gravel before you bust a chair.',
      'Easy now. I’ve bounced shantymen twice your weight into the snow.'
     ],
     about:[
      'Mikko and Jean-Luc have been waiting on a shaft bearing so long I’m about to charge them rent.',
      'Bessy Calder hears every word whispered on the jetty from her attic window.'
     ]
    }
   },
   {
    id:'pierre',name:'Pierre Ducharme',sex:'m',age:39,trade:'caulker',
    looks:'tar-stained thumbs, knitted tuque pushed back, caulking iron in his sash',temper:'patient',
    day:[[7,'hull-crib','drives oakum'],[13,'yard','boils pitch'],[18,'inn','plays cards'],[22,'cabin1']],
    home:'cabin1',
    lines:{
     hello:[
      'Listen to the mallet. A tight seam rings like a church bell. A loose one sounds like wet wool.',
      'Pine tar never leaves your hands, friend. Even my soap smells like a drydock.',
      'Good cedar swells in the lake and hugs the cotton. Bad cedar just laughs at you.'
     ],
     again:[
      'Three more strakes on the port side and she won’t leak a thimble all summer.',
      'Careful of the pitch kettle. It’s hotter than it looks.'
     ],
     evening:['My wrist knows when six o’clock strikes better than Toby’s watch.'],
     rain:['You can’t pay hot pitch into a wet seam. Gives me an excuse to drink Hector’s soup.'],
     winter:['In winter I braid hemp and wait for spring thaw to crack the old hulls open again.'],
     known:['Ah, you walk quiet on the shavings. Most folk kick my oakum straight into the dirt.'],
     trouble:[
      'Hey! Keep that mess away from the tar pot unless you want the whole cove burning.',
      'No need for that here. Put it down before someone gets hurt.'
     ],
     about:[
      'Willy Pegg borrowed my chisel Monday night and left brass filings on the bevel. Funny thing for a wood chisel.',
      'Lachlan acts hard, but he’s been checking that boy’s ribs every morning so he doesn’t spoil a plank.'
     ]
    }
   },
   {
    id:'toby_app',name:'Willy Pegg',sex:'m',age:18,trade:'apprentice',
    looks:'lanky, oversized canvas apron, smudge of lampblack on one cheek',temper:'nervous',
    day:[[6,'yard','sweeps shavings'],[11,'hull-crib','fetches nails'],[17,'jetty','skips stones'],[21,'cabin1']],
    home:'cabin1',
    lines:{
     hello:[
      'I didn’t drop the copper rivets! Well, only six of them, and I found four.',
      'Mr. Haldane says if I plane one more bevel crooked I’m sanding oars till Christmas.',
      'You’re not from the steamer company, are you? Just asking.'
     ],
     again:[
      'Everything’s fine here. Just sorting brass screws by size.',
      'Did Mr. Kerr say anything about me? I was only looking for a bent file.'
     ],
     evening:['Glad the workday’s over. My arms feel like wet rope.'],
     rain:['I’ve got to haul all the dry cedar inside before Mairi spots a damp board.'],
     winter:['Cold in the loft at night, even with two blankets and my coat over top.'],
     known:['Thanks for not laughing when I tripped over the sawhorse. Nobody else lets it drop.'],
     trouble:[
      'Hey, leave me alone! I haven’t got two pennies on me!',
      'Don’t hit me! I’m just the apprentice!'
     ],
     about:[
      'That slick fellow in the velvet coat cleaned me out at cribbage on the jetty last week.',
      'Pierre’s the only one here who actually shows me how to hold a chisel without shouting.'
     ]
    }
   },
   {
    id:'bess',name:'Bessy Calder',sex:'f',age:62,trade:'landlady',
    looks:'silver bun, knitted shawl pinned with a shell brooch, sharp blue eyes',temper:'gossipy',
    day:[[7,'house2','hangs wash'],[10,'well','chats'],[15,'chandlery','buys tea'],[21,'house2']],
    home:'house2',
    lines:{
     hello:[
      'You’re new to the cove. Don’t tell me your name yet, let me guess which boat brought you.',
      'I remember when this landing was three stumps and a salt barrel. Now look at the noise.',
      'If you’re looking for a clean room, my attic’s quiet except when Brennan pulls that awful cord.'
     ],
     again:[
      'Heard the steamer’s delayed at Callander again. Never trust a timetable with coal involved.',
      'Still poking round the yard? People around here have secrets under every plank.'
     ],
     evening:['Lanterns look pretty on the water once the hammering stops.'],
     rain:['My knees told me this storm was coming yesterday at breakfast.'],
     winter:['Half the men go to the shanties in November and leave us women to run the cove in peace.'],
     known:['Always glad to see a polite face. Sit on the bench if you want the real news of the south shore.'],
     trouble:[
      'Shame on you, waving iron in front of decent folk!',
      'March yourself right back up the road before I call Gideon Kerr!'
     ],
     about:[
      'Saw young Willy sneaking down to the water with a wrapped parcel after dark on Tuesday.',
      'Lachlan and Mairi argue like magpies, but neither one would trade the other for a gold mine.'
     ]
    }
   },
   {
    id:'scaler',name:'Orville Finch',sex:'m',age:51,trade:'timber scaler',
    looks:'tall wool hat, boxwood rule in hand, spectacles perched low on his nose',temper:'fussy',
    day:[[7,'jetty','scales logs'],[12,'inn','eats lunch'],[14,'yard','checks timber'],[21,'cabin2']],
    home:'cabin2',
    lines:{
     hello:[
      'Sixteen feet four inches is not sixteen feet six. Tell that to the men cutting along the Tarn road.',
      'Every knot in a pine board is a small argument waiting to happen.',
      'Step aside a hair, please. You’re standing directly on my chalk mark.'
     ],
     again:[
      'I’ve measured four hundred board feet since breakfast and found three honest logs.',
      'If you see a clean stick of hard maple in the bush, tell Mairi before the mills grab it.'
     ],
     evening:['I refuse to read a rule by candlelight. That’s how mistakes enter the ledger.'],
     rain:['Wet chalk runs like tears. Hopeless afternoon for honest measurement.'],
     winter:['Winter scaling’s cleanest. Frozen logs sit still on the skidway.'],
     known:['At last, somebody who doesn’t kick the lumber pile while I’m counting.'],
     trouble:[
      'Kindly take your disorderly conduct out of the timber yard!',
      'I’m reporting this disturbance in my weekly tally!'
     ],
     about:[
      'Those Kestrel brothers up the road cut good cedar, if they’d stop fighting long enough to sharpen a blade.',
      'Gideon Kerr’s iron is true to the eighth of an inch. A comfort to work with.'
     ]
    }
   },
   {
    id:'finn_deck',name:'Mikko Ranta',sex:'m',age:31,trade:'deckhand',
    looks:'thick wool jersey, fair stubble, whittling knife always busy',temper:'blunt',
    day:[[7,'jetty','watches channel'],[11,'smithy','checks bearing'],[16,'inn','whittles'],[22,'inn']],
    home:'inn',
    lines:{
     hello:[
      'Tug broke her shaft off Goose Island. Now I sit here carving tiny boats while Kerr heats iron.',
      'Lake looks flat today. Don’t trust it past two o’clock.',
      'Good pine in this cove. Soft under a knife.'
     ],
     again:[
      'Bearing’s still not bored. Looks like another bowl of Hector’s chowder.',
      'You sailing east? Watch the shoals west of Callander Bay.'
     ],
     evening:['Quiet bay when the wind drops. Reminds me of home, minus the mosquitoes.'],
     rain:['Rain keeps the flies down. I’ll take wet wool over blackflies any week.'],
     winter:['When Nipissing freezes, I swing a crosscut north of Rookhaven. Same cold, drier boots.'],
     known:['You know your way round water. Good to talk to somebody who doesn’t call a bow the pointy end.'],
     trouble:[
      'Bad idea, friend. Deckhands carry heavier wrenches than you.',
      'Back off. I’m not getting bruised while waiting for a bearing.'
     ],
     about:[
      'Jean-Luc talks enough for both of us. Good stoker, though, never lets steam fall in a blow.',
      'Toby Brennan knows boilers inside out, even if he deafens the gulls every noon.'
     ]
    }
   },
   {
    id:'jean_deck',name:'Jean-Luc Pelletier',sex:'m',age:27,trade:'stoker',
    looks:'coal-smudged grin, red kerchief, rolled flannel sleeves',temper:'cheerful',
    day:[[8,'inn','drinks coffee'],[11,'jetty','fishes'],[15,'hull-crib','chats'],[22,'inn']],
    home:'inn',
    lines:{
     hello:[
      'Three days ashore with pay still running! If Kerr takes till Friday I’m buying a concertina.',
      'Give me dry tamarack over poplar any day. Poplar just hisses and makes you shovel twice.',
      'Caught two perch off the slipway before breakfast. Hector traded them for bannock.'
     ],
     again:[
      'Still stranded, still smiling. Have you tried the blueberry grunt yet?',
      'Mikko’s carved six little tugs already. One more day and we’ll have a whole fleet.'
     ],
     evening:['Stars come out sharp over the south shore. Almost makes me forget the boiler room.'],
     rain:['Better wet on the porch than sweating beside a firebox in July!'],
     winter:['I follow the ice to the timber camps. Keeps the shovel warm.'],
     known:['Hey, my favourite traveller! Tell me the road east isn’t as muddy as they say.'],
     trouble:[
      'Whoa, easy there! Put that down before you spoil a fine afternoon!',
      'Don’t start a fight with a stoker, friend. I lift forty pounds of coal all day.'
     ],
     about:[
      'Those woodcutters over at Cordwood Cove stack the best dry maple on the lake.',
      'Willy Pegg looks ready to jump out of his boots whenever somebody says "brass."'
     ]
    }
   }
  ],
  finds:[
   {id:'rivet-tin',x:4,z:20,y:.7,label:'Check the copper rivet tin',text:'Under a layer of cedar curls sit three spare boat pins and a folded silver coin.',give:{gold:4,peg:3}},
   {id:'slipway-bottle',x:-6,z:38,y:.4,label:'Inspect the wedged oil flask',text:'A tin oiler caught between two cribbing timbers, still half full of clean beacon oil.',give:{oil:2}}
  ],
  jobs:[
   {
    id:'cedar-slip.boiler-brass',giver:'lachlan',title:'The Missing Steam-Gauge',kind:'mystery',
    offer:'Someone walked off with the brass steam-gauge and whistle valve for the Lady of Tarn last night. Check my worktable by the hull and talk to Willy and Pierre before I nail the whole yard shut.',
    ask:'Look into the stolen gauge',
    steps:[
     {do:'find',at:'cedar-slip',x:2,z:-1,label:'Inspect the rifled toolbox',text:'Fresh brass filings glint beside a borrowed wood chisel, and a scrap of velvet ribbon is caught on the latch.',log:'Brass filings and a scrap of velvet ribbon on Lachlan’s bench.'},
     {do:'ask',who:'cedar-slip.pierre',text:'That’s my half-inch chisel! Willy borrowed it Tuesday evening. Boy’s been pale ever since he lost at cribbage to a slick card-shark off the steamer.',log:'Pierre says Willy borrowed the chisel after losing at cribbage.'},
     {do:'ask',who:'cedar-slip.toby_app',text:'Please don’t tell Mr. Haldane! That card-shark threatened to break my ribs if I didn’t pay eight dollars by Wednesday. I hid the gauge in the icehouse sawdust, I swear I couldn’t go through with giving it up!',log:'Willy confesses he hid the gauge in the icehouse sawdust out of fear.'},
     {do:'find',at:'cedar-slip',x:-23,z:19,label:'Dig into the icehouse sawdust',text:'Wrapped in a clean oilskin rag under the sawdust lies Lachlan’s brass steam-gauge and whistle valve, without a scratch on it.',log:'Recovered the brass steam-gauge intact from the icehouse.'},
     {do:'choose',text:'You have the gauge back. What do you tell Lachlan Haldane?',options:[
      {say:'Tell Lachlan the whole truth about Willy and the card-shark.',then:[{do:'ask',who:'cedar-slip.lachlan',text:'Willy took it to pay a card debt? Fool boy. Still, he kept it clean in the sawdust. I’ll dock his wages a month and box his ears, not sack him. Here’s your full fee.',log:'Told Lachlan the truth; he docked Willy’s pay instead of sacking him.'}],end:'willy-confessed'},
      {say:'Claim you found it dropped behind the icehouse and pay off Willy’s silence with a stern word.',then:[{do:'ask',who:'cedar-slip.lachlan',text:'Rolled behind the icehouse? Huh. Funny way for a four-pound brass valve to roll uphill. Still, she’s back whole, so I won’t pry. Take your coin.',log:'Covered for Willy and returned the gauge without ruining the boy.'}],end:'willy-spared'}
     ]}
    ],
    reward:{gold:28,oil:2,peg:4},
    after:'She’s bolted right where she belongs now. When Toby blows the whistle next week, the whole bay will know the Lady of Tarn is nearly ready.',
    changes:{prop:'whistle-fitted'}
   },
   {
    id:'cedar-slip.bay-run',giver:'brennan',title:'Beat the Noon Whistle',kind:'race',
    offer:'Think your boat or your legs can outrun an old lake packet? Set off from my jetty right now and touch the Goose Island shore at 15240, -1140 inside four minutes, and I’ll buy your supper in gold!',
    ask:'Take Toby’s Goose Island wager',
    steps:[
     {do:'reach',x:15240,z:-1140,r:40,within:240,log:'Make the run across the open water to Goose Island Landing inside four minutes.'}
    ],
    reward:{gold:32,sprucebeer:2,chowder:1},
    after:'Four minutes flat! By thunder, you’ve got more steam in you than the old Inter-Ocean on dry tamarack!'
   },
   {
    id:'cedar-slip.oakum-fetch',giver:'mairi',title:'Gum and Canvas for the Transom',kind:'delivery',
    offer:'Pierre is three seams shy of finishing the transom and we’re clean out of spruce gum and caulking cloth. Bring me three spruce gum and two cloth and I’ll pay well above port rates.',
    ask:'Fetch caulking gum and cloth',
    steps:[
     {do:'bring',good:'gum',n:3,to:'cedar-slip.mairi',text:'Clean pale gum, barely a spruce needle in it. Pierre will actually smile.',log:'Delivered three spruce gum to Mairi Haldane.'},
     {do:'bring',good:'cloth',n:2,to:'cedar-slip.mairi',text:'Good tight weave. That seals the stern before the autumn gales.',log:'Delivered two cloth to Mairi Haldane.'}
    ],
    reward:{gold:24,oatcakes:2},
    after:'Transom’s sealed and my ledger balances to the penny. Come back anytime you’ve got dry stores.'
   }
  ]
 },

 {
  id:'claybank',size:'village',kind:'Clay-belt farm village',on:'road',
  name:'Claybank',x:14460,z:-14600,yaw:0,r:48,
  text:'Heavy blue clay that swallows a wagon wheel to the hub in April and grows oats shoulder-high by August. A twenty-foot iron bell tripod stands on the green beside the cedar cheese press.',
  buildings:[
   {id:'dairy',type:'barn',x:0,z:-14,a:0,name:'Claybank Cheese & Press',paint:0x8c3b2b,seed:21,open:true},
   {id:'store',type:'store',x:-16,z:8,a:.25,name:'MacLeod Dry Goods & Post',paint:0x4e5d4a,seed:22,open:true},
   {id:'smithy',type:'smithy',x:17,z:8,a:-.25,name:'Bouchard Wheelwright',paint:0x574c44,seed:23,open:true},
   {id:'school',type:'school',x:-22,z:-12,a:.35,name:'Section 4 School',paint:0x7c6a51,seed:24,open:true},
   {id:'chapel',type:'chapel',x:24,z:-12,a:-.35,name:'Claybank Union Chapel',paint:0xa09786,seed:25,open:false},
   {id:'barn2',type:'barn',x:28,z:18,a:-.6,paint:0x7a3428,seed:26,open:false},
   {id:'house1',type:'house',x:-28,z:18,a:.6,paint:0x6d6253,seed:27,open:false},
   {id:'house2',type:'house',x:-12,z:-27,a:.1,paint:0x7b6d5a,seed:28,open:false},
   {id:'house3',type:'house',x:14,z:-27,a:-.1,paint:0x606b65,seed:29,open:false},
   {id:'cellar',type:'cellar',x:12,z:-5,a:0,paint:0x5d574f,seed:30,open:false}
  ],
  props:[
   {id:'bell-tripod',type:'sign',x:0,z:4,a:0},
   {id:'weighbridge-mended',type:'cart',x:9,z:16,a:-.2},
   {id:'well',type:'well',x:-6,z:1,a:0},
   {type:'trough',x:12,z:12,a:0},
   {type:'hitch',x:-11,z:14,a:.2},
   {type:'fence',x:22,z:25,a:-.3},
   {type:'fence',x:-22,z:25,a:.3},
   {type:'garden',x:-22,z:-22,a:0},
   {type:'beehives',x:22,z:-24,a:.2},
   {type:'scarecrow',x:-26,z:-24,a:.4},
   {type:'washing',x:-18,z:-27,a:.1},
   {type:'woodpile',x:19,z:-20,a:-.2},
   {type:'barrels',x:-5,z:-9,a:0},
   {type:'crates',x:-11,z:10,a:.2},
   {type:'sledge',x:22,z:12,a:-.4},
   {type:'bench',x:-3,z:7,a:0},
   {type:'bench',x:4,z:7,a:0},
   {type:'lantern',x:-2,z:24,a:0},
   {type:'lantern',x:-13,z:12,a:0},
   {type:'lantern',x:13,z:12,a:0},
   {type:'pump',x:4,z:-8,a:0}
  ],
  paths:[
   [0,-24,0,80,2.2],
   [-24,8,24,8,1.6],
   [-20,-10,22,-10,1.4]
  ],
  beasts:[
   {kind:'cow',x:26,z:27,n:3},
   {kind:'horse',x:15,z:15,n:2},
   {kind:'pig',x:-25,z:26,n:2},
   {kind:'hen',x:5,z:-18,n:6},
   {kind:'dog',x:-2,z:5,n:1}
  ],
  people:[
   {
    id:'hamish',name:'Hamish MacLeod',sex:'m',age:57,trade:'reeve and cheesemaker',
    looks:'red-cheeked, heavy wool vest, white curd-stain on both cuffs',temper:'blunt',
    day:[[6,'dairy','presses curds'],[11,'bell-tripod','watches road'],[17,'store','checks books'],[22,'house2']],
    home:'house2',
    lines:{
     hello:[
      'Scraped the blue clay off your heels yet? Good. You’re standing on the finest oat ground north of the lake.',
      'See that iron bell on the green? I ring it every morning a lumber clerk owes this parish for winter hay.',
      'Forty pounds to a cheddar wheel, waxed twice, and not a mouse in Nipissing can chew through.'
     ],
     again:[
      'Back from the road? Tell me if you saw a timber sleigh heading this way with actual money.',
      'Curds are setting sweet today. Better luck with the milk than with the wolves.'
     ],
     evening:['Cows are in the barn and the press screws are tight. Quietest hour on the clay belt.'],
     rain:['Two inches of rain turns this road into axle glue. Stay in the ruts or stay here.'],
     winter:['Come January the clay freezes like iron and we haul sixty tons of hay straight over the snow.'],
     known:['Always room at my porch for a neighbour who keeps a promise.'],
     trouble:[
      'Put that down before I ring the big bell and bring twelve pitchforks onto the green!',
      'Not on Claybank ground! Take your roughness back past the concession line.'
     ],
     about:[
      'Harold Vance down at Boomhead still owes three families here for February hay. Stiff collar and a soft pencil.',
      'Remi Bouchard could rebuild a coach wheel in the dark if somebody brought him decent steel.'
     ]
    }
   },
   {
    id:'celine',name:'Céline Gagnon',sex:'f',age:44,trade:'hay broker',
    looks:'brown riding coat, three pocket ledgers tied with twine, dark braids',temper:'shrewd',
    day:[[7,'house3','checks tallies'],[9,'bell-tripod','meets teamsters'],[15,'store','posts orders'],[21,'house3']],
    home:'house3',
    trade:{sells:{grain:18,food:20,oatcakes:68,peasoup:56},buys:{wood:22,furs:65,hide:160}},
    lines:{
     hello:[
      'Two tons of timothy and forty bushels of oats, weighed dry. No wet bales on my ticket.',
      'Every shanty camp on the north shore eats what this clay grows. Pity the clerks forget that come spring.',
      'If you’re hauling south, I’ve got grain sacks priced to move.'
     ],
     again:[
      'Prices haven’t dropped since Tuesday, and neither has the mud.',
      'Heard the navvies east of here are hungry for oats. Good news for my third notebook.'
     ],
     evening:['Done with tallying for today. Even a broker needs a bowl of pea soup.'],
     rain:['Tarps over the hay stacks! Rain in a fresh bale will heat up and burn a barn down.'],
     winter:['Winter is payday on the sled roads. Six teams a day past my gate.'],
     known:['You’ve got a straight back and honest weights. I’ll give you my best grain quote.'],
     trouble:[
      'Keep your hands off my scale and your iron in your coat.',
      'Try robbing a hay broker and see how fast the teamsters lock the gate.'
     ],
     about:[
      'Hamish rings that bell loud enough to curdle milk, but it does make the contractors nervous.',
      'Gordy and Émile have been fighting over that bent ploughshare since snowmelt.'
     ]
    }
   },
   {
    id:'bouchard',name:'Remi Bouchard',sex:'m',age:48,trade:'wheelwright',
    looks:'grey moustache, wood-shavings in his hair, heavy spoke-shave in hand',temper:'weary',
    day:[[6,'smithy','heats tires'],[12,'well','washes soot'],[13,'smithy','sets spokes'],[21,'house1']],
    home:'house1',
    trade:{sells:{bar:82,peg:16,tools:72,wedge:46},buys:{ore:34,maple:255,wood:20}},
    lines:{
     hello:[
      'Claybank mud pulls iron tires straight off wooden felloes like boots off a drunk.',
      'Don’t lean on that wagon axle. It’s held together with hope and two birch pegs.',
      'Bring me hard maple for hubs and steel for tires and I’ll keep half the township rolling.'
     ],
     again:[
      'Another cracked wheel? No? Then you’re the first caller today with good news.',
      'Weighbridge cart’s still lame. Haven’t had a spare billet all week.'
     ],
     evening:['Arms ache from shrinking iron tires. Bed sounds sweeter than music.'],
     rain:['More rain means three broken tongues by tomorrow noon. Good for trade, bad for my back.'],
     winter:['I switch from wagon wheels to iron sleigh runners in November. Same sweat, colder floor.'],
     known:['Good to see you. Your wheels still running true?'],
     trouble:[
      'Drop that before I swing a hickory wheel-spoke across your knuckles!',
      'Get out of my yard! I’ve got enough broken things to mend.'
     ],
     about:[
      'Nathaniel Pike walked in here complaining about mud on his town boots. I offered to shoe him too.',
      'Danny Ross is a good boy, just moves faster than his own thoughts.'
     ]
    }
   },
   {
    id:'edith',name:'Edith Pritchard',sex:'f',age:29,trade:'schoolteacher',
    looks:'starched white collar, chalk dust on her sleeve, brass handbell',temper:'crisp',
    day:[[7,'house2','marks slates'],[8,'school','teaches'],[16,'store','gets chalk'],[21,'house2']],
    home:'house2',
    lines:{
     hello:[
      'Nineteen scholars, four grades, one stove, and thirty-eight muddy boots in the cloakroom.',
      'If you’ve come to sell encyclopedias, the trustees spent the whole fund on roof shingles.',
      'Speak clearly, please. Half my pupils still think Lake Nipissing drains into the Atlantic.'
     ],
     again:[
      'We’re on long division today. Pray for all of us.',
      'If you spot Danny Ross chasing a pig past the window again, kindly turn him north.'
     ],
     evening:['Slates wiped, stove banked, and silence at last. What a mercy.'],
     rain:['Half the farm boys stay home when the creek rises, and the other half track the creek indoors.'],
     winter:['In February I sit the youngest row three feet from the stove so their ink doesn’t freeze.'],
     known:['Always pleasant to meet someone who reads a notice before asking what it says.'],
     trouble:[
      'Put that away immediately! There are children in this yard!',
      'March straight back to the road before I fetch the reeve!'
     ],
     about:[
      'Flora Campbell tells the children stories about clearing stumps with oxen. They listen better to her than to me.',
      'Agnes keeps the cleanest inkwell in the district.'
     ]
    }
   },
   {
    id:'agnes',name:'Agnes MacLeod',sex:'f',age:53,trade:'storekeeper',
    looks:'plaid apron, silver spectacles on a ribbon, ledger open on the counter',temper:'tart',
    day:[[7,'store','opens shutters'],[12,'store','sorts post'],[18,'house2','cooks'],[22,'house2']],
    home:'house2',
    trade:{sells:{cloth:44,sugar:36,bannock:44,poultice:42,salve:46,ink:88},buys:{berries:42,yarrow:38,willow:36,furs:62}},
    lines:{
     hello:[
      'Salt’s in the barrel, calico’s on the top shelf, and gossip is free if you buy a pound of tea.',
      'Wipe your boots on the scraper. Hamish tracks enough blue clay in here for three households.',
      'Need poultice or spruce salve? Half the road crews come in here with split knuckles.'
     ],
     again:[
      'Back so soon? Did you forget the salt or did Hamish send you for twine?',
      'Postbag went out at nine. Next one leaves when the teamster sobers up.'
     ],
     evening:['Shutters go up at dusk. Buy what you need before I bolt the door.'],
     rain:['Good day to stay under a dry tin roof and mend a coat.'],
     winter:['We stack flour barrels to the ceiling before December. Nobody starves in Claybank.'],
     known:['Here’s a customer who counts their change once and leaves me in peace.'],
     trouble:[
      'Put that iron down! I’ve chased bigger bears than you off my back stoop with a broom.',
      'Touch one bolt of cloth and I’ll have every farmer on this road on your neck.'
     ],
     about:[
      'Marta Korhonen’s meat pies put half the inns on the lake to shame.',
      'The McIvors west along the road are good folk, though that young Callum has railway fever.'
     ]
    }
   },
   {
    id:'flora',name:'Flora Campbell',sex:'f',age:76,trade:'elder',
    looks:'knitted bonnet, carved ash walking stick, bright amused eyes',temper:'wry',
    day:[[8,'house1','sits on porch'],[11,'bell-tripod','watches village'],[15,'dairy','visits'],[20,'house1']],
    home:'house1',
    lines:{
     hello:[
      'When we walked in here from Parry Sound, there wasn’t a road wide enough for a wheelbarrow.',
      'Young folk gripe about the clay. I tell them clay holds water and holds roots, same as a stubborn Scot.',
      'Sit a minute. You’re walking like you’ve got a fire under your coat.'
     ],
     again:[
      'Still in one piece? Good. Wolves haven’t got you yet.',
      'My ash stick has outlasted two governors and four wagon tongues.'
     ],
     evening:['Dew settles fast on the flats. Time for old bones to get near the chimney.'],
     rain:['Listen to it drum. Means the oats will stand tall next month.'],
     winter:['Cold doesn’t bother me half as much as fools who leave the barn door ajar.'],
     known:['There’s my favourite wanderer. Bring me news from the south shore when you get back.'],
     trouble:[
      'Don’t wave that at an old woman. I’ve stared down lynx with nothing but a frying pan.',
      'Shame on you! Put that nonsense away.'
     ],
     about:[
      'Hamish thinks he invented that dinner bell. We used to bang a sawblade with a bolt.',
      'Margot turns a finer cheese than anyone north of Orillia.'
     ]
    }
   },
   {
    id:'gord',name:'Gordy McAllister',sex:'m',age:34,trade:'farmhand',
    looks:'mud-caked overalls, straw hat with a torn brim, scowl',temper:'stubborn',
    day:[[6,'barn2','milks cows'],[11,'smithy','argues'],[16,'well','waters team'],[21,'house1']],
    home:'house1',
    lines:{
     hello:[
      'You lend a man a straight iron ploughshare and he brings it back shaped like a horseshoe.',
      'Émile claims there’s a boulder in his north furrow that moves at night. Likely story.',
      'Tell Bouchard I was here before the drover if you step inside.'
     ],
     again:[
      'Still bent, still waiting on the forge. That’s farming on the clay belt.',
      'Keep clear of the ditch east of here, she’s deep enough to hide a calf.'
     ],
     evening:['Chores done, supper waiting, and the ploughshare’s still crooked.'],
     rain:['Can’t harrow in mud like soup. Guess I’ll fix fence rails instead.'],
     winter:['Come winter we haul cordwood out of the swamp while the ice holds the sleds.'],
     known:['You’re alright. At least you return what you borrow.'],
     trouble:[
      'Pick a fight with me and you’ll eat blue clay till Tuesday!',
      'Back off! I’ve been pulling stumps since six and I’m in a mood!'
     ],
     about:[
      'Émile Tremblay talks fast enough to sell ice in February, don’t believe a word about that boulder.',
      'Timber wolves came right up to our back rail last night. Lost a heifer last month.'
     ]
    }
   },
   {
    id:'emile',name:'Émile Tremblay',sex:'m',age:36,trade:'farmhand',
    looks:'checkered flannel, grin under a dark cap, clay up to his knees',temper:'cheeky',
    day:[[6,'barn2','feeds stock'],[11,'bell-tripod','teases Gordy'],[16,'store','buys tobacco'],[21,'house3']],
    home:'house3',
    lines:{
     hello:[
      'If Gordy told you I bent his plough on purpose, ask him why he bought iron soft as cheese!',
      'Northern Ontario grows two crops without planting: mosquitoes and granite rocks.',
      'Lovely flat country up here, eh? Just don’t drop your watch in the ditch.'
     ],
     again:[
      'Gordy still steaming? Good, keeps him warm in the wind.',
      'If you’re heading down toward Boomhead, tell those clerks our hay isn’t free.'
     ],
     evening:['Supper smells like tourtière. Marta’s the real mayor of this village.'],
     rain:['Mud’s up to the dog’s belly. Only the ducks are smiling today.'],
     winter:['Give me frost and sleigh bells over April mud any year.'],
     known:['Hey, friend! You’re the one who didn’t take Gordy’s side. Smart move.'],
     trouble:[
      'Whoa, calm down! Take that iron somewhere else before we all get muddy!',
      'Hey! Easy with that!'
     ],
     about:[
      'Gordy’s a good neighbour once his blood cools. Helped me raise my hayloft in two days.',
      'Céline Gagnon knows the weight of a wagonload just by listening to the springs groan.'
     ]
    }
   },
   {
    id:'margot',name:'Margot Lavoie',sex:'f',age:41,trade:'dairymaid',
    looks:'white kerchief tied tight, rosy forearms, wooden butter paddle in hand',temper:'cheerful',
    day:[[5,'dairy','skims cream'],[10,'cellar','turns cheese'],[15,'dairy','churns'],[21,'house3']],
    home:'house3',
    trade:{sells:{bannock:42,grunt:58,berries:40},buys:{sugar:34,grain:18,wood:18}},
    lines:{
     hello:[
      'Fresh bannock off the griddle and blueberries from the ridge! Mind the milk cans by the door.',
      'Sixty gallons of morning milk go into one big wheel, and every drop has to be spotless.',
      'Want a taste of blueberry grunt? Best cure for a long walk on the Rook road.'
     ],
     again:[
      'Churn’s singing nicely today. Butter came in twenty minutes flat.',
      'Tell Hamish the curing cellar needs two more cedar shelves before July.'
     ],
     evening:['Cellar’s cool and every wheel’s turned. I can finally untie my apron.'],
     rain:['Cows don’t mind a soft rain, and the clover comes up twice as sweet after.'],
     winter:['In winter we salt butter in firkins and ship it out on the sleighs.'],
     known:['Saved a warm corner of bannock for you! Eat it before the barn cat spots it.'],
     trouble:[
      'Out of my dairy with that! You’ll sour the whole morning’s milk!',
      'Leave off before I swing this butter paddle!'
     ],
     about:[
      'Danny Ross let the spotted sow into the turnip patch again. That pig is smarter than the sheriff.',
      'Edith Pritchard works harder than any three farmers, and never once raises her voice.'
     ]
    }
   },
   {
    id:'drover',name:'Nathaniel Pike',sex:'m',age:50,trade:'cattle buyer',
    looks:'polished city coat splattered with mud, silver watch fob, riding crop',temper:'smooth',
    day:[[8,'store','drinks coffee'],[10,'barn2','inspects steers'],[15,'bell-tripod','haggles'],[21,'house2']],
    home:'house2',
    lines:{
     hello:[
      'Good morning! Fine beef in this parish, if one can reach the barn without losing a boot.',
      'I buy fat steers for the Sturgeon Falls butcher and pay cash on the nail. Mostly.',
      'Tell me, is the road west toward Rookhaven dried out yet? My tailor is weeping.'
     ],
     again:[
      'Hard bargainers up here. Hamish wants Montreal prices for a steer that’s still chewing clover.',
      'If you pass my drovers camped west of here, tell them not to let the brindle bull loose.'
     ],
     evening:['A glass of spruce beer and a dry hearth, that’s all a travelling buyer asks.'],
     rain:['This clay is a personal insult to good leather.'],
     winter:['Frozen roads are the only civilised way to inspect northern livestock.'],
     known:['Ah, a traveller of taste. Perhaps you can persuade MacLeod that my offer is generous.'],
     trouble:[
      'Now hold on! There is no call for violence between gentlemen!',
      'Step back! My drovers aren’t far down the road!'
     ],
     about:[
      'The McIvor family west along Salt-Rook raise the cleanest heifers in the whole district.',
      'Céline Gagnon nearly talked me into buying three tons of hay I don’t even have a barn for.'
     ]
    }
   },
   {
    id:'danny',name:'Danny Ross',sex:'m',age:14,trade:'chore boy',
    looks:'freckles, bare knees, rope looped over one shoulder, out of breath',temper:'breathless',
    day:[[6,'barn2','chases pig'],[9,'school','sits fidgeting'],[15,'well','hauls water'],[20,'house1']],
    home:'house1',
    lines:{
     hello:[
      'Did a spotted sow run past here? She lifted the turnip cellar latch with her snout again!',
      'Miss Pritchard says I’ve got to copy twelve spelling words if I’m late one more time.',
      'Wait till you see the weighbridge when Remi gets it fixed. You can weigh a whole ox on it!'
     ],
     again:[
      'Caught her by the clover patch, then she bolted under the wagon!',
      'You seen any wolves up on the ridge? Pa says they took a calf last Thursday.'
     ],
     evening:['Ma’s calling for kindling. Gotta run!'],
     rain:['Best puddles on the whole road are right in front of the smithy!'],
     winter:['Snowbanks get higher than the chapel windows! We tunnel right through them.'],
     known:['Hey, you’re the one who didn’t tattle on me to Miss Pritchard!'],
     trouble:[
      'Whoa! Don’t hurt me, I’m just catching a pig!',
      'Mr. MacLeod! Help!'
     ],
     about:[
      'Callum McIvor down the road says he’s running off to grade track for the railway. Bet his gran catches him.',
      'Marta gives me a crust of pie whenever I split her stovewood straight.'
     ]
    }
   },
   {
    id:'marta',name:'Marta Korhonen',sex:'f',age:61,trade:'retired camp cook',
    looks:'broad apron, iron skillet in hand, silver hair braided tight',temper:'warm',
    day:[[6,'house3','bakes pies'],[11,'dairy','trades milk'],[16,'house3','stirs stew'],[21,'house3']],
    home:'house3',
    trade:{sells:{tourtiere:92,venison:78,stew:62,sprucebeer:34},buys:{meat:74,grain:19,berries:44,wood:18}},
    lines:{
     hello:[
      'Sit down before you fall down. Tourtière just came out of the oven and the crust is still singing.',
      'Twenty winters I cooked for eighty timber cutters on the Ottawa. Feeding one village is a holiday.',
      'No whistling at my table, and eat the carrots too.'
     ],
     again:[
      'You look thinner than yesterday. Take a venison stew before you hit the bush.',
      'My niece Aino cooks down at Boomhead now. Fiercer than I ever was, and that’s saying something.'
     ],
     evening:['Kettle’s still warm on the back lid if you’ve come far in the dark.'],
     rain:['Rainy days were made for hot pea soup and dry wool socks.'],
     winter:['Bring me a saddle of venison in January and I’ll keep you fed till maple thaw.'],
     known:['Ah, good appetite! I kept a thick slice of pie under the cloth for you.'],
     trouble:[
      'Wave that in my doorway and I’ll brain you with a cast-iron griddle!',
      'Shoo! Take your bad temper down the road!'
     ],
     about:[
      'Aino Salonen down at Boomhead learned her bread from me, though she puts more pepper in the pork.',
      'Hamish MacLeod pretends to be gruff, then sneaks my oatcakes to the schoolkids.'
     ]
    }
   }
  ],
  finds:[
   {id:'curd-crock',x:-4,z:-17,y:.8,label:'Check the stoneware crock',text:'Tucked behind the cheese shelves is a waxed cloth parcel of bannock and two silver pieces.',give:{gold:3,bannock:1}},
   {id:'school-slate',x:-19,z:-10,y:.9,label:'Peek under the cloakroom bench',text:'A forgotten bottle of school ink and a clean linen handkerchief.',give:{ink:1,cloth:1}}
  ],
  jobs:[
   {
    id:'claybank.baron-debt',giver:'hamish',title:'The Unpaid Hay Tally',kind:'mystery',
    offer:'Three farms here hauled forty tons of winter hay south for the timber depot at Boomhead, and the clerk Harold Vance sent back a short chit claiming half the loads were rotten. Check the forged chit nailed by my dairy door, then ride down to Boomhead and face him.',
    ask:'Investigate the hay debt',
    steps:[
     {do:'find',at:'claybank',x:3,z:-10,label:'Read the disputed hay tally',text:'The ink on "20 tons spoiled" is fresher and darker than the teamster’s original signature, and stamped with Boomhead office wax.',log:'The hay tally was altered after delivery with Boomhead office ink.'},
     {do:'ask',who:'boomhead.oscar',text:'Keep your voice low. Harold Vance altered three North Shore tallies to cover a shortfall in his own pork ledger. The hay arrived dry as tinder. I’ve got the real scale-book right here.',log:'Oscar Lindholm confirms the hay was dry and Vance cooked the books.'},
     {do:'ask',who:'boomhead.harold',text:'Now see here! A clerk’s tally is final! If I pay full silver out of the safe today, the baron will have my coat. Look, I can give you timber vouchers worth half now, or you can ruin me in front of Fergus.',log:'Harold Vance admits the short-count and begs for a quiet deal.'},
     {do:'choose',text:'How do you settle Claybank’s hay debt with Harold Vance?',options:[
      {say:'Demand every dollar in full silver and show Oscar’s scale-book to Fergus.',then:[{do:'ask',who:'claybank.hamish',text:'Every silver dollar, plus interest? Ha! Let me ring that bell twice! You’ve got backbone, friend. The whole clay belt owes you a supper.',log:'Collected the full silver debt for Claybank.'}],end:'paid-full'},
      {say:'Accept timber credit plus half silver so Vance keeps his job and Claybank gets free lumber.',then:[{do:'ask',who:'claybank.hamish',text:'Half cash and free white pine for the barn roofs? Not what I’d have done, I’d have hung him by his paper collar, but Agnes says it’s practical. Take your pay.',log:'Brokered a silver-and-timber settlement for Claybank.'}],end:'timber-split'}
     ]}
    ],
    reward:{gold:36,tourtiere:2},
    after:'That bell stays quiet for a week at last. Honest farmers ought to get honest tallies.'
   },
   {
    id:'claybank.wolves-pasture',giver:'hamish',title:'Wolves on the North Rail',kind:'hunt',
    offer:'A bold pack of timber wolves has been sneaking down off the granite ridge north of Claybank at dusk. Took Gordy’s best yearling last Thursday. Go up into the bush north of here and clear out two of them before they raid the dairy yard.',
    ask:'Hunt the wolves north of Claybank',
    steps:[
     {do:'hunt',animal:'wolf',n:2,x:14400,z:-15450,r:220,log:'Track and hunt two timber wolves on the ridge north of Claybank.'}
    ],
    reward:{gold:30,venison:2,pelt:1},
    after:'Two less shadows along the fence line. The cows will actually walk out past the gate tomorrow morning.'
   },
   {
    id:'claybank.wheel-iron',giver:'bouchard',title:'Iron for the Weighbridge',kind:'build',
    offer:'The iron beam on the village hay weighbridge cracked clean through when Pike’s team backed onto it crooked. Bring me two steel billets and four wooden pins, then help me bolt the bed frame back square.',
    ask:'Repair the Claybank weighbridge',
    steps:[
     {do:'mend',good:{bar:2,peg:4},at:'claybank',x:9,z:16,label:'Bolt the weighbridge frame',text:'You drive the four hard pins home and clamp Remi’s hot steel straps across the cracked oak beam. The deck settles dead level.',log:'Mended the Claybank hay weighbridge with billets and pins.'}
    ],
    reward:{gold:26,tools:1,oatcakes:2},
    after:'Level as a spirit bubble! Now nobody can argue over whether a wagonload weighs a ton or a ton and a half.',
    changes:{prop:'weighbridge-mended'}
   }
  ]
 },

 {
  id:'boomhead',size:'village',kind:'River-drivers’ depot',on:'road',
  name:'Boomhead',x:24495,z:12420,yaw:2.63,r:46,
  text:'Calked boots have chewed every porch step to splinters. Above the cookhouse door hangs a twelve-foot pine board chalked with this spring’s log tallies, broken jams and barrels of pork owed.',
  buildings:[
   {id:'cookhouse',type:'cookhouse',x:0,z:-12,a:0,name:'Boomhead Cookhouse',paint:0x6e4730,seed:31,open:true},
   {id:'depot',type:'depot',x:16,z:4,a:-.35,name:'South River Timber Office',paint:0x4b5752,seed:32,open:true},
   {id:'bunkhouse',type:'bunkhouse',x:-16,z:4,a:.35,name:'Drivers’ Bunkhouse',paint:0x65523d,seed:33,open:true},
   {id:'smithy',type:'smithy',x:-18,z:-16,a:.5,name:'Peavey & Chain Forge',paint:0x4a433e,seed:34,open:true},
   {id:'stable',type:'stable',x:22,z:-16,a:-.5,paint:0x6e4d37,seed:35,open:false},
   {id:'icehouse',type:'icehouse',x:14,z:-27,a:-.15,paint:0x6e6a62,seed:36,open:false},
   {id:'boathouse',type:'boathouse',x:-2,z:20,a:0,name:'Pointer Shed',paint:0x594b3b,seed:37,open:false},
   {id:'cabin1',type:'cabin',x:-26,z:18,a:.65,paint:0x6b5642,seed:38,open:false},
   {id:'cabin2',type:'cabin',x:26,z:18,a:-.65,paint:0x5a4c3d,seed:39,open:false},
   {id:'lookout',type:'lookout',x:-28,z:-2,a:.8,paint:0x6b5c49,seed:40,open:false}
  ],
  props:[
   {id:'chute-gantry',type:'sawhorse',x:0,z:4,a:0},
   {id:'boom-chained',type:'barrels',x:10,z:16,a:.2},
   {id:'well',type:'well',x:-6,z:-5,a:0},
   {type:'fire',x:5,z:-4,a:0},
   {type:'woodpile',x:-10,z:-14,a:.2},
   {type:'woodpile',x:18,z:14,a:-.3},
   {type:'crates',x:12,z:8,a:-.2},
   {type:'sledge',x:21,z:-8,a:-.5},
   {type:'cart',x:16,z:-9,a:-.2},
   {type:'trough',x:17,z:-18,a:-.3},
   {type:'hitch',x:12,z:-18,a:-.3},
   {type:'grindstone',x:-13,z:-13,a:.4},
   {type:'bench',x:-11,z:9,a:.3},
   {type:'bench',x:11,z:1,a:-.3},
   {type:'table',x:4,z:-8,a:0},
   {type:'washing',x:-22,z:12,a:.5},
   {type:'sign',x:4,z:34,a:0},
   {type:'lantern',x:-3,z:28,a:0},
   {type:'lantern',x:0,z:-8,a:0},
   {type:'lantern',x:12,z:5,a:0},
   {type:'canoe',x:-9,z:23,a:.3}
  ],
  paths:[
   [0,-24,0,44,2.2],
   [0,44,-10,152,2],
   [-22,4,22,4,1.6],
   [-18,-12,20,-12,1.4]
  ],
  beasts:[
   {kind:'horse',x:20,z:-21,n:3},
   {kind:'ox',x:24,z:-10,n:2},
   {kind:'dog',x:-3,z:-9,n:1},
   {kind:'hen',x:24,z:24,n:4}
  ],
  people:[
   {
    id:'fergus',name:'Fergus McRae',sex:'m',age:53,trade:'river boss',
    looks:'iron-grey beard, wool shirt buttoned to the throat, peavey leaned by his hip',temper:'fierce',
    day:[[5,'chute-gantry','sets shifts'],[10,'depot','reads tallies'],[16,'lookout','watches bay'],[22,'cabin1']],
    home:'cabin1',
    lines:{
     hello:[
      'If you’re looking for soft work, turn around and walk back to Callander. This is a driving depot.',
      'Forty thousand white pine sticks coming down the South River this spring, and every one stamped with our iron.',
      'Keep your boots off the boom chains unless you know how to jump when a key-log shifts.'
     ],
     again:[
      'Still standing upright? Good. Half the greenhorns from Montreal last two hours on wet bark.',
      'South Bay’s choppy today. Good wind for the tugs, bad wind for loose booms.'
     ],
     evening:['Drive’s tied off for the dark. Even a pine log deserves to rest till dawn.'],
     rain:['Rain fills the creeks and floats the rear logs. Let it pour till Tuesday.'],
     winter:['Winter is cutting and hauling. Spring is when you find out who lied about the ice.'],
     known:['You don’t flinch when things get loud. Come see me anytime there’s rough work on the river.'],
     trouble:[
      'Start trouble in my yard and I’ll introduce your ribs to a maple peavey!',
      'Drop that right now! Forty river-drivers are eating twenty feet behind me!'
     ],
     about:[
      'Somebody’s been cutting branded logs loose out of our South Bay pocket at night. Catch them and I’ll pay silver.',
      'Harold Vance keeps the office tidy, though I’d trust him further if he’d ever held a cant-hook.'
     ]
    }
   },
   {
    id:'aino',name:'Aino Salonen',sex:'f',age:46,trade:'camp cook',
    looks:'strong forearms, linen apron, big iron ladle that doubles as a gavel',temper:'stern',
    day:[[4,'cookhouse','lights ovens'],[11,'cookhouse','ladles soup'],[17,'cookhouse','bakes bread'],[21,'cabin2']],
    home:'cabin2',
    trade:{sells:{peasoup:54,venison:76,bearstew:95,bannock:40,sprucebeer:32},buys:{meat:78,grain:22,fish:22,berries:46}},
    lines:{
     hello:[
      'No talking at my bench while there’s soup in the bowls. Eat fast and wipe your chin.',
      'My tea will float a horseshoe and wake a dead ox. Pour yourself a mug if your hands are clean.',
      'If you brought game meat or grain, set it by the back door before Tommy trips over it.'
     ],
     again:[
      'Back for seconds? Good. Skinny travellers make my cookhouse look stingy.',
      'Tell Fergus if he sends four more drivers without notice I’m boiling his hat.'
     ],
     evening:['Bread dough’s rising for four in the morning. Shut the door behind you, don’t let the draft in.'],
     rain:['Wet drivers eat twice as much pork. Better put another kettle on.'],
     winter:['Frost outside, forty men inside, and the stove glowing cherry red. Best time to bake.'],
     known:['You eat clean and bring good meat. Take an extra slab of bannock for your pocket.'],
     trouble:[
      'Get that weapon out of my cookhouse before I pour boiling bean-water down your collar!',
      'Not one step closer to my stove!'
     ],
     about:[
      'My aunt Marta up in Claybank taught me to bake, though she’s gone soft since leaving the shanties.',
      'Young Tommy keeps sneaking calked boots under his bunk. If he loses a toe on a jam I’m boxing his ears.'
     ]
    }
   },
   {
    id:'harold',name:'Harold Vance',sex:'m',age:33,trade:'company clerk',
    looks:'stiff paper collar, spectacles, ink-stained cuffs, nervous posture',temper:'prim',
    day:[[8,'depot','opens safe'],[12,'cookhouse','eats fast'],[13,'depot','writes bills'],[21,'cabin2']],
    home:'cabin2',
    trade:{sells:{ink:86,cloth:48,oil:44,wood:22},buys:{furs:58,leather:170,sugar:34}},
    lines:{
     hello:[
      'All timber vouchers require two signatures and a dry stamp. Kindly do not lean on the blotter.',
      'Head office in Ottawa expects every cord of hay and every barrel of pork accounted to the farthing.',
      'Do you have business with the South River Timber Office, or are you merely tracking sawdust?'
     ],
     again:[
      'My ledgers are completely in order. There is no need to peer over the counter.',
      'If you’ve come from Claybank, tell Mr. MacLeod my correspondence is already in the post.'
     ],
     evening:['The safe is locked at six sharp. Not even the river boss gets a penny after dusk.'],
     rain:['Damp weather swells the ledger pages and ruins good nibs. Most disagreeable.'],
     winter:['I prefer winter. The ink freezes, certainly, but at least the flies are dead.'],
     known:['Ah, you again. Please keep any remarks about northern accounting strictly private.'],
     trouble:[
      'Help! Guards! Fergus! Someone is threatening a company officer!',
      'Stay back! The safe doesn’t hold half what people gossip it does!'
     ],
     about:[
      'Oscar Lindholm scribbles in his private pocketbook all day. Very irregular behaviour for a scaler.',
      'That bell in Claybank is a public nuisance. I can practically hear it across the lake.'
     ]
    }
   },
   {
    id:'shamus',name:'Shamus Doyle',sex:'m',age:49,trade:'peavey smith',
    looks:'red beard streaked with ash, heavy leather gauntlets, squinting grin',temper:'dry',
    day:[[6,'smithy','stokes coals'],[12,'cookhouse','eats'],[13,'smithy','forges hooks'],[21,'bunkhouse']],
    home:'bunkhouse',
    trade:{sells:{bar:84,wedge:44,tools:74},buys:{ore:35,wood:18,stone:24}},
    lines:{
     hello:[
      'I forge peavey hooks, boom dogs and chain links. Half the drivers use them to pry boulders and blame my temper.',
      'Hear that ring? Good Swedish iron. Bend that on a white pine and I’ll eat your mitten.',
      'Mind the hot spikes by the door. Pete stepped on one yesterday and jumped six feet.'
     ],
     again:[
      'Need a wedge dressed or a chain link welded? Drop it by the hearth.',
      'Iron’s honest. Hit it hard while it’s bright and it does what you tell it.'
     ],
     evening:['Bellows are resting. Come back after sunrise if you want sparks.'],
     rain:['Steam hissing off the roof beats dust in the throat any afternoon.'],
     winter:['Cold weather keeps me close to the coals. Best job in the whole depot come January.'],
     known:['Good to see a hand that knows the right end of a wedge.'],
     trouble:[
      'Step into my forge with trouble and you’ll leave with a brand on your britches!',
      'Put it down, lad. I swing an eight-pound sledge for a living.'
     ],
     about:[
      'Red-Headed Pete claims he can ride a twenty-inch spruce through Chapman’s Chute. Henri’s already spending his winnings.',
      'Silas checks every winch bolt twice since that alligator cable took his hat.'
     ]
    }
   },
   {
    id:'redpete',name:'Pete Sullivan',sex:'m',age:38,trade:'river driver',
    looks:'fiery red hair, trousers stagged off at the calf, calked boots',temper:'cocky',
    day:[[6,'chute-gantry','sorts logs'],[12,'cookhouse','wolfs beans'],[15,'boathouse','sharpens spikes'],[22,'bunkhouse']],
    home:'bunkhouse',
    lines:{
     hello:[
      'Put two dollars on the table and I’ll spin a wet cedar stick faster than a mill saw!',
      'Left three markers down toward South Bay just to prove I beat Henri’s crew by an hour. Go find them if you doubt me.',
      'Nothing feels finer than a whitewater chute under thirty iron calks.'
     ],
     again:[
      'Did you find my tripod of broken peaveys down the road yet? Every word chalked on them is gospel.',
      'Henri’s jealous because I stay dry above the knees and he swims like a sack of nails.'
     ],
     evening:['Time for a tune on the jaw-harp and a dry pair of socks over the stove.'],
     rain:['When you stand in river water up to your belt all morning, rain’s just a rumour.'],
     winter:['Winter’s boring. You just chop trees and wait for April to turn them loose.'],
     known:['Ha! Here’s somebody who’d actually stay upright on a rolling log!'],
     trouble:[
      'Oh, you want a dance with calked boots? Let’s step into the mud!',
      'Drop that before I roll you like a spruce butt!'
     ],
     about:[
      'Henri Bélanger acts cool, then bets his whole week’s tobacco on me falling in.',
      'Fergus McRae broke a jam on the French River single-handed in eighty-six. Nobody argues with him twice.'
     ]
    }
   },
   {
    id:'henri',name:'Henri Bélanger',sex:'m',age:35,trade:'river driver',
    looks:'dark wool cap, crooked grin, scarred knuckles, tobacco pouch on his belt',temper:'sardonic',
    day:[[6,'chute-gantry','poles logs'],[12,'cookhouse','eats'],[15,'boathouse','patches pointer'],[22,'bunkhouse']],
    home:'bunkhouse',
    lines:{
     hello:[
      'Every time Pete Sullivan makes a boast, my winter tobacco fund gets a little heavier.',
      'A pointer boat will ride waves that sink a barge, provided nobody sneezes sideways.',
      'Watch the porch planks. Our boots turn pine into shredded wheat by June.'
     ],
     again:[
      'Pete tell you about his famous wager trail? Half his clues are probably washed halfway to Callander.',
      'Need a pointer handled in rough water, ask Walt or me. Not the clerk.'
     ],
     evening:['Quiet dusk in the yard. Even Pete runs out of stories eventually.'],
     rain:['Rain washes the pitch off the oars. Small mercies.'],
     winter:['Come November I’m swinging an axe up near Birch Hollow. Less swimming, more beans.'],
     known:['Good day, friend. Put five cents on Pete soaking his breeches tomorrow and we’ll both dine well.'],
     trouble:[
      'Put that away before the whole bunkhouse empties out on you.',
      'Wrong yard to pick a fight in, stranger.'
     ],
     about:[
      'Brigid charges triple if you leave pine gum in a shirt pocket. Worth every penny not to boil it myself.',
      'Aino’s pea soup could patch a leaking hull and still taste better than hotel fare.'
     ]
    }
   },
   {
    id:'oscar',name:'Oscar Lindholm',sex:'m',age:44,trade:'timber scaler',
    looks:'quiet grey eyes, brass caliper in his breast pocket, neat oilskin notebook',temper:'quiet',
    day:[[6,'chute-gantry','stamps butts'],[12,'cookhouse','eats'],[14,'depot','files tallies'],[21,'cabin1']],
    home:'cabin1',
    lines:{
     hello:[
      'I stamp the timber and I write the true count in my own pocketbook. Paper doesn’t forget.',
      'White pine has a clean grain you can read from ten feet. Rot shows up in the butt ring first.',
      'Walk soft past the office window if you want to hear what’s really going on.'
     ],
     again:[
      'Four hundred logs scaled before noon. Every stick honest.',
      'North Shore farmers haul good dry hay. Deserve honest figures back.'
     ],
     evening:['I check my sums once by daylight and once by lamp. They always match.'],
     rain:['Oilskin keeps my book dry. Can’t say the same for my collar.'],
     winter:['Snow makes the skidways quiet. Good weather for counting straight.'],
     known:['I trust a quiet listener. If you need a true figure, ask me, not the office.'],
     trouble:[
      'Keep back. I don’t look for trouble, and I don’t run from it either.',
      'Put that away before Fergus sees it.'
     ],
     about:[
      'Harold Vance gets sweaty whenever somebody asks to compare his hay book with the gate tallies.',
      'Barney treats the skidding horses better than the company treats the clerks.'
     ]
    }
   },
   {
    id:'brigid',name:'Brigid O’Shea',sex:'f',age:51,trade:'laundress',
    looks:'sleeves pinned above the elbow, lye-red hands, sharp Irish wit',temper:'tart',
    day:[[7,'well','hauls wash'],[10,'cabin1','boils shirts'],[16,'bunkhouse','returns bundles'],[21,'cabin1']],
    home:'cabin1',
    trade:{sells:{dressing:38,cloth:44,salve:46},buys:{wood:18,gum:50,berries:40}},
    lines:{
     hello:[
      'Two cents a shirt, four cents for pine pitch, and six if I find a live frog in the pocket again.',
      'If you’ve got clean bandages to buy, mine are boiled twice and dried in pine wind.',
      'Don’t brush past my wash line with muddy breeches unless you want a wet sheet over your head.'
     ],
     again:[
      'Back again? At least your coat doesn’t smell like a wet sled dog.',
      'Found three brass buttons and a bent fork in Pete’s trousers this morning. Keeping the fork.'
     ],
     evening:['Last kettle’s emptied. My elbows feel like rusted hinges.'],
     rain:['Just hung fourteen wool shirts and the sky opens! Story of my life.'],
     winter:['Shirts freeze stiff as shingles on the line. You can stand them in the corner like soldiers.'],
     known:['Here’s a tidy soul! I’ll give you my cleanest linen dressing without the pitch tax.'],
     trouble:[
      'Wave that near my wash kettle and I’ll introduce you to a heavy wooden beetle!',
      'Get along with you, ruffian!'
     ],
     about:[
      'Aino and I run this whole depot, though we let Fergus think his loud voice does it.',
      'Young Tommy brings me dry birch bark for the fire without even being asked. Good lad.'
     ]
    }
   },
   {
    id:'barney',name:'Barney Quinn',sex:'m',age:64,trade:'stableman',
    looks:'bow-legged, soft felt hat, straw stuck in his wool scarf',temper:'gentle',
    day:[[5,'stable','feeds horses'],[10,'well','waters team'],[14,'stable','mends harness'],[21,'stable']],
    home:'stable',
    lines:{
     hello:[
      'Easy now, step quiet round the chestnut mare. She kicks loud talkers and smiles at everybody else.',
      'A good skidding team will pull a two-ton log through snow up to their chests if you grease the collars right.',
      'Horses know a nervous teamster by the smell of his mittens before he even touches the lines.'
     ],
     again:[
      'Evening oats are measured and the harness leather’s oiled. Nothing better.',
      'If you’re riding north to Claybank, tell Remi Bouchard his hames still fit like silk.'
     ],
     evening:['Stable’s the warmest room in Boomhead once the wind swings off South Bay.'],
     rain:['Blankets on the team before they chill. Men forget, horses remember.'],
     winter:['Frost on their noses like little white beards. Proud beasts in January.'],
     known:['The mare dropped her ears forward when you walked up. That’s a finer reference than any letter.'],
     trouble:[
      'Whoa! Keep that iron away from my horses! They’ll bolt right through the wall!',
      'Take your fight somewhere the beasts can’t hear it!'
     ],
     about:[
      'Claybank hay is the sweetest on the lake. My horses won’t touch the sour swamp grass from down south.',
      'Walt Sayers moves at the same calm speed as an ox, which is why he never wrecks a barge.'
     ]
    }
   },
   {
    id:'tommy',name:'Tommy Breen',sex:'m',age:16,trade:'cookee',
    looks:'smudged apron, wild brown hair, iron dinner triangle hanging from his belt',temper:'eager',
    day:[[5,'well','hauls water'],[8,'cookhouse','peels spuds'],[14,'chute-gantry','watches drivers'],[21,'bunkhouse']],
    home:'bunkhouse',
    lines:{
     hello:[
      'Aino hid my calked boots again, just because I practised log-rolling on the horse trough!',
      'One more season peeling potatoes and Fergus promised I can pole the rear boom!',
      'If you hear me bang this triangle, get out of the doorway or forty drivers will flatten you.'
     ],
     again:[
      'Filled twelve water buckets since sunup. Arms are getting thick as fence posts.',
      'Did you see Red-Headed Pete jump clear over the pointer gunwale? I’m learning that next.'
     ],
     evening:['Dishes scrubbed, stovewood stacked, and my boots are still missing.'],
     rain:['Mud makes the steps slick as butter. Nearly spilled a whole pan of biscuits!'],
     winter:['In winter I drive the water-tank sleigh to ice the logging tracks at four in the morning.'],
     known:['Hey! Think you could tell Fergus I’m steady enough for a peavey?'],
     trouble:[
      'Hey! Leave off! Aino’s right behind that door with a hot skillet!',
      'Help! Trouble in the yard!'
     ],
     about:[
      'Brigid slips me maple sugar when I haul extra wood for her copper kettle.',
      'Silas showed me how an alligator tug crawls over dry land on oak runners. Pure magic!'
     ]
    }
   },
   {
    id:'walt',name:'Walt Sayers',sex:'m',age:58,trade:'barge pilot',
    looks:'weathered oilskin vest, slow grey eyes, clay pipe unlit in his teeth',temper:'slow',
    day:[[7,'boathouse','checks scow'],[11,'chute-gantry','loads freight'],[16,'cookhouse','drinks tea'],[21,'cabin2']],
    home:'cabin2',
    lines:{
     hello:[
      'No use hurrying on South Bay. Lake’s been there ten thousand years and she’ll wait till Tuesday.',
      'Flat scow draws eighteen inches loaded with pork barrels. Rides every sandbar like a duck.',
      'Wind’s coming round from the west. Good day to cross toward Callander Bay.'
     ],
     again:[
      'Still here, still unhurried. Cargo goes aboard when the rope’s dry.',
      'Watch the shoal markers off the South River mouth. Half of them shifted in the spring flood.'
     ],
     evening:['Water goes glassy just before dark. Best hour to steer by the tree line.'],
     rain:['Oilskin sheds rain fine. Just keep the matches in a corked bottle.'],
     winter:['Scow sits upside down on skids till May, and I catch up on my sleep.'],
     known:['Steady pace gets you across the lake drier than a fast one. You’ve figured that out.'],
     trouble:[
      'Now why go getting excited? Put that down before somebody trips over a mooring line.',
      'Slow down there, friend. Nothing worth bleeding over in a timber yard.'
     ],
     about:[
      'The ferry crew over across the border on South Bay are good folk, always keep the lantern trimmed.',
      'Silas still jumps whenever a hawser creaks loud.'
     ]
    }
   },
   {
    id:'silas',name:'Silas Grigg',sex:'m',age:41,trade:'tug fireman',
    looks:'wool cap pulled low, missing top of one ear, brass oilcan in his pocket',temper:'grumpy',
    day:[[7,'boathouse','oils winch'],[12,'cookhouse','eats'],[14,'smithy','checks chain'],[21,'bunkhouse']],
    home:'bunkhouse',
    lines:{
     hello:[
      'Never stand in the bight of a steel warping cable. Took my hat clean off on the French River in ninety-two.',
      'Give an alligator tug two thousand feet of wire and an oak runner and she’ll climb a hill like a goat.',
      'These young drivers think steam winches run on wishful thinking. They run on grease and checked bolts.'
     ],
     again:[
      'Checked every pin on the gantry twice today. Found one cracked. Always do.',
      'If you see an abandoned warping winch down by the bay shore, don’t touch the frayed cable barehanded.'
     ],
     evening:['Winch pawls locked, boiler cold. Only time I sleep without hearing wire sing.'],
     rain:['Rust never sleeps on a steel cable. Pass the tallow pot.'],
     winter:['Overhauling steam valves in a cold shed is honest misery, and somebody has to do it.'],
     known:['You actually look where the ropes lie before stepping. Rare sense in these parts.'],
     trouble:[
      'Step off! I’ve dodged snapping half-inch wire, you don’t scare me a bit!',
      'Put that away before I drop a boom-chain across your shins!'
     ],
     about:[
      'Shamus Doyle’s chain links never parted on me once. Only smith south of North Bay I trust.',
      'Tommy’s got a quick eye for machinery, if Aino lets him near the winch shed.'
     ]
    }
   }
  ],
  finds:[
   {id:'tally-box',x:14,z:7,y:.8,label:'Check the company tally box',text:'Inside sit two brass marking wedges and four silver coins left as change for a teamster.',give:{gold:4,wedge:2}},
   {id:'bunk-tin',x:-14,z:6,y:.6,label:'Look under the bunkhouse bench',text:'A forgotten tin of spruce salve and a dry packet of pemmican.',give:{salve:1,pemmican:1}}
  ],
  jobs:[
   {
    id:'boomhead.jam-pirates',giver:'fergus',title:'Cutters on the South Bay Boom',kind:'bandits',
    offer:'Three nights running somebody has cut our boom-chains and floated branded white pine out into a hidden cove northwest of here. Look at the cut link down by our barrel stack, then head to the cove at 24350, 11450 and drive those river-rats off.',
    ask:'Drive off the timber thieves',
    steps:[
     {do:'find',at:'boomhead',x:10,z:16,label:'Inspect the cut boom-chain',text:'The heavy iron link was sawed half through with a cold chisel and snapped with a lever. Muddy boot tracks lead northwest toward the cove.',log:'Boom-chain was chiseled cleanly; tracks lead northwest to the cove.'},
     {do:'clear',x:24350,z:11450,n:4,grade:2,who:'the timber thieves',log:'Drive off the four timber thieves hiding in the cove northwest of Boomhead.'}
    ],
    reward:{gold:42,bar:2,venison:2},
    after:'That’ll keep our pine inside the boom till the tugs arrive! You earned every penny of that silver, and Shamus has welded a double link on the chain.',
    changes:{prop:'boom-chained'}
   },
   {
    id:'boomhead.river-mail-east',giver:'fergus',title:'The East-Border Drive Tally',kind:'delivery',
    offer:'Our spring drive tally has to cross east past the South River border into Region E before the Pinefast office closes the books. Take this sealed parcel east along the road to the South River crossing at 26500, 13600, drop it at the border post and come back to me.',
    ask:'Carry the drive tally east across the border',
    steps:[
     {do:'reach',x:26500,z:13600,r:24,log:'Cross east past x 26000 along the Pinefast road to the South River border post.'},
     {do:'ask',who:'boomhead.fergus',text:'Stamped and signed at the border post! Good timing. Now head office can’t dock our drivers a single day’s wages.',log:'Reported back to Fergus McRae with the border stamp.'}
    ],
    reward:{gold:34,sprucebeer:2,bannock:2},
    after:'Fast legs and dry paper. Next time the east-shore dispatch needs a runner, I’m calling you first.'
   },
   {
    id:'boomhead.cook-supplies',giver:'aino',title:'Before the Drivers Riot',kind:'delivery',
    offer:'Forty river-drivers come off the chute at noon and the larder is down to dry crackers and my temper. Bring me four game meat and four grain before they start chewing the porch rails.',
    ask:'Restock Aino’s cookhouse',
    steps:[
     {do:'bring',good:'meat',n:4,to:'boomhead.aino',text:'Good solid cuts. Into the stewpot before the smoke clears.',log:'Delivered four game meat to Aino Salonen.'},
     {do:'bring',good:'grain',n:4,to:'boomhead.aino',text:'Clean dry grain. Now I can bake twenty loaves before dusk.',log:'Delivered four grain to Aino Salonen.'}
    ],
    reward:{gold:28,bearstew:2,peasoup:2},
    after:'Every belly full and not one plate thrown. Take a pot of bear stew for the road.'
   }
  ]
 }
]

export default [...villages]
