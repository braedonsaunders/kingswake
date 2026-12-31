// Region D (east middle, x 8000 to 26000): south shore boatyards, north clay farms,
// South River driving depot, Goose & Manitou islands, bush camps and trail stops.
// Historical references in comments where real facts from docs/history.md are used.

import {mistHookCycle,mistHookHintText,MIST_X,MIST_Z} from '../mistHook.js'
import {STRIDER_ID,STRIDER_X,STRIDER_Z_MID,STRIDER_DECK_Y,STRIDER_CROWN_Y,STRIDER_SNAGS,chainStriderPose,chainStriderSnagAt} from '../chainStrider.js'

const villages=[
 {
  id:'cedar-slip',size:'village',kind:'Boatyard village',on:'shore',
  name:'Cedar Slip',x:9416,z:5270,yaw:2.09,r:58,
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
   {id:'hull-crib',type:'sawhorse',custom:'cedar-slip-hull',x:0,z:-2,a:.08},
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
   {type:'fire',x:-4,z:-22,a:0},
   {type:'barrels',x:-5,z:4,a:.2},
   {type:'crates',x:5,z:3,a:-.25},
   {type:'woodpile',x:-7,z:-1,a:.35},
   {type:'bench',x:6,z:1,a:-.3},
   {type:'sawhorse',x:-6,z:1,a:.2}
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
    id:'mairi',name:'Mairi Haldane',sex:'f',age:49,craft:'bookkeeper',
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
    id:'kerr',name:'Gideon Kerr',sex:'m',age:42,craft:'blacksmith',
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
    id:'morrow',name:'Clara Morrow',sex:'f',age:58,craft:'chandler',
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
    id:'goss',name:'Hector Goss',sex:'m',age:46,craft:'innkeeper',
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
    id:'willy',name:'Willy Pegg',sex:'m',age:18,trade:'apprentice',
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
    id:'mikko',name:'Mikko Ranta',sex:'m',age:31,trade:'deckhand',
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
    id:'jean-luc',name:'Jean-Luc Pelletier',sex:'m',age:27,trade:'stoker',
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
     {do:'ask',who:'cedar-slip.willy',text:'Please don’t tell Mr. Haldane! That card-shark threatened to break my ribs if I didn’t pay eight dollars by Wednesday. I hid the gauge in the icehouse sawdust, I swear I couldn’t go through with giving it up!',log:'Willy confesses he hid the gauge in the icehouse sawdust out of fear.'},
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
    offer:'Think your boat or your legs can outrun an old lake packet? Set off from my jetty right now and touch Duncan’s wharf on Goose Island, five and a half miles northeast across the bay, inside thirteen minutes, and I’ll buy your supper in gold!',
    ask:'Take Toby’s Goose Island wager',
    steps:[
     {do:'reach',x:15240,z:-1140,r:40,within:780,log:'Make the run across the open water to Goose Island Landing inside thirteen minutes.'}
    ],
    reward:{gold:32,sprucebeer:2,chowder:1},
    after:'Under thirteen minutes! By thunder, you’ve got more steam in you than the old Inter-Ocean on dry tamarack!'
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
   {id:'bell-tripod',type:'sign',custom:'claybank-bell',x:0,z:4,a:0},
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
   {type:'pump',x:4,z:-8,a:0},
   {type:'barrels',x:-6,z:12,a:.15},
   {type:'crates',x:6,z:11,a:-.2},
   {type:'woodpile',x:-8,z:17,a:.25},
   {type:'bench',x:-5,z:15,a:.15},
   {type:'trough',x:7,z:19,a:-.1},
   {type:'lantern',x:4,z:18,a:0}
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
    id:'hamish',name:'Dugald MacLeod',sex:'m',age:57,trade:'reeve and cheesemaker',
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
    id:'celine',name:'Céline Gagnon',sex:'f',age:44,craft:'hay broker',
    looks:'brown riding coat, three pocket ledgers tied with twine, dark braids',temper:'shrewd',
    day:[[7,'house3','checks tallies'],[9,'bell-tripod','meets teamsters'],[15,'store','posts orders'],[21,'house3']],
    home:'house3',
    trade:{sells:{grain:18,food:20,oatcakes:68,peasoup:56},buys:{wood:22,furs:65,hide:160}},
    lines:{
     hello:[
      'Two tons of timothy and forty bushels of oats, weighed bone-dry! No wet bales on my scale ticket, pas question!',
      'Every shanty camp on the north shore eats what this clay grows, câlisse! Pity the clerks forget come April.',
      'Hauling south, mon vieux? I’ve got clean grain sacks priced to move right now.'
     ],
     again:[
      'Prices didn’t drop since Tuesday, mon ami. And the mud on the north road, tabarnac, she didn’t either!',
      'Heard the navvies east of here are hungry for oats. Good news for my third ledger book, eh!'
     ],
     evening:['Done tallying for today, close the light. Even a hay broker deserves a hot bowl of pea soup.'],
     rain:['Tarps over the hay stacks, vite! Rain inside a fresh bale heats up and burns a whole barn down, ostie!'],
     winter:['Winter is payday on the sled roads when it makes cold! Six teams a day right past my gate!'],
     known:['You’ve got a straight back and honest weights. I’ll give you my best grain quote.'],
     trouble:[
      'Keep your hands off my scale and your iron in your coat, crisse!',
      'Try robbing a hay broker, tabarnac, and see how fast the teamsters lock the gate!'
     ],
     about:[
      'Dugald rings that bell loud enough to curdle milk, but it does make the contractors nervous.',
      'Gordy and Bastien have been fighting over that bent ploughshare since snowmelt.'
     ]
    }
   },
   {
    id:'bouchard',name:'Remi Bouchard',sex:'m',age:48,craft:'wheelwright',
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
    id:'agnes',name:'Agnes MacLeod',sex:'f',age:53,craft:'storekeeper',
    looks:'plaid apron, silver spectacles on a ribbon, ledger open on the counter',temper:'tart',
    day:[[7,'store','opens shutters'],[12,'store','sorts post'],[18,'house2','cooks'],[22,'house2']],
    home:'house2',
    trade:{sells:{cloth:44,sugar:36,bannock:44,poultice:42,salve:46,ink:88},buys:{berries:42,yarrow:38,willow:36,furs:62}},
    lines:{
     hello:[
      'Salt’s in the barrel, calico’s on the top shelf, and gossip is free if you buy a pound of tea.',
      'Wipe your boots on the scraper. Dugald tracks enough blue clay in here for three households.',
      'Need poultice or spruce salve? Half the road crews come in here with split knuckles.'
     ],
     again:[
      'Back so soon? Did you forget the salt or did Dugald send you for twine?',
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
      'Dugald thinks he invented that dinner bell. We used to bang a sawblade with a bolt.',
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
      'Bastien claims there’s a boulder in his north furrow that moves at night. Likely story.',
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
      'Bastien Desrosiers talks fast enough to sell ice in February, don’t believe a word about that boulder.',
      'Timber wolves came right up to our back rail last night. Lost a heifer last month.'
     ]
    }
   },
   {
    id:'emile',name:'Bastien Desrosiers',sex:'m',age:36,trade:'farmhand',
    looks:'checkered flannel, grin under a dark cap, clay up to his knees',temper:'cheeky',
    day:[[6,'barn2','feeds stock'],[11,'bell-tripod','teases Gordy'],[16,'store','buys tobacco'],[21,'house3']],
    home:'house3',
    lines:{
     hello:[
      'If Gordy told you I bent his plough on purpose, ask him why he bought iron soft as cheese, le niaiseux!',
      'Northern Ontario grows two crops without planting: maudits mosquitoes and maudites rocks.',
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
    id:'margot',name:'Margot Lavoie',sex:'f',age:41,craft:'dairymaid',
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
      'Tell Dugald the curing cellar needs two more cedar shelves before July.'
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
      'Hard bargainers up here. Dugald wants Montreal prices for a steer that’s still chewing clover.',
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
    id:'marta',name:'Marta Korhonen',sex:'f',age:61,craft:'retired camp cook',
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
      'Dugald MacLeod pretends to be gruff, then sneaks my oatcakes to the schoolkids.'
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
   {id:'boathouse',type:'boathouse',x:-13,z:20,a:.3,name:'Pointer Shed',paint:0x594b3b,seed:37,open:false},
   {id:'cabin1',type:'cabin',x:-26,z:18,a:.65,paint:0x6b5642,seed:38,open:false},
   {id:'cabin2',type:'cabin',x:26,z:18,a:-.65,paint:0x5a4c3d,seed:39,open:false},
   {id:'lookout',type:'lookout',x:-28,z:-2,a:.8,paint:0x6b5c49,seed:40,open:false}
  ],
  props:[
   {id:'chute-gantry',type:'sawhorse',custom:'boomhead-gantry',x:0,z:4,a:0},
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
   {type:'canoe',x:-9,z:23,a:.3},
   {type:'woodpile',x:-7,z:12,a:.2},
   {type:'barrels',x:7,z:13,a:-.15},
   {type:'crates',x:-6,z:16,a:.15},
   {type:'sawhorse',x:6,z:8,a:-.25},
   {type:'bench',x:6,z:18,a:-.2},
   {type:'lantern',x:4,z:17,a:0}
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
    id:'aino',name:'Aino Salonen',sex:'f',age:46,craft:'camp cook',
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
    id:'harold',name:'Harold Vance',sex:'m',age:33,craft:'company clerk',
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
    id:'shamus',name:'Shamus Doyle',sex:'m',age:49,craft:'peavey smith',
    looks:'red beard streaked with ash, heavy leather gauntlets, squinting grin',temper:'dry',
    day:[[6,'smithy','stokes coals'],[12,'cookhouse','eats'],[13,'smithy','forges hooks'],[21,'bunkhouse']],
    home:'bunkhouse',
    trade:{sells:{bar:84,wedge:44,tools:74},buys:{ore:35,wood:18,stone:24}},
    lines:{
     hello:[
      'I forge peavey hooks and boom chains. Half the drivers pry boulders with them and blame my temper.',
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
      'Left three markers down toward South Bay to prove I beat Henri’s crew by an hour. Go check yourself.',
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
      'Henri Bélanger acts calm as ice, then bets his whole week’s tobacco on me falling in.',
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
    id:'brigid',name:'Brigid O’Shea',sex:'f',age:51,craft:'laundress',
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
      'The ferry crew over at South Bay Ferry Landing are good folk, always keep the lantern trimmed.',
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
    offer:'Three nights running somebody has cut our boom-chains and floated branded white pine into a hidden cove just over half a mile north of here, beside Whirlpool Point where the river meets the bay. Check the cut link down by our barrel stack, then head north to that cove and drive those river-rats off.',
    ask:'Drive off the timber thieves',
    steps:[
     {do:'find',at:'boomhead',x:10,z:16,label:'Inspect the cut boom-chain',text:'The heavy iron link was sawed half through with a cold chisel and snapped with a lever. Muddy boot tracks lead north along the bank toward Whirlpool Point.',log:'Boom-chain was chiseled cleanly; tracks lead north toward the cove by Whirlpool Point.'},
     {do:'clear',x:24350,z:11450,n:4,grade:2,who:'the timber thieves',log:'Drive off the four timber thieves hiding in the cove just over half a mile north of Boomhead.'}
    ],
    reward:{gold:42,bar:2,venison:2},
    after:'That’ll keep our pine inside the boom till the tugs arrive! You earned every penny of that silver, and Shamus has welded a double link on the chain.',
    changes:{prop:'boom-chained'}
   },
   {
    id:'boomhead.river-mail-east',giver:'fergus',title:'The South Bay Drive Tally',kind:'delivery',
    offer:'Our spring drive tally has to reach Marcel Robitaille at South Bay Ferry Landing, three miles east along the shore road, before the Pinefast packet pulls off. Carry this sealed oilskin pouch to Marcel for his ferryman’s stamp and bring the receipt back to me.',
    ask:'Carry the drive tally east to South Bay Ferry Landing',
    steps:[
     {do:'carry',parcel:'Fergus McRae’s sealed drive tally',to:'south-bay-ferry.marcel',text:'Marcel wipes pine resin off his thumb, stamps the wax seal and hands back a signed slip. "Tell Fergus the packet takes it on to Pinefast at sundown."',log:'Delivered the drive tally to Marcel Robitaille at South Bay Ferry Landing.'},
     {do:'ask',who:'boomhead.fergus',text:'Stamped by Robitaille before the packet pulled out! Good timing. Now head office can’t dock our drivers a single day’s wages.',log:'Returned Marcel Robitaille’s receipt to Fergus McRae at Boomhead.'}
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

const clusters=[
 {
  id:'kestrel-mill',size:'cluster',kind:'Shingle and lath mill',on:'road',
  name:'Kestrel Mill',x:13455,z:5380,yaw:-2.82,r:28,
  text:'One cedar-shingle mill split straight down the middle by a family quarrel. Alistair painted his half of the gable red, Wallace painted his green, and neither brother will mend the drive belt that crosses the line.',
  buildings:[
   {id:'mill',type:'mill',x:0,z:-4,a:0,name:'Kestrel & Kestrel Mill',paint:0x7c3e2e,seed:41,open:true},
   {id:'redcab',type:'cabin',x:-14,z:6,a:.35,name:'Alistair’s Office',paint:0x82352a,seed:42,open:false},
   {id:'greencab',type:'cabin',x:14,z:6,a:-.35,name:'Wallace’s Office',paint:0x3f5e44,seed:43,open:false}
  ],
  props:[
   {id:'mill-mended',type:'sawhorse',x:0,z:7,a:0},
   {type:'woodpile',x:-10,z:-10,a:.2},
   {type:'woodpile',x:10,z:-10,a:-.2},
   {type:'cart',x:-8,z:14,a:.3},
   {type:'barrels',x:9,z:13,a:-.2},
   {type:'grindstone',x:-5,z:4,a:0},
   {type:'sign',x:0,z:22,a:0},
   {type:'lantern',x:3.5,z:3,a:0},
   {id:'well',type:'well',x:12,z:-2,a:0}
  ],
  paths:[
   [0,-10,3,64,1.8],
   [-13,6,13,6,1.3]
  ],
  beasts:[
   {kind:'dog',x:-3,z:9,n:1},
   {kind:'horse',x:-11,z:15,n:1}
  ],
  people:[
   {
    id:'alistair',name:'Alistair Kestrel',sex:'m',age:56,craft:'shingle sawyer',
    looks:'red flannel vest, sawdust in his eyebrows, clenched jaw',temper:'prickly',
    day:[[6,'mill','sorts cedar bolts'],[12,'redcab','eats alone'],[14,'mill-mended','glares east'],[21,'redcab']],
    home:'redcab',
    trade:{sells:{wood:20,peg:15},buys:{maple:245,tools:65}},
    lines:{
     hello:[
      'If you’re buying red-cedar shingles, step to the left window. The right window belongs to a mule.',
      'My father left us one saw frame and two ledgers. Should’ve left us two rivers instead.',
      'Drive belt parted right over the centre joist Tuesday. I’m not spending my own pins to turn Wallace’s pulley.'
     ],
     again:[
      'Wallace still painting his door brighter green? Man’s got more paint than sense.',
      'Good cedar splits clean with the grain. Unlike my brother.'
     ],
     evening:['Saw’s still, which means I can finally hear myself think instead of lath whining.'],
     rain:['Wet shingles weigh twice as much and smell twice as sweet.'],
     winter:['Come frost the creek freezes and we both have to sit inside glaring through two windows.'],
     known:['You know honest cedar when you see it. Buy on the red side and I’ll throw in two spare bundles.'],
     trouble:[
      'Start trouble here and I’ll set Wallace on you too! Only thing we still agree on.',
      'Get your iron off my sawdust pile!'
     ],
     about:[
      'Wallace saws pine lath so thin you can read a newspaper through it.',
      'Nora keeps both of us fed without taking a side. Smarter than the pair of us.'
     ]
    }
   },
   {
    id:'wallace',name:'Wallace Kestrel',sex:'m',age:53,craft:'lath sawyer',
    looks:'green wool cap, pencil behind both ears, folded arms',temper:'stubborn',
    day:[[6,'mill','stacks lath'],[12,'greencab','eats alone'],[14,'mill-mended','glares west'],[21,'greencab']],
    home:'greencab',
    trade:{sells:{wood:19,wedge:45},buys:{ore:30,oil:38}},
    lines:{
     hello:[
      'Step to the green side if you want straight pine lath. The red side only sells splinters and grudges.',
      'Alistair moved the water barrel four inches west last spring and claims the ground sloped. Likely story.',
      'Two days the main belt’s been slack because His Majesty won’t cut four pegs for the middle journal.'
     ],
     again:[
      'Still listening to Alistair’s tall tales? Don’t let him weigh your bundles with his left thumb.',
      'Need dry pine sticks for a roof frame? Right here, fair measure.'
     ],
     evening:['Quiet mill at dusk. Almost remember when we used to sing while tailing the saw.'],
     rain:['Roof leaks strictly on the red side. Providence has good aim.'],
     winter:['Winter hauling keeps the yard busy when the saw’s idle.'],
     known:['A sensible customer! At least somebody walks straight down the middle path without picking fights.'],
     trouble:[
      'Wave that at my mill and both Kestrels will come out swinging cant-hooks!',
      'Back off to the road before I ring the yard horn!'
     ],
     about:[
      'Alistair’s shingles are straight enough, I admit it privately. Don’t you dare repeat that.',
      'Young Roy does the work of three men and listens to twice as much bickering as he’s paid for.'
     ]
    }
   },
   {
    id:'nora',name:'Nora Kestrel',sex:'f',age:47,craft:'mill housekeeper',
    looks:'calm brown eyes, flour-dusted apron, tin teapot in hand',temper:'patient',
    day:[[6,'redcab','makes porridge'],[10,'well','hauls water'],[14,'greencab','mends coats'],[21,'redcab']],
    home:'redcab',
    trade:{sells:{bannock:42,peasoup:52},buys:{berries:40,sugar:34}},
    lines:{
     hello:[
      'Two grown brothers, fifty years old, and I have to pour tea into two identical pots so neither feels short.',
      'Have a bowl of pea soup before you go. Somebody ought to enjoy the peace out here.',
      'If you can get that belt mended without them throwing wrenches, I’ll bake you a whole tin of bannock.'
     ],
     again:[
      'They’re both secretly hoping you’ll fix the drive frame so neither has to blink first.',
      'Kettle’s always hot on the red stove till noon and the green stove after.'
     ],
     evening:['Dark settles the yard better than any lecture from me.'],
     rain:['Rain keeps them indoors, which cuts the shouting by half.'],
     winter:['In January they sit by the same stove and pretend they’re only warming their boots.'],
     known:['Bless you for stopping by. It’s a relief to hear a voice that isn’t arguing over sawdust.'],
     trouble:[
      'Put that away right now! I’ve enough hard heads in this clearing already!',
      'Leave off before I spill hot tea on your shoes!'
     ],
     about:[
      'Orville Finch from Cedar Slip drops by once a month just to laugh at the painted gables.',
      'Roy’s got more patience than both my brothers put together.'
     ]
    }
   },
   {
    id:'roy',name:'Roy Beauchamp',sex:'m',age:22,trade:'sawyer hand',
    looks:'sawdust-covered cap, broad grin, missing one trouser suspender',temper:'easygoing',
    day:[[6,'mill','oils bearings'],[12,'mill-mended','eats lunch'],[15,'mill','clears slabs'],[21,'greencab']],
    home:'greencab',
    lines:{
     hello:[
      'Alistair pays me Mondays, Wallace pays me Thursdays, and both tell me not to tell the other.',
      'Best mill job on the south road, long as you duck when a ledger flies past.',
      'Belt’s only three timbers and four pins shy of running sweet again.'
     ],
     again:[
      'Still waiting for the big truce. I’ve got two bits riding on Friday.',
      'Careful by the slab pile, there’s a garter snake sunning herself on the warm end.'
     ],
     evening:['Sawdust out of my collar and supper in my lap. Can’t complain.'],
     rain:['Slippery boards today. Good excuse to sit under the overhang and whittle.'],
     winter:['We stack firewood eight feet high round the boiler shed before snow flies.'],
     known:['Hey! You’re the one who didn’t get chased off by either gable!'],
     trouble:[
      'Whoa now! No need to wave steel round a shingle yard!',
      'Easy, friend! Keep that pointed at the trees!'
     ],
     about:[
      'Nora’s the real boss of Kestrel Mill. She threatens to stop baking and both brothers go quiet as mice.',
      'That family camped west down the road broke their wagon tongue yesterday. Poor folks.'
     ]
    }
   }
  ],
  finds:[
   {id:'slab-stash',x:-11,z:-9,y:.7,label:'Check behind the cedar slab stack',text:'Two split cedar wedges and a small leather pouch of nails and coin.',give:{gold:3,wedge:1,peg:2}}
  ],
  jobs:[
   {
    id:'kestrel-mill.split-ledger',giver:'nora',title:'The Belt Across the Middle',kind:'build',
    offer:'Alistair and Wallace have let the mill sit silent three days because the drive-frame cracked directly over the centre line. Talk to both stubborn brothers, bring three timber and four wooden pins to mend the frame, and settle whose name goes on the front board.',
    ask:'Mend Kestrel Mill and settle the sign',
    steps:[
     {do:'ask',who:'kestrel-mill.alistair',text:'Tell Nora I’ll cut shingles till my arms drop, provided the board out front reads ALISTAIR KESTREL first!',log:'Alistair wants his name first on the signboard.'},
     {do:'ask',who:'kestrel-mill.wallace',text:'Not a chance! Pine lath paid for the new boiler! Put WALLACE KESTREL on top or let the belt rot!',log:'Wallace insists his name goes on top.'},
     {do:'mend',good:{wood:3,peg:4},at:'kestrel-mill',x:0,z:7,label:'Mend the mill drive-frame',text:'You scarf three sound timbers across the cracked beam, drive four maple pins home and slip the broad leather belt back onto the pulley.',log:'Repaired the centre drive-frame of Kestrel Mill.'},
     {do:'choose',text:'The belt hums again. What do you paint on the mill signboard?',options:[
      {say:'Paint "KESTREL BROTHERS: ONE MILL" so neither name sits above the other.',then:[{do:'ask',who:'kestrel-mill.nora',text:'Ha! Look at their faces! Neither one can complain without looking foolish! You’ve got twice the sense of a judge.',log:'Painted both brothers equally on the board; Nora is delighted.'}],end:'both-names'},
      {say:'Paint "A. KESTREL SHINGLES" on top and collect Alistair’s extra wood bonus.',then:[{do:'ask',who:'kestrel-mill.alistair',text:'Now that’s proper respect for the elder son! Take your silver and let Wallace stew in his green shed!',log:'Put Alistair on top of the board.'}],end:'alistair-top'}
     ]}
    ],
    reward:{gold:32,wood:4,bannock:2},
    after:'Hear that saw singing again? Sweetest noise on the south shore. Come back for soup whenever you pass.',
    changes:{prop:'mill-mended'}
   }
  ]
 },

 {
  id:'goose-island-landing',size:'cluster',kind:'Island ferry landing',on:'island',
  name:'Goose Island Landing',x:15240,z:-1140,yaw:3.4,r:26,sight:[[0,42,34]],
  text:'A low granite shelf right in the middle of Lake Nipissing, stacked six feet deep with dry steamer cordwood. The iron bell on the wharf calls the scow from either shore.',
  buildings:[
   {id:'slip',type:'boathouse',x:0,z:10,a:0,name:'Goose Island Fuel & Ferry',paint:0x4b5c63,seed:44,open:true},
   {id:'ice',type:'icehouse',x:-14,z:-4,a:.3,name:'Mid-Lake Icehouse',paint:0x6d6a62,seed:45,open:false},
   {id:'house',type:'cabin',x:13,z:-6,a:-.3,name:'MacAllister’s Ferry House',paint:0x735b43,seed:46,open:true}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:25,a:0,to:[0,68]},
   {type:'canoe',x:9,z:20,a:.4},
   {type:'rowboat',x:-9,z:21,a:-.3},
   {type:'woodpile',x:-9,z:12,a:.15},
   {type:'woodpile',x:9,z:12,a:-.15},
   {type:'fishrack',x:-16,z:6,a:.4},
   {type:'fire',x:5,z:1,a:0},
   {type:'lantern',x:2,z:24,a:0},
   {type:'lantern',x:9,z:-3,a:0},
   {type:'lantern',x:-3,z:15,a:0},
   {type:'sign',x:-3,z:23,a:0},
   {type:'barrels',x:7,z:14,a:0},
   {type:'barrels',x:-6,z:15,a:.2},
   {type:'crates',x:6,z:16,a:-.25},
   {type:'bench',x:-5,z:18,a:.2},
   {id:'goose-skein',type:'flag',custom:'goose-skein',days:[112,119],x:0,z:26,a:0},
   {id:'watch-glass',type:'telescope',custom:'goose-watch-glass',days:[112,119],x:3.2,z:23.2,a:0},
   {id:'watch-bench',type:'bench',days:[112,119],x:5.5,z:22.8,a:-.3}
  ],
  doings:[
   {id:'goose-tally',do:'ledger',book:'goose',x:-2.6,z:23.4,label:'Check the Goose Island Wharf Tally'},
   {id:'count-geese',do:'listen',days:[112,119],x:3.2,z:22.5,label:'Start the watch',sound:'goose',
    lines:[
     'Watch started: five skeins coming down from the north. Count them before Tobias loses track.'
    ]}
  ],
  paths:[
   [0,-8,0,25,1.8],
   [-13,-2,12,-4,1.3]
  ],
  beasts:[
   {kind:'dog',x:4,z:4,n:1},
   {kind:'duck',x:-11,z:18,n:4}
  ],
  people:[
   {
    id:'duncan',name:'Duncan MacAllister',sex:'m',age:59,craft:'ferryman',
    looks:'salt-and-pepper beard, heavy oilskin coat, brass foghorn on a lanyard',temper:'steady',
    day:[[6,'jetty','watches channel'],[11,'slip','scales cordwood'],[17,'house','trims lamps'],[22,'house']],
    home:'house',
    trade:{sells:{oil:40,whitefish:54,wood:22,cordial:62},buys:{fish:22,furs:65,stone:28}},
    lines:{
     hello:[
      'Dead centre of the lake! Eight miles to Rookhaven, six to Tarnmouth, and nowhere to hide from a west blow.',
      'Steamers stop here for dry birch billets and fresh ice when the fish boxes run hot.',
      'Toby Brennan send you racing across the bay? He owes me three tins of tobacco from last summer’s bets.'
     ],
     again:[
      'Water’s clear off the south shoal today. Watch the sunken ledge east of the buoy.',
      'Brought a lime bill from Manitou? Lay it on the bench inside before the wind steals it.'
     ],
     evening:['I hang two red lanterns on the piling at dusk. Half the freight pilots steer straight for them.'],
     rain:['Squalls hit Big Goose ten minutes before the mainland sees the clouds. Tie your painter twice.'],
     winter:['In February the ice road runs right past my front porch. Sleighs stop for hot tea like it’s a crossroads.'],
     known:['Good boatman! Always welcome to warm up by my stove between crossings.'],
     trouble:[
      'Try starting a brawl on my jetty and you’re swimming six miles home!',
      'Put that away before I blow the foghorn and wake every gull on Nipissing!'
     ],
     about:[
      'The quarry crew over on Little Manitou have been plagued by scow-raiders all week.',
      'Those two old fishermen camped on the west end of this island have survived three squalls under a flipped skiff.'
     ]
    }
   },
   {
    id:'maggie',name:'Maggie MacAllister',sex:'f',age:54,craft:'ice keeper',
    looks:'thick wool sweater, red mittens tucked in her belt, brisk smile',temper:'brisk',
    day:[[7,'ice','packs sawdust'],[12,'house','cooks chowder'],[16,'jetty','mends nets'],[21,'house']],
    home:'house',
    trade:{sells:{chowder:80,spitfish:36,bannock:44},buys:{berries:45,sugar:36,grain:22}},
    lines:{
     hello:[
      'Twelve tons of February ice still sitting clean under six inches of pine sawdust in that shed.',
      'Commercial tugs pay double for packed whitefish out here because it doesn’t spoil on the run to North Bay.',
      'Come inside if the wind’s biting. Pot of lake chowder’s never far off the boil.'
     ],
     again:[
      'Brought any fresh berries from the mainland? Island soil only grows juniper and stubbornness.',
      'Saw a bald eagle take a four-pound pickerel right off the end of our pier this morning.'
     ],
     evening:['Loons start calling from the west channel right about now. Best music in Ontario.'],
     rain:['Good night to seal the icehouse door and let the rain wash the wharf clean.'],
     winter:['We saw ice blocks two feet thick right out of the cove in January. Hard work, honest money.'],
     known:['Welcome back to the rock! I’ve saved you a warm seat near the chimney.'],
     trouble:[
      'Put that weapon down right now! Nobody brings trouble onto Goose Island!',
      'Step back onto your boat before Duncan fetches his gaff hook!'
     ],
     about:[
      'Duncan pretends he’s retired from steamboats, then jumps three feet every time a whistle sounds off Tarnmouth.',
      'Sven and Neil on the woodpile never miss a tug landing.'
     ]
    }
   },
   {
    id:'sven',name:'Sven Lindqvist',sex:'m',age:37,trade:'cordwood hand',
    looks:'wide shoulders, wool cap, splitting axe leaned beside his knee',temper:'quiet',
    day:[[6,'slip','splits birch'],[12,'house','eats'],[14,'jetty','loads tugs'],[21,'slip']],
    home:'slip',
    lines:{
     hello:[
      'Four-foot billets, split clean, stacked airy. Wet birch makes a stoker curse your grandfather.',
      'Steamer takes six cords in twenty minutes when everybody passes hand to hand.',
      'Good island air out here. No horseflies.'
     ],
     again:[
      'Stack’s two feet higher than yesterday. Tug’s due before dark.',
      'Wind’s swinging southwest. Better check your mooring.'
     ],
     evening:['Axe is oiled and leaning inside. Quiet evening on the water.'],
     rain:['Tarps over the dry stack first, coats on our backs second.'],
     winter:['We haul timber across the frozen lake from the south shore all January.'],
     known:['You pack neat and travel light. Good habit on open water.'],
     trouble:[
      'Back off. I split hardwood ten hours a day.',
      'Put that down before you regret it.'
     ],
     about:[
      'Neil watches the horizon like a hawk. Spots tug smoke five miles before I do.',
      'Duncan’s lantern saved two lost skiffs in last October’s fog.'
     ]
    }
   },
   {
    id:'colin',name:'Neil Carmichael',sex:'m',age:25,trade:'deckhand',
    looks:'sunburned cheeks, rolled canvas trousers, spyglass in his pocket',temper:'eager',
    day:[[6,'jetty','watches tugs'],[11,'slip','piles wood'],[16,'jetty','fishes'],[21,'slip']],
    home:'slip',
    lines:{
     hello:[
      'Spot a white plume east of here? That’s the Callander mail tug, forty minutes out if the chop stays down.',
      'I know every reef between Frank’s Bay and Little Manitou by the colour of the water.',
      'Best perch fishing on Nipissing is three casts off the left piling.'
     ],
     again:[
      'Just logged two scows heading south toward the South River mouth.',
      'If you’re paddling over to Little Manitou, watch the cross-swell off the north point.'
     ],
     evening:['Sunset out here turns the whole lake copper red. Beats any town street.'],
     rain:['Nothing beats watching a squall roll across ten miles of water while you’re standing under tin.'],
     winter:['Crossing on snowshoes feels odd after paddling the same stretch all July.'],
     known:['Glad to see your bow again! Channel’s clean all the way to Cedar Slip today.'],
     trouble:[
      'Hey! Keep that iron stowed on this dock!',
      'Back away! We don’t put up with lake pirates here!'
     ],
     about:[
      'Those scow-raiders off Little Manitou stole three barrels of slaked lime last week. Bold fools.',
      'Maggie’s lake chowder is worth paddling six miles against a headwind.'
     ]
    }
   },
   {
    id:'tobias',name:'Tobias Lindholm',sex:'m',age:61,craft:'lake whitefish netter',days:[112,119],
    looks:'chalk dust on his mittens, wool scarf wound twice, neck craned skyward',temper:'philosophical',
    day:[[6,'jetty','counts geese aloud'],[11,'watch-glass','loses count at forty-seven'],[15,'watch-bench','argues over the wharf tally'],[21,'home']],
    home:'slip',
    lines:{
     hello:[
      'Forty-five, forty-six, forty-seven... hold on, that straggler on the left wing doubled back! Now I have to start at one again!',
      'Walked over from our west camp for the October flight. Chalk your own count on the wharf board if your eyes beat mine.',
      'Every autumn they turn south right over Duncan’s woodpile, and every autumn Petrus ruins my sum at thirty-nine.'
     ],
     again:[
      'Quiet a second! Fifty-one, fifty-two... no, that speck was a gull off Manitou. Blast it!',
      'Did you put your number on the wharf tally yet? Best eye on the island wins a line in the Gazette.'
     ],
     evening:['Even after sunset you can hear them barking high in the dark over South Bay.'],
     rain:['Geese fly lower in October rain, which ought to make counting simpler and somehow never does.'],
     winter:['Once the last skein clears Callander, the frost locks our west cove inside a fortnight.'],
     known:['Steady eyes on you! Take a turn at the brass glass before the next V clears the piling.'],
     trouble:[
      'Put that away! You will scatter the whole flight before I reach sixty!',
      'Not on Goose Watch week! Keep your peace on this wharf!'
     ],
     about:[
      'Petrus sneezes at thirty-eight on purpose every single year just to break my tally.',
      'Duncan lets us sleep in the boathouse loft during the flight so we do not miss the dawn skeins.'
     ]
    }
   },
   {
    id:'petrus',name:'Petrus Lindholm',sex:'m',age:57,trade:'lake fisherman',days:[112,119],
    looks:'heavy pea-coat buttoned to the chin, folded arms, stub of wharf chalk',temper:'blunt',
    day:[[6,'watch-bench','corrects Tobias’s count'],[11,'jetty','watches the south channel'],[16,'watch-glass','checks the second skein'],[21,'home']],
    home:'slip',
    lines:{
     hello:[
      'Tobias has crossed out three numbers since breakfast and blamed two gulls and a cloud. Go chalk an honest count on the board.',
      'We left the nets dry on the west rock for a week. Nobody fishes while the whole sky is honking south.',
      'Watch the trailing V when they swing past the jetty; half the folks here only count the lead wing.'
     ],
     again:[
      'Still watching? Tobias just tried counting the same black duck twice.',
      'Look through the spyglass by the piling if the October glare hides the high flock.'
     ],
     evening:['Cold air off the east channel once dusk settles. Time for Maggie’s stove and a fresh argument.'],
     rain:['Squalls push the skeins right down past the boathouse ridge. Good spectacle, wet collar.'],
     winter:['When the last goose passes, I oil the ice-chisels. Simple calendar, never lies.'],
     known:['Good to see somebody who can hold a count past fifty without waving both arms.'],
     trouble:[
      'Keep your hands clear of the spyglass and your temper off this pier!',
      'Step back before Sven throws you off the cordwood dock!'
     ],
     about:[
      'I do not sneeze on purpose at thirty-eight. Tobias simply refuses to count past his own boots.',
      'Neil Carmichael swears he counted seventy-three last year, though I think he counted Duncan’s ducks.'
     ]
    }
   }
  ],
  finds:[
   {id:'wharf-locker',x:-3,z:18,y:.8,label:'Check the wharf lantern locker',text:'Inside sit two clean tins of beacon oil and a brass compass coin.',give:{oil:2,gold:3}}
  ]
 },

 {
  id:'mcivor-homestead',size:'cluster',kind:'Three-generation clay farm',on:'road',
  name:'McIvor Homestead',x:9625,z:-14195,yaw:3.14,r:28,
  text:'Three generations of McIvors under one long shingled roof on the Salt-Rook clay flats. Grandmother Morag still sits beside the first log wall her husband notched in seventy-eight.',
  buildings:[
   {id:'home',type:'house',x:0,z:-2,a:0,name:'McIvor House',paint:0x7e6b54,seed:47,open:true},
   {id:'barn',type:'barn',x:11,z:6,a:-.4,name:'McIvor Dairy Barn',paint:0x863b2c,seed:48,open:false},
   {id:'cellar',type:'cellar',x:-10,z:0,a:.25,paint:0x5e5850,seed:49,open:false},
   {id:'coop',type:'henhouse',x:-10,z:9,a:.4,paint:0x75644e,seed:50,open:false}
  ],
  props:[
   {id:'well',type:'well',x:4,z:5,a:0},
   {type:'garden',x:-6,z:13,a:0},
   {type:'fence',x:11,z:15,a:-.25},
   {type:'washing',x:-6,z:4,a:.2},
   {type:'woodpile',x:9,z:-2,a:-.2},
   {type:'cart',x:6,z:12,a:.3},
   {type:'beehives',x:-14,z:4,a:.1},
   {type:'bench',x:-3,z:3,a:.1},
   {type:'barrels',x:-4,z:8,a:.2},
   {type:'trough',x:7,z:8,a:-.2},
   {type:'crates',x:4,z:15,a:-.15},
   {type:'lantern',x:2,z:15,a:0},
   {type:'lantern',x:-2,z:5,a:0},
   {type:'sign',x:-3,z:18,a:0}
  ],
  paths:[
   [0,-2,0,69,1.8],
   [-10,7,11,6,1.4]
  ],
  beasts:[
   {kind:'cow',x:14,z:15,n:2},
   {kind:'horse',x:9,z:14,n:1},
   {kind:'hen',x:-8,z:12,n:6},
   {kind:'dog',x:1,z:8,n:1}
  ],
  people:[
   {
    id:'morag',name:'Morag McIvor',sex:'f',age:81,trade:'family matriarch',
    looks:'white lace cap, tartan lap-rug, sharp hazel eyes that miss nothing',temper:'fierce',
    day:[[7,'home','sits by hearth'],[10,'well','watches road'],[15,'home','knits'],[20,'home']],
    home:'home',
    lines:{
     hello:[
      'Don’t slouch when you speak to an old woman. We cleared forty acres of clay here with two axes and a prayer.',
      'My grandson Callum sneaked east before dawn chasing the railway graders, and I know he’s hurt himself already.',
      'Three generations in this yard and not one of them remembers to shut the hen gate properly.'
     ],
     again:[
      'Any word of Callum down the road? If he’s limping with those drovers, bring him straight to my chair.',
      'Kettle’s singing. Sit down if you’ve got news, move along if you’re selling patent tonic.'
     ],
     evening:['Wind cools off the flats quick after sundown. Pull your collar up.'],
     rain:['Rain on cedar shingles is the finest lullaby God ever made.'],
     winter:['Eighty-one winters I’ve seen, and not a single one scared me indoors before November.'],
     known:['You’ve got honest eyes and strong boots. The McIvors remember a kindness.'],
     trouble:[
      'Bring violence onto McIvor land and I’ll have my son out here with a shotgun before you blink!',
      'Be off with you, coward!'
     ],
     about:[
      'My son Lachlan’s namesake down at Cedar Slip is a cousin twice removed. Same stubborn jaw.',
      'Isobel runs this whole farm with one hand while keeping Donald from trading our best cow for seed.'
     ]
    }
   },
   {
    id:'donald',name:'Donald McIvor',sex:'m',age:54,craft:'farmer',
    looks:'broad-chested, clay-dusted boots, weathered straw hat',temper:'warm',
    day:[[5,'barn','milks cows'],[10,'well','mends harness'],[14,'barn','forks hay'],[21,'home']],
    home:'home',
    trade:{sells:{grain:19,food:20,sugar:35},buys:{tools:68,bar:76,wood:18}},
    lines:{
     hello:[
      'Good morning to you! Mind the low ditch by the gate, spring thaw cut it deep.',
      'Oats, clover and three good milkers. Pays steadier than chasing silver claims up north.',
      'If you pass young Callum east toward Claybank, tell him his mother’s half frantic and his gran’s furious.'
     ],
     again:[
      'Still plenty of oats in the bin if you’re provisioning for the Rookhaven road.',
      'Bouchard down in Claybank set our iron tires tight last week. Runs smooth as glass now.'
     ],
     evening:['Chores wrapped up and the barn lantern hung high. Good day’s work.'],
     rain:['Good soaking rain saves the second hay cut. Let it come.'],
     winter:['We spend January cutting stovewood and fixing sled runners by the lantern.'],
     known:['Welcome back to the gate! Step in for a mug of fresh milk if you’ve time.'],
     trouble:[
      'Drop that weapon on my farm and step back to the road right now!',
      'Not near my family! Get out!'
     ],
     about:[
      'Morag still knows the weight of every hog in the pen just by listening to it grunt.',
      'Nathaniel Pike offered fair silver for two steers last Tuesday, though Isobel made him add three dollars.'
     ]
    }
   },
   {
    id:'isobel',name:'Isobel McIvor',sex:'f',age:50,craft:'farmwife',
    looks:'apron pockets bulging with twine and herbs, brisk hands',temper:'practical',
    day:[[6,'coop','gathers eggs'],[10,'cellar','checks preserves'],[15,'home','bakes'],[21,'home']],
    home:'home',
    trade:{sells:{oatcakes:66,grunt:56,poultice:40},buys:{cloth:44,berries:42,yarrow:36}},
    lines:{
     hello:[
      'Fresh oatcakes on the sill and yarrow poultice if the bush scratched you up.',
      'Callum took his Sunday boots and a loaf of bread at five in the morning. Boy thinks railway work is a parade.',
      'Leave the garden gate latched behind you or the hens will eat my peas in six minutes.'
     ],
     again:[
      'Morag’s watching the road like a hawk. If you spot Callum east with the drovers, bring him home whole.',
      'Need dried herbs or a hot cake for the road? Everything’s weighed fair.'
     ],
     evening:['Supper’s on the hearth and the bread’s covered. Quietest hour in the house.'],
     rain:['Washing came in five minutes before the drops hit. Small victory.'],
     winter:['Root cellar’s packed to the beams with turnips and apples. Let February do its worst.'],
     known:['Always glad to see you at the well! Take a warm oatcake before you set out.'],
     trouble:[
      'Get that iron out of my yard before I loose the farm dog on your trousers!',
      'Shame on you! Leave this homestead alone!'
     ],
     about:[
      'Agnes MacLeod in Claybank swaps me calico for eggs every second Friday.',
      'Donald has a heart of gold and can’t say no to a stray dog or a peddler.'
     ]
    }
   },
   {
    id:'fiona',name:'Fiona McIvor',sex:'f',age:21,craft:'beekeeper',
    looks:'straw hat with netting pushed back, smudge of beeswax on her chin',temper:'dry',
    day:[[7,'coop','feeds hens'],[10,'well','tends hives'],[16,'home','bottles honey'],[21,'home']],
    home:'home',
    trade:{sells:{sugar:34,salve:44},buys:{gum:50,cloth:42}},
    lines:{
     hello:[
      'Don’t flap your arms near the white boxes. My clover bees are polite until you swing at them.',
      'Callum left a note saying he’ll build the railway. The boy can’t even nail a hen-coop straight.',
      'Beeswax and spruce gum make the finest salve on the north shore.'
     ],
     again:[
      'Clover’s blooming heavy along the ditch, so the hives are humming like sawmills.',
      'Tell my brother when you find him that I’m claiming his corner of the loft if he’s late for supper.'
     ],
     evening:['Bees are home for the dark. Only time I take the veil off completely.'],
     rain:['Bees hate wet wings almost as much as Nathaniel Pike hates clay mud.'],
     winter:['We wrap the hives in straw and tar paper and pray the mice don’t chew in.'],
     known:['Good steady hands! The bees didn’t even buzz when you walked past.'],
     trouble:[
      'Try anything foolish here and I’ll tip a live hive straight onto your boots!',
      'Back off right now!'
     ],
     about:[
      'Callum’s a good kid underneath the bluster, just got tired of staring at blue clay.',
      'Gran Morag secretly keeps a silver dollar hidden for him whenever he comes home sorry.'
     ]
    }
   }
  ],
  finds:[
   {id:'honey-jar',x:-17,z:2,y:.6,label:'Inspect the spare hive box',text:'A sealed crock of dark clover sugar and a bundle of clean beeswax salve.',give:{sugar:2,salve:1}}
  ],
  jobs:[
   {
    id:'mcivor-homestead.runaway-boy',giver:'morag',title:'Bring Callum Off the Road',kind:'escort',
    offer:'My foolish grandson Callum ran off east at dawn to join the railway navvies, hitched a ride with the cattle drovers camped three-quarters of a mile east along the clay road, and twisted his ankle jumping a rail fence. Go fetch the boy at Salt-Rook Drovers’ Camp and escort him safely back to my yard before the wolves smell a limping lad.',
    ask:'Escort Callum back to McIvor Homestead',
    steps:[
     {do:'ask',who:'drovers-rest-camp.callum',text:'Oh Lord, Gran sent you? My ankle’s swelled twice its size and the drovers won’t let me ride the packhorse. Alright, alright, help me limp back to the homestead.',log:'Found Callum McIvor nursing a twisted ankle at the drovers’ camp.'},
     {do:'escort',who:'drovers-rest-camp.callum',to:'mcivor-homestead',log:'Escort Callum McIvor safely along the road back to McIvor Homestead.'}
    ],
    reward:{gold:34,oatcakes:2,poultice:2},
    after:'Home in one piece, muddy boots and all! Sit down, Callum, I’ve got willow bark soaking. And you, friend, take this silver with an old woman’s thanks.'
   }
  ]
 },

 {
  id:'chain-camp',size:'cluster',kind:'Dominion survey post',on:'road',
  name:'Dominion Survey Party',x:21525,z:-14380,yaw:-.32,r:26,
  text:'Canvas wall-tents pitched high on the granite bench off Rook-Crown, surrounded by red survey pickets and blazed cedar stakes. A brass transit sits aimed straight at a bog.',
  buildings:[
   {id:'hq',type:'bigtent',x:0,z:-1,a:0,name:'Chief Surveyor’s Tent',paint:0xd8cfb8,seed:51,open:true},
   {id:'mess',type:'tent',x:-8,z:5,a:.45,paint:0xc8bfa6,seed:52,open:false},
   {id:'shed',type:'leanto',x:8,z:5,a:-.45,paint:0x6d5841,seed:53,open:false}
  ],
  props:[
   {id:'transit',type:'telescope',x:0,z:10,a:.1},
   {type:'table',x:4,z:6,a:-.2},
   {type:'fire',x:-3,z:8,a:0},
   {type:'crates',x:6,z:10,a:.2},
   {type:'barrels',x:5,z:2,a:-.15},
   {type:'woodpile',x:-7,z:11,a:.3},
   {type:'bench',x:-1,z:6,a:.1},
   {type:'lantern',x:2,z:9,a:0},
   {type:'lantern',x:-3,z:14,a:0},
   {type:'flag',x:-5,z:14,a:0},
   {type:'sign',x:3,z:16,a:-.1}
  ],
  paths:[
   [0,-1,3,64,1.6],
   [-8,5,8,5,1.3]
  ],
  beasts:[
   {kind:'horse',x:10,z:11,n:2},
   {kind:'dog',x:-2,z:11,n:1}
  ],
  people:[
   {
    id:'holloway',name:'Arthur Holloway',sex:'m',age:47,trade:'chief surveyor',
    looks:'khaki breeches, brass compass chain missing its case, bristling moustache',temper:'pompous',
    day:[[7,'transit','sights baseline'],[12,'hq','drafts maps'],[16,'transit','argues'],[21,'hq']],
    home:'hq',
    lines:{
     hello:[
      'Do not jostle the tripod! I have spent three mornings aligning this meridian to the quarter-minute!',
      'A Crown road runs straight as a ruler, whether a farm meadow or a cedar bog lies in the way.',
      'Some monstrous black bear walked straight through camp last night and stole my leather compass satchel!'
     ],
     again:[
      'My assistant Maeve keeps muttering about "going around the hayfields." Sentiment has no place in trigonometry!',
      'Find that thieving bear north of the ridge before my instrument is chewed to scrap!'
     ],
     evening:['Dusk ends accurate sighting. Time to ink the field notes before the moths dive into the bottle.'],
     rain:['Water on the transit lens ruins the crosshairs. Infuriating country.'],
     winter:['Winter survey on frozen lakes is pure bliss. Not a leaf or a farmer in sight.'],
     known:['At last, someone who respects a clean sight-line!'],
     trouble:[
      'I represent the Crown Lands Department! Put that weapon down at once!',
      'Interfering with a Dominion survey is a magistrate’s matter!'
     ],
     about:[
      'Maeve O’Connor is brilliant with logarithms, if only she’d stop defending every dairy pasture on the map.',
      'The navvies east of here grade twice as fast when they aren’t waiting for my stakes.'
     ]
    }
   },
   {
    id:'maeve',name:'Maeve O’Connor',sex:'f',age:28,craft:'assistant surveyor',
    looks:'rolled linen sleeves, ink-smudged thumb, fieldbook stuffed with cedar twigs',temper:'sharp',
    day:[[7,'hq','checks tables'],[11,'transit','reads chain'],[15,'shed','cuts pickets'],[21,'mess']],
    home:'mess',
    trade:{sells:{ink:84,tools:70,tonic:58},buys:{peg:16,leather:170,garnet:850}},
    lines:{
     hello:[
      'Arthur’s straight line cuts through waist-deep tamarack bog and right across Claybank’s best pasture.',
      'Ten chains north there’s solid granite gravel. Dry all April. Try telling a man with a brass transit that.',
      'If you track down that bear and get the compass back, come talk to me before you hand it over.'
     ],
     again:[
      'Three benchmarks set on the north ridge, and the junior crew south of the lake still lost their chain.',
      'Need spare ink or a brass plumb-line? I’ve got extras in the supply box.'
     ],
     evening:['Best view in Nipissing from this bench when the mist rises off the north bush.'],
     rain:['Rain proves my point! Look at the water pooling right where Arthur wants his roadbed.'],
     winter:['Snowshoes and a sixty-six-foot steel chain make honest work out of anybody.'],
     known:['Good to see a pair of eyes that actually looks at the ground instead of just the paper.'],
     trouble:[
      'Drop that right now! My chainmen carry brush-hooks sharper than your knife!',
      'Back off, stranger!'
     ],
     about:[
      'Arthur Holloway isn’t wicked, just married to straight ink lines on linen.',
      'Old Gus and Felix are the best axemen I’ve ever chained with.'
     ]
    }
   },
   {
    id:'gus',name:'Gus Pelletier',sex:'m',age:36,trade:'head chainman',
    looks:'sun-darkened face, steel chain coiled over one shoulder, red bandana',temper:'cheerful',
    day:[[6,'shed','sharpens axes'],[10,'transit','pulls chain'],[16,'mess','cooks beans'],[21,'mess']],
    home:'mess',
    lines:{
     hello:[
      'Sixty-six feet to a chain, eighty chains to a mile, and about four thousand blackflies to an ear.',
      'Bear came through the tent flap at two a.m., sniffed the bacon, and took the chief’s compass instead!',
      'Even the bears up here know Arthur’s bearings are crooked.'
     ],
     again:[
      'Cut two hundred witness stakes since Monday. My palms look like cedar bark.',
      'Watch the rocky ridge north of here, big black boar bear’s been tearing up rotten logs for grubs.'
     ],
     evening:['Pork beans and strong tea over birch coals. Nothing finer after ten miles of bush.'],
     rain:['Wet steel chain rusts before breakfast if you don’t wipe it with bacon fat.'],
     winter:['Winter survey’s easier on the legs, harder on the ears.'],
     known:['Hey, trail-walker! Tell me if you spot our brass benchmark nail up on the high granite.'],
     trouble:[
      'Whoa! Put that away before I wrap sixty-six feet of steel chain round your ankles!',
      'Keep moving, friend, nothing here worth fighting over.'
     ],
     about:[
      'Maeve could survey Lake Superior blindfolded and never drown a wagon.',
      'Felix keeps finding garnet pebbles in every granite outcrop we blaze.'
     ]
    }
   },
   {
    id:'felix',name:'Felix Kowalski',sex:'m',age:31,trade:'axeman',
    looks:'heavy wool vest, red-speckled rocks in his pockets, broad smile',temper:'curious',
    day:[[6,'shed','whittles stakes'],[11,'transit','clears brush'],[16,'shed','sorts rocks'],[21,'mess']],
    home:'mess',
    lines:{
     hello:[
      'Look at this red crystal from the north ridge! Garnet gneiss, sharp enough to scratch bottle glass.',
      'My job is cutting a four-foot sight lane straight through alder thickets while Holloway shouts "left a hair!"',
      'Watch your boots round the stake pile, I point them sharp.'
     ],
     again:[
      'Found three more red veins up near the north benchmark. Prospectors would weep if they knew.',
      'That bear left paw prints big as frying pans right beside the kettle.'
     ],
     evening:['Fire feels warm at ninety-eight metres up. Breeze comes straight off the lake.'],
     rain:['Wet rock shows the red crystals twice as bright. Only good thing about a drizzle.'],
     winter:['Frost splits the loose boulders clean open so I don’t even need a hammer.'],
     known:['Ah, friend! Still keeping your eyes on the rock seams?'],
     trouble:[
      'Put that down! I swing a double-bit clearing axe all day!',
      'No trouble in this camp!'
     ],
     about:[
      'Gus can throw a plumb bob straight into a tin cup from twenty feet.',
      'The Italian navvies down the road east trade us fresh garlic bread for dry birch kindling.'
     ]
    }
   },
   {
    id:'bobby',name:'Bobby Taggart',sex:'m',age:19,trade:'flagman',
    looks:'striped red-and-white picket pole in hand, windblown hair',temper:'dry',
    day:[[7,'transit','holds rod'],[12,'mess','eats'],[14,'transit','waves flag'],[21,'mess']],
    home:'mess',
    lines:{
     hello:[
      'Stand on a stump for two hours holding a striped pole while two surveyors argue half a degree. Glorious.',
      'At least nobody shoots at the flagman. Mostly.',
      'If you climb the granite shelf behind us, you can see clear over Nipissing to the Manitou Islands.'
     ],
     again:[
      'Arm’s numb from holding plumb. Holloway says I’m leaning half an inch east.',
      'Still looking for that bear? Last I saw it was trotting north with leather straps flapping.'
     ],
     evening:['Finally get to lean this pole against a pine and flex my fingers.'],
     rain:['Holding a wet cedar rod in lightning makes a fellow rethink his wages.'],
     winter:['Wool mittens don’t fit round a sighting target, so I blow on my knuckles every ten minutes.'],
     known:['Good to see somebody who moves faster than a survey crew!'],
     trouble:[
      'Hey! Don’t wave that at the flagman! I’m not even armed!',
      'Gus! Felix! Trouble at the tripod!'
     ],
     about:[
      'Maeve slips me extra oatcakes whenever Arthur keeps us past six.',
      'There’s an old leather transit case somebody forgot in a cedar fork two miles west of here in the bush.'
     ]
    }
   }
  ],
  finds:[
   {id:'survey-peg-bag',x:9,z:2,y:.7,label:'Check the canvas picket bag',text:'Half a dozen seasoned survey pins and a spare bottle of waterproof drafting ink.',give:{peg:4,ink:1}}
  ],
  jobs:[
   {
    id:'chain-camp.missing-compass',giver:'holloway',title:'The Bear with the Compass',kind:'hunt',
    offer:'A shameless black bear walked into my tent at two in the morning and carried off my leather satchel with my brass sighting compass inside! Follow its tracks just under half a mile straight north into the bush behind camp, hunt the beast down, and bring my instrument back.',
    ask:'Hunt the bear and recover the compass',
    steps:[
     {do:'hunt',animal:'bear',n:1,x:21500,z:-15100,r:200,log:'Track and hunt the black bear north of the Dominion Survey Party.'},
     {do:'choose',text:'You recovered the brass compass from the bear’s trail. Who gets it?',options:[
      {say:'Give it quietly to Maeve O’Connor so she can survey the dry gravel route around Claybank’s pastures.',then:[{do:'ask',who:'chain-camp.maeve',text:'You brought it to me first! Bless your sense. I’ll set the gravel baseline before Arthur finishes his coffee, and Claybank keeps its best hayfield. Here’s your pay out of the field chest.',log:'Gave the compass to Maeve; the road will bypass Claybank’s meadows.'}],end:'routed-around'},
      {say:'Hand it straight to Arthur Holloway as hired.',then:[{do:'ask',who:'chain-camp.holloway',text:'My brass compass! Barely a tooth mark on the lid! Now we drive this meridian straight as an arrow. Take your Crown Lands fee with my compliments.',log:'Returned the compass directly to Chief Surveyor Holloway.'}],end:'straight-line'}
     ]}
    ],
    reward:{gold:36,bearstew:1,tools:1},
    after:'With a true brass needle back on the tripod, we’ll finish the north-shore line before autumn.'
   }
  ]
 },

 {
  id:'all-saints-bush',size:'cluster',kind:'Oversized timber chapel',on:'road',
  name:'All Saints of the Bush',x:18075,z:6775,yaw:-.87,r:28,
  text:'A grand pine chapel built for eight hundred shantymen who moved on before the pews arrived. Twelve empty rows echo beneath a steep steeple whose bell has gone curiously silent.',
  buildings:[
   {id:'chapel',type:'chapel',x:0,z:-6,a:0,name:'All Saints of the Bush',paint:0xa89f8d,seed:54,open:true},
   {id:'manse',type:'cabin',x:-14,z:6,a:.3,name:'The Manse',paint:0x6e5c4a,seed:55,open:true},
   {id:'shed',type:'stable',x:15,z:5,a:-.35,paint:0x5e4d3e,seed:56,open:false}
  ],
  props:[
   {id:'bell-muffled',type:'sign',x:0,z:10,a:0},
   {type:'bench',x:-6,z:4,a:.2},
   {type:'bench',x:6,z:4,a:-.2},
   {type:'hitch',x:10,z:12,a:-.3},
   {type:'trough',x:13,z:14,a:-.3},
   {type:'woodpile',x:-13,z:-2,a:.2},
   {id:'well',type:'well',x:-7,z:11,a:0},
   {type:'lantern',x:-3,z:8,a:0},
   {type:'lantern',x:3,z:8,a:0}
  ],
  paths:[
   [0,-6,1,61,2],
   [-13,6,14,5,1.3]
  ],
  beasts:[
   {kind:'cat',x:2,z:2,n:1},
   {kind:'horse',x:12,z:11,n:1}
  ],
  people:[
   {
    id:'caleb',name:'Reverend Caleb Finch',sex:'m',age:27,trade:'minister',
    looks:'dusty black coat, earnest face, sermon notes sticking out of every pocket',temper:'earnest',
    day:[[7,'manse','writes sermon'],[10,'chapel','practices hymns'],[16,'bell-muffled','greets road'],[21,'manse']],
    home:'manse',
    lines:{
     hello:[
      'Welcome! We have seating for six hundred and forty, and four regular parishioners plus one marmalade cat.',
      'The bishop expected a booming mill town. The mill left for Callander six weeks before my wagon arrived.',
      'Someone climbed the belfry Tuesday night and made off with our iron bell clapper. Poor Barnaby is heartbroken.'
     ],
     again:[
      'Still room in the front twelve rows if you’d care to sit a moment.',
      'Barnaby insists he only rang the bell at four in the morning to remind the fish it was dawn.'
     ],
     evening:['Candlelight makes this big nave look warm instead of empty. Almost fills the rafters.'],
     rain:['Roof’s half an acre of cedar shingles, and only two of them drip. A minor miracle.'],
     winter:['In January we pull all four benches round the single stove and preach in our mittens.'],
     known:['Glad to see a friendly face on the Tarn road! Tea’s always hot in the manse.'],
     trouble:[
      'Put that weapon down! This is a house of peace, empty pews or not!',
      'Step outside the yard before you forget yourself!'
     ],
     about:[
      'Old Barnaby lost his hearing firing blasting charges on the CPR, so he has no idea how loud our steeple rings.',
      'That painter camped east on Durrell Point was glaring up at our belfry Monday afternoon.'
     ]
    }
   },
   {
    id:'barnaby',name:'Barnaby Stokes',sex:'m',age:68,trade:'bell-ringer',
    looks:'cupped hand behind one ear, wool cardigan, thick bell-rope calluses',temper:'cheerful',
    day:[[4,'chapel','tugs rope'],[9,'well','chops wood'],[14,'chapel','polishes pews'],[20,'manse']],
    home:'manse',
    lines:{
     hello:[
      'EH? SPEAK UP A HAIR! BLASTED ROCK FOR THE RAILWAY IN EIGHTY-THREE AND LEFT MY EARS BEHIND!',
      'Pulled the rope at four sharp and the bell went "thud" instead of "bong!" Somebody stole her tongue!',
      'Finest bronze bell south of North Bay! Used to wake the whole shore clear to Durrell Point!'
     ],
     again:[
      'STILL QUIET UP IN THE STEEPLE! Doesn’t feel right without a good morning ring!',
      'I dust all forty pews every Thursday. Never know when a timber crew might wander in.'
     ],
     evening:['Lanterns lit and doors latched! Good night to you!'],
     rain:['NICE SOFT DRIZZLE! Keeps the dust off the steps!'],
     winter:['Snow drifts five feet against the vestry door! Good exercise shovelling it out!'],
     known:['AH, MY GOOD FRIEND! Got any news on my missing clapper?'],
     trouble:[
      'HEY! PUT THAT IRON DOWN BEFORE I RING YOUR EARS MYSELF!',
      'NO FIGHTING IN THE CHURCHYARD!'
     ],
     about:[
      'Young Caleb preaches fine sermons, even if the cat falls asleep before the third point.',
      'Clara and Ruth keep the altar cloth whiter than January snow.'
     ]
    }
   },
   {
    id:'ruth',name:'Ruth Bellamy',sex:'f',age:60,craft:'parish elder',
    looks:'neat bonnet, basket of dried yarrow, dry smile',temper:'dry',
    day:[[8,'chapel','arranges flowers'],[12,'manse','brings stew'],[16,'well','chats'],[20,'manse']],
    home:'manse',
    trade:{sells:{willowtea:38,poultice:40,bannock:42},buys:{yarrow:36,willow:34,berries:42}},
    lines:{
     hello:[
      'Here’s a secret: half the south shore slept till six for the first time in two years without that clapper.',
      'We’re too stubborn to close the church just because the mill left. Someone must keep a roof dry here.',
      'Take a cup of willow tea if your knees ache from the hills.'
     ],
     again:[
      'Barnaby means well, poor dear, though his "whispering" bell rattles teacups two miles down the coast.',
      'If you muffle the clapper with cloth when you fix it, Barnaby gets his ring and the shore gets its sleep.'
     ],
     evening:['Quiet dusk along the pines. Nice when the steeple doesn’t shake the squirrels down.'],
     rain:['The cat refuses to leave the vestry rug when it pours. Smart animal.'],
     winter:['We brew spruce tea and knit socks for the logging camps all winter.'],
     known:['Always a comfort to see you on the path. Step inside if the road’s raw.'],
     trouble:[
      'Put that away immediately! Show some manners at a chapel door!',
      'Leave off, or I’ll tell every teamster on the Tarn road your face!'
     ],
     about:[
      'That painter on Durrell Point is a decent soul, just lost his temper after four straight 4 a.m. chimes.',
      'Reverend Caleb works twice as hard for four souls as most city parsons do for four hundred.'
     ]
    }
   },
   {
    id:'ezra',name:'Ezra Holt',sex:'m',age:63,trade:'caretaker',
    looks:'carpenter’s rule in his hip pocket, grey stubble, cedar shavings on his sleeves',temper:'weary',
    day:[[7,'shed','splits shingles'],[11,'chapel','mends floor'],[16,'shed','feeds horse'],[21,'manse']],
    home:'manse',
    lines:{
     hello:[
      'Built this steeple seventy feet high for the loggers. Now I’m the only one climbing up to patch it.',
      'Found muddy prints with bright red paint on the belfry ladder Wednesday. Odd thief who uses vermilion.',
      'Hitch your horse by the shed if you’re stopping. Water trough’s full.'
     ],
     again:[
      'Three loose floorboards fixed, ninety to go.',
      'Tell that shore painter I’m not mad, just bring the iron back before Barnaby uses a stove poker.'
     ],
     evening:['Tools put up dry. Even a big church has to sleep sometime.'],
     rain:['Rain finds every nail hole I missed. Keeps me humble.'],
     winter:['Nothing colder than repairing a belfry louver in a north wind.'],
     known:['You’ve got good eyes. Look at the porch steps if you’re hunting clues.'],
     trouble:[
      'Put that away before I fetch a crowbar from the stable!',
      'Take your rough business back to the bush!'
     ],
     about:[
      'Ruth’s idea to wrap the clapper in thick cloth is pure genius. Barnaby won’t know the difference.',
      'The lumber baron’s wharf east of here has twice our paint and half our heart.'
     ]
    }
   }
  ],
  finds:[
   {id:'vestry-box',x:-3,z:-4,y:.9,label:'Check the choir bench box',text:'A clean tin of willow bark tea and two spare candles beside a forgotten hymnbook.',give:{willowtea:2,oil:1}}
  ],
  jobs:[
   {
    id:'all-saints-bush.silent-steeple',giver:'caleb',title:'The Four O’Clock Clapper',kind:'mystery',
    offer:'Someone climbed into our steeple Tuesday night and stole the iron clapper from the bell. Old Barnaby is broken-hearted. Check the belfry steps out front for clues, find out who took it, and help us fit a muffled clapper so Barnaby can ring without waking the whole south shore.',
    ask:'Solve the stolen bell clapper',
    steps:[
     {do:'find',at:'all-saints-bush',x:2,z:2,label:'Inspect the belfry ladder rung',text:'A thumbprint of bright vermilion oil paint smears the bottom rung of the ladder, beside a bent brass palette knife.',log:'Bright red vermilion paint on the belfry ladder points straight to the shore painter.'},
     {do:'ask',who:'painter-durrell-point.julian',text:'Alright, alright, it was me! Four in the morning, every morning, BONG BONG BONG right across the water! My brush jumped half an inch off a sunrise sky! Take the blasted iron back, just promise me you’ll wrap it in thick cloth!',log:'Julian admits he took the clapper to get some sleep and hands over the iron.'},
     {do:'mend',good:{bar:1,cloth:2},at:'all-saints-bush',x:0,z:10,label:'Refit and muffle the bell clapper',text:'You forge a clean pin with the billet and wrap two tight layers of cloth round the striking ball. The bell gives a warm, mellow chime instead of a thunderclap.',log:'Refitted the muffled clapper in All Saints steeple.'}
    ],
    reward:{gold:30,willowtea:2,poultice:2},
    after:'Listen to that gentle chime! Barnaby’s beaming ear to ear, and Julian’s already waving from the road. Peace in the parish at last.',
    changes:{prop:'bell-muffled'}
   }
  ]
 },

 {
  id:'callander-west-wharf',size:'cluster',kind:'Lumber baron’s landing',on:'shore',
  name:'West Callander Wharf',x:20690,z:7890,yaw:3.93,r:38,
  text:'Fresh white clapboard and varnished cedar railing where a timber baron moors his private steam yacht, looking east across the water toward Callander Bay.',
  buildings:[
   {id:'lodge',type:'house',x:0,z:-2,a:0,name:'Bramwell Summer Lodge',paint:0xd2c9b4,seed:57,open:true},
   {id:'slip',type:'boathouse',x:10,z:6,a:-.35,name:'Yacht Slip',paint:0x4b5c69,seed:58,open:false},
   {id:'kitchen',type:'cookhouse',x:-10,z:5,a:.4,paint:0x765c45,seed:59,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:24,a:0,to:[0,56]},
   {type:'canoe',x:9,z:18,a:.3},
   {type:'rowboat',x:-9,z:19,a:-.4},
   {type:'bench',x:-4,z:6,a:.25},
   {type:'bench',x:4,z:6,a:-.25},
   {type:'table',x:0,z:4,a:0},
   {type:'garden',x:-6,z:11,a:.1},
   {type:'barrels',x:6,z:11,a:-.2},
   {type:'crates',x:7,z:2,a:.15},
   {type:'flag',x:-5,z:15,a:0},
   {type:'lantern',x:-3,z:13,a:0},
   {type:'lantern',x:3,z:13,a:0},
   {type:'lantern',x:2,z:22,a:0},
   {type:'lantern',x:-2,z:1,a:0},
   {type:'woodpile',x:-12,z:-1,a:.2}
  ],
  paths:[
   [0,-2,0,24,1.8],
   [-10,5,10,6,1.4]
  ],
  beasts:[
   {kind:'dog',x:2,z:7,n:1}
  ],
  people:[
   {
    id:'reginald',name:'Reginald Bramwell',sex:'m',age:61,trade:'lumber baron',
    looks:'white linen waistcoat, brass spyglass, manicured grey beard',temper:'haughty',
    day:[[8,'lodge','reads papers'],[11,'jetty','scans Callander'],[16,'lodge','takes brandy'],[22,'lodge']],
    home:'lodge',
    lines:{
     hello:[
      'From this pier I can watch my log booms clear Callander Bay without smelling a single sawdust pile.',
      'Two million feet of white pine floated out of South Bay last season, and not a splinter wasted.',
      'If you have business with my clerks, go to Boomhead. I do not read tally sheets on my veranda.'
     ],
     again:[
      'Still hovering about my pier? Kindly keep your boots off the varnished planks.',
      'Tell Fergus McRae I expect the South River drive cleared before the wind turns north.'
     ],
     evening:['A sunset over Nipissing with decent cigars. The Ottawa valley has nothing to match it.'],
     rain:['Dreadful drizzle. Keeps the steam launch tied up and ruins my croquet lawn.'],
     winter:['Naturally I winter in Toronto. Only lunatics and teamsters stay north past November.'],
     known:['Ah, a competent sort. Should you ever tire of wandering, my timber office always needs reliable hands.'],
     trouble:[
      'Outrageous! Garrett! Escort this ruffian off my property immediately!',
      'Do you have any idea who owns half the timber rights on this shore?'
     ],
     about:[
      'Harold Vance is an adequate bookkeeper, provided nobody inspects his arithmetic too closely.',
      'Garrett keeps this dock cleaner than the governor’s yacht club.'
     ]
    }
   },
   {
    id:'garrett',name:'Garrett Mooney',sex:'m',age:45,craft:'caretaker',
    looks:'navy jersey, varnish brush in hand, wry glint in his eye',temper:'dry',
    day:[[6,'jetty','varnishes rail'],[11,'slip','pumps bilge'],[16,'kitchen','splits wood'],[21,'slip']],
    home:'slip',
    trade:{sells:{oil:42,cloth:46,peg:17},buys:{wood:20,fish:22,maple:250}},
    lines:{
     hello:[
      'Three coats of spar varnish on a pier railing nobody uses nine months of the year. Pays steady, though.',
      'Mr. Bramwell likes to point his spyglass at Callander and pretend he can count the logs by eye.',
      'Tie up on the far side of the jetty if you’ve got pitch on your gunwales.'
     ],
     again:[
      'Polished the brass cleats twice before noon. Still waiting for the big yacht to leave North Bay.',
      'You hear that bell over at All Saints? Quiet all week! Best sleep I’ve had since April.'
     ],
     evening:['Once the boss pours his evening glass, I take the skiff out for walleye in peace.'],
     rain:['Rain gives me an excuse to put the varnish brush down and brew real tea.'],
     winter:['I stay here all winter shovelling snow off the lodge roof while the boss sits by a Toronto radiator.'],
     known:['Always glad to see a working traveller instead of another Ottawa shareholder.'],
     trouble:[
      'Easy now! Don’t make me hit you with an oak boathook!',
      'Take your quarrel down the rocks before the old man faints!'
     ],
     about:[
      'Eleanor cooks fish so fine Mr. Bramwell thinks he’s dining at the Queen’s Hotel.',
      'One of Bramwell’s clerks dropped a payroll cipher somewhere along the Tarn road last autumn. Still hasn’t turned up.'
     ]
    }
   },
   {
    id:'eleanor',name:'Eleanor Walsh',sex:'f',age:38,craft:'house cook',
    looks:'crisp white apron, lemon-scented hands, raised eyebrow',temper:'tart',
    day:[[6,'kitchen','bakes rolls'],[11,'lodge','sets lunch'],[16,'kitchen','roasts trout'],[21,'kitchen']],
    home:'kitchen',
    trade:{sells:{mapletrout:70,chowder:84,oatcakes:70},buys:{fish:24,berries:46,sugar:38,meat:76}},
    lines:{
     hello:[
      'Back door for trades, front door for gentlemen in white cuffs. I much prefer the back door.',
      'Bring me fresh lake trout or ripe blueberries and I’ll pay better than any store on the road.',
      'Mr. Bramwell insists on maple-glazed trout every Friday, even when the wind’s too wild to launch a skiff.'
     ],
     again:[
      'Got fresh fish in your creel? Lay it on the ice block before the dog smells it.',
      'I slip extra oatcakes to Garrett so he doesn’t starve while varnishing railings.'
     ],
     evening:['Silver polished, pans scoured, and the breeze off South Bay smells like pine.'],
     rain:['Good evening for baking tarts while the porch stays empty.'],
     winter:['I head back to Callander once the lodge shutters go up in October.'],
     known:['Step round to the kitchen stoop. I kept a slice of trout warm for you.'],
     trouble:[
      'Out of my kitchen yard with that iron right this minute!',
      'Garrett! Bring the boathook!'
     ],
     about:[
      'Young Teddy thinks he’s a naval officer because Mr. Bramwell bought him a brass-button cap.',
      'Julian the painter over on Durrell Point trades me wild blueberries for linseed rags.'
     ]
    }
   },
   {
    id:'teddy',name:'Teddy Larkin',sex:'m',age:19,trade:'launch boy',
    looks:'oversized yachting cap with brass buttons, grease under his nails',temper:'eager',
    day:[[7,'slip','polishes brass'],[12,'kitchen','eats'],[14,'jetty','coils lines'],[21,'slip']],
    home:'slip',
    lines:{
     hello:[
      'You ought to see the steam launch when she returns from refit! Mahogany trim and a copper boiler!',
      'Mr. Bramwell lets me steer her clear of the shoals whenever the guests aren’t watching.',
      'See that blue ridge across the water? That’s Callander Bay right over there!'
     ],
     again:[
      'Coiled every hawser in neat Flemish spirals today. Garrett only grunted once, which means I did great.',
      'You racing Toby Brennan’s watch? Bet our launch could beat him if the coal’s dry!'
     ],
     evening:['Polishing brass till it catches the sunset. Best summer job on the lake.'],
     rain:['I keep the brass binnacle wrapped in canvas so the rain can’t spot it.'],
     winter:['In winter I go back to school in North Bay and dream about steam engines.'],
     known:['Hey! Always glad to talk boats with somebody who’s actually crossed the main reach!'],
     trouble:[
      'Hey! Keep clear of the boathouse!',
      'Garrett! Help on the pier!'
     ],
     about:[
      'Eleanor’s maple trout is worth scrubbing bilges twice a week.',
      'Sometimes we hear a cracked fog-bell ringing way west near Frank’s Bay on quiet nights.'
     ]
    }
   }
  ],
  finds:[
   {id:'yacht-locker',x:12,z:11,y:.8,label:'Check the varnished dock chest',text:'A polished flask of juniper cordial and two clean lengths of canvas.',give:{cordial:1,cloth:2}}
  ]
 },

 {
  // Inspired by the real 1880s CPR limestone kiln on Little Manitou Island (docs/history.md).
  id:'manitou-lime',size:'cluster',kind:'Island limestone kiln',on:'island',
  name:'Manitou Lime Works',x:24980,z:-1620,yaw:1.83,r:22,
  text:'Buff limestone blocks pried straight from an ancient sea floor, stacked beside a stone-burner’s cabin and lime barrels waiting to be skidded down to the scow landing.',
  buildings:[
   {id:'cabin',type:'cabin',x:-6,z:-6,a:.2,name:'Quarryman’s Cabin',paint:0x766c5f,seed:60,open:true},
   {id:'shed',type:'hut',x:10,z:-4,a:-.3,name:'Lime Barrel Shed',paint:0x8e877a,seed:61,open:false},
   {id:'slip',type:'boathouse',x:-11,z:11,a:.25,name:'Scow Gear Shed',paint:0x5f5a52,seed:62,open:false}
  ],
  props:[
   {id:'kiln-fire',type:'fire',x:2,z:0,a:0},
   {type:'stones',x:-9,z:5,a:.4},
   {type:'barrels',x:8,z:5,a:-.2},
   {type:'crates',x:12,z:2,a:.1},
   {type:'woodpile',x:-12,z:-1,a:.3},
   {type:'sledge',x:0,z:6,a:.2},
   {type:'stones',x:-5,z:6,a:.3},
   {type:'stones',x:6,z:8,a:-.4},
   {type:'barrels',x:5,z:2,a:.2},
   {type:'barrels',x:-5,z:2,a:-.2},
   {type:'cart',x:-3,z:11,a:.25},
   {type:'lantern',x:-2,z:8,a:0},
   {type:'lantern',x:3,z:9,a:0},
   {type:'sign',x:4,z:11,a:-.25}
  ],
  paths:[
   [0,-6,0,22,1.6],
   [-6,-4,10,-4,1.2]
  ],
  beasts:[
   {kind:'goat',x:-11,z:9,n:2}
  ],
  people:[
   {
    id:'angus',name:'Angus McTavish',sex:'m',age:55,craft:'lime burner',
    looks:'white lime dust in his beard and boots, iron poker in hand',temper:'gruff',
    day:[[6,'kiln-fire','stokes kiln'],[12,'cabin','eats'],[14,'shed','heads barrels'],[21,'cabin']],
    home:'cabin',
    trade:{sells:{stone:24,bar:80,charcoal:45},buys:{wood:20,food:22,oil:42}},
    lines:{
     hello:[
      'Stay upwind of the kiln! We’re burning ancient stone seashells into mortar for the North Bay railway.',
      'See those curved shells in the buff rock? A whole sea floor sat here before the first pine sprouted.',
      'Three river-pirates have camped on the west point of this island and keep robbing our lime scows!'
     ],
     again:[
      'Keep your water canteen tight. Lime dust gets in your throat faster than coal smoke.',
      'Once those scow-raiders are chased off the point, Duncan at Goose Island needs our tally bills.'
     ],
     evening:['Kiln glows dull orange till midnight. Keeps the island warmer than a hearth.'],
     rain:['Cover the slaked barrels first! Wet quicklime heats up hot enough to set a scow on fire!'],
     winter:['We burn till ice locks the channel, then haul the last casks over the snow by horse.'],
     known:['Solid boots and no fear of lime dust. You’re alright in my book.'],
     trouble:[
      'Start a fight beside a lime kiln and you’ll walk out whiter than a ghost!',
      'Put that iron down before my quarrymen drop a sledgehammer on your toe!'
     ],
     about:[
      'Young Paolo splits limestone cleaner than any man on the lake.',
      'Keep clear of the old speaking holes over on Great Manitou when the swell rises. Gives folk the shivers.'
     ]
    }
   },
   {
    id:'paolo',name:'Paolo Ferraro',sex:'m',age:34,trade:'quarryman',
    looks:'stone-dusted cap, iron star-drill tucked in his sash, steady smile',temper:'steady',
    day:[[6,'kiln-fire','splits rock'],[12,'cabin','cooks pasta'],[14,'slip','loads sledge'],[21,'cabin']],
    home:'cabin',
    lines:{
     hello:[
      'Tap, turn, tap, turn. Good buff limestone splits like bread when you read the bedding line.',
      'Half the bridge piers east of North Bay are stuck together with stone we pulled off this ledge.',
      'My cousins are grading track along the north road. I prefer the island breeze.'
     ],
     again:[
      'Fourteen barrels headed and dry. Ready for the scow soon as the point is clear.',
      'Watch your step on the shale slope down to the landing.'
     ],
     evening:['I sit on the warm stone wall at dusk and watch the steamer lights pass White Stair.'],
     rain:['Wet limestone turns slick as grease. Better work under the shed roof today.'],
     winter:['I head back to the railway grading gang when the bay freezes over.'],
     known:['Good to see a friendly craft off the point!'],
     trouble:[
      'Hey! Keep that weapon away from our barrels!',
      'Put it down before you meet a four-pound quarry hammer!'
     ],
     about:[
      'Angus talks rough, then slips extra bacon into every man’s lunch pail.',
      'Those goats eat anything, including half of Hughie’s tally sheet yesterday.'
     ]
    }
   },
   {
    id:'hughie',name:'Hughie MacLean',sex:'m',age:29,trade:'scowman',
    looks:'chalk-white boots, leather gloves, squinting eyes',temper:'wry',
    day:[[7,'slip','checks ropes'],[11,'shed','rolls barrels'],[16,'kiln-fire','chops cordwood'],[21,'cabin']],
    home:'cabin',
    lines:{
     hello:[
      'Roll a three-hundred-pound lime barrel down a rocky path without bouncing it into the lake. Builds character.',
      'Those three raiders pinched two casks of lime and my spare oars Tuesday. Hope it rains on their boat!',
      'If a scow takes water with quicklime aboard, you jump first and think later.'
     ],
     again:[
      'Oars patched, scow bailed, just waiting for the point to be safe.',
      'Duncan over on Goose Island is waiting on our spring lime tally.'
     ],
     evening:['White Stair light winks right across the channel once dark falls. Good company.'],
     rain:['Quicklime and rain are bad neighbours. Tarps tied down double tonight.'],
     winter:['Sledding lime over ice beats rowing against a headwind any day.'],
     known:['You handle rough water better than half the freight crews out of Callander.'],
     trouble:[
      'Step off! We’ve had enough trouble with raiders this week!',
      'Drop that right now!'
     ],
     about:[
      'That old stone kiln rim over on Great Manitou burned mortar for the very first rail shed in North Bay.',
      'Minnie brings us fresh fish whenever the chop lets her paddle out.'
     ]
    }
   },
   {
    id:'minnie',name:'Minnie Shaw',sex:'f',age:43,craft:'island cook',
    looks:'red wool scarf, stoneware jug on her hip, brisk laugh',temper:'cheerful',
    day:[[6,'cabin','bakes bannock'],[11,'kiln-fire','hangs kettle'],[16,'cabin','salts fish'],[21,'cabin']],
    home:'cabin',
    trade:{sells:{spitfish:34,peasoup:52,sprucebeer:34},buys:{meat:74,berries:44,grain:22}},
    lines:{
     hello:[
      'Lime dust gets into everything except my soup pot, because I keep a stone on the lid!',
      'Three quarrymen and two goats eat as much as a logging camp. Care for a mug of spruce beer?',
      'Those goats keep us in milk and eat every juniper bush round the cabin.'
     ],
     again:[
      'Bring me fresh berries from the mainland next time you sail out and I’ll double your spruce beer.',
      'Heard the raiders on the west point yelling at each other over burnt beans last night. Amateurs.'
     ],
     evening:['Best stewpot on the Manitous is right here on the hearth.'],
     rain:['Snug inside when the wind howls off the open reach.'],
     winter:['We pack up before Christmas and rent a warm cottage near Callander till April.'],
     known:['Welcome back to the island! Pull up a barrel and have a warm plate.'],
     trouble:[
      'Get that weapon out of my doorway before I toss hot soup on your knees!',
      'Angus! Paolo! Unwelcome company!'
     ],
     about:[
      'Angus pretends he can’t stand the goats, then feeds them carrot tops behind the shed.',
      'Paolo’s pasta puts my dumplings to shame, though I’d never tell him to his face.'
     ]
    }
   }
  ],
  finds:[
   {id:'fossil-shelf',x:-10,z:5,y:.7,label:'Inspect the fossil limestone tray',text:'Two neat pieces of pale sea-shell stone and a forgotten quarryman’s chisel.',give:{stone:3,tools:1}}
  ],
  jobs:[
   {
    id:'manitou-lime.scow-raiders',giver:'angus',title:'Raiders on Little Manitou',kind:'bandits',
    offer:'Three scow-raiders have squatted less than half a mile north-northwest of here on the rocky west point of Little Manitou and been holding up our lime boats. Drive those three off the point, then carry our sealed lime tally west across the water to Duncan MacAllister at Goose Island Landing.',
    ask:'Clear the scow-raiders and deliver the tally',
    steps:[
     {do:'clear',x:24625,z:-2195,n:3,grade:2,who:'the scow-raiders',log:'Drive off the three scow-raiders camped on the west point of Little Manitou.'},
     {do:'carry',parcel:'a wax-sealed lime tally',to:'goose-island-landing.duncan',text:'Manitou’s clear and the tally’s dry! Good work, friend. I’ll signal the freight tug tomorrow morning.',log:'Carried the lime tally safely to Duncan MacAllister at Goose Island Landing.'}
    ],
    reward:{gold:40,stone:4,oil:2},
    after:'Channel’s open again and the railway mortar’s moving! Here’s your silver, clean of lime dust.'
   }
  ]
 },
 {
  id:'wanigan-village',size:'cluster',kind:'Floating logging wanigan',on:'water',floating:true,
  name:'Booth’s Floating Wanigan',x:15200,z:-8400,y:.45,yaw:.35,r:40,view:1500,
  text:'Three chained, patched white-pine cribs riding the Beaucage swell after the alligator tug threw a crankpin. Woodsmoke leans off the tall stovepipe, laundry snaps between the shanties, a cookhouse hog grunts by the vegetable tubs, and a waterlogged pine deadhead nudges the boom-gate slip.',
  decks:[
   {x:0,z:-1.0,w:17.6,d:14.8,y:0},
   {x:0,z:8.6,w:10.6,d:4.8,y:0},
   {x:-11.4,z:1.4,w:5.4,d:8.8,y:0}
  ],
  beacons:[
   {x:.2,z:4.4,y:12.8,colour:0xffbe55,size:28,night:true,flame:true},
   {x:-4.6,z:10.4,y:2.5,colour:0xffa64d,size:4.2,night:true,flame:true},
   {x:4.6,z:10.4,y:2.5,colour:0xffa64d,size:4.2,night:true,flame:true}
  ],
  buildings:[
   {id:'cookhouse',type:'cookhouse',x:-3.8,z:-4.2,a:0,y:0,w:6.4,d:5.2,name:'The Beaucage Cookhouse',paint:0x7d3f2d,seed:41,open:true},
   {id:'bunkhouse',type:'cabin',x:4.0,z:-3.9,a:-.08,y:0,w:6.6,d:5.0,name:'River-Drivers’ Shanty',paint:0x8a7254,seed:42,open:true}
  ],
  beasts:[
   {id:'wanigan-pig',kind:'pig',x:-6.6,z:2.4,r:1.1}
  ],
  props:[
   {id:'wanigan-raft',type:'raft',custom:'wanigan-raft',x:0,z:0,a:0,fixed:true},
   {id:'triangle-post',type:'lantern',x:-1.0,z:1.9,a:0,fixed:true},
   {id:'pier-lantern-w',type:'lantern',x:-4.6,z:10.4,a:0,fixed:true},
   {id:'pier-lantern-e',type:'lantern',x:4.6,z:10.4,a:0,fixed:true},
   {id:'woodpile',type:'woodpile',x:-7.6,z:-3.4,a:1.57,fixed:true},
   {id:'washing',type:'washing',x:.1,z:-5.6,a:0,fixed:true},
   {id:'nets',type:'nets',x:7.6,z:-.2,a:1.57,fixed:true},
   {id:'barrels',type:'barrels',x:-6.8,z:-.6,a:.3,fixed:true},
   {id:'crates',type:'crates',x:7.2,z:2.8,a:-.25,fixed:true},
   {id:'deck-bench',type:'bench',x:1.8,z:2.8,a:-.35,fixed:true},
   {id:'chop-stump',type:'stump',x:-7.2,z:-5.8,a:0,fixed:true}
  ],
  paths:[
   [-3.8,.1,4.0,.0,1.3],
   [0,-.2,0,9.8,1.5],
   [-3.8,1.6,-10.2,1.6,1.2],
   [0,7.8,3.6,7.8,1.2]
  ],
  doings:[
   {
    id:'windlass',do:'turn',x:3.6,z:8.2,reach:3.0,label:'Heave the boom-gate windlass',fixed:true,
    pair:{
     kind:'work',stateKey:'windlass',wait:10,reach:9,leave:6.5,
     resident:'callie',residentName:'Callie MacLeod',
     verb:'Heave the windlass with',solo:'Heave with Callie MacLeod',secs:18,sound:'creak',
     tale:'wanigan-deadhead-heaved',good:'peasoup',
     bonusLine:'Odilon slides two hot tins of pea soup through the cookhouse window.',
     waitMsg:'You lean on the oak windlass spokes. Waiting up to {wait} s for a second hand, or press again to {solo}.',
     hostMsg:'You and {partner} lean into the oak spokes together. The iron ratchet clacks and the waterlogged pine deadhead rolls clean onto the timber skid!',
     guestMsg:'You catch the opposite spoke beside {partner}. Together you heave the heavy pine deadhead clear of the boom-gate rollers!',
     soloMsg:'{resident} spits on her palms and takes the far spoke with you. The waterlogged deadhead groans halfway up the skid; she says two visitors’ shoulders would roll it clean onto deck.'
    }
   },
   {
    id:'ring-triangle',do:'ring',x:-1.0,z:1.9,reach:2.6,label:'Strike the iron dinner triangle',fixed:true,sound:'metal',
    lines:[
     'The forged iron triangle rings clear across three miles of open water. Inside the cookhouse a kettle lid rattles.',
     'Three sharp notes walk downwind across the log boom. Odilon shouts from the stove that pea soup waits for nobody.',
     'A herring gull lifts off the boom-stick to see whether salt pork is flying.'
    ]
   },
   {
    id:'pump-forge',do:'pump',x:-10.6,z:1.8,reach:2.6,label:'Work the deck forge bellows',fixed:true,sound:'fire',
    lines:[
     'The leather bellows wheeze and the heaped charcoal bed roars orange-white under the timber smithy shed.',
     'Bright sparks skate across the tar-patched planks and hiss into the lake.',
     'Toby lays a bent toggle-link into the glowing heart of the coals and gives you a quiet nod.'
    ]
   }
  ],
  people:[
   {
    id:'odilon',name:'Odilon Bélanger',sex:'m',age:56,craft:'camp cook',
    looks:'flour-dusted apron tied over wool trousers, iron ladle tucked in his belt',temper:'proud',
    day:[[5,'cookhouse','stirs pea soup'],[11,'triangle-post','watches the water'],[12,'cookhouse','cooks dinner'],[18,'deck-bench','drinks tea'],[22,'cookhouse']],
    home:'cookhouse',
    trade:{sells:{peasoup:18,bannock:14,sprucebeer:22,oil:38},buys:{fish:22,wood:24,berries:44}},
    lines:{
     hello:[
      'Tie your painter tight to the oak bitt, my friend. A bowl of hot pea soup tastes twice as good with thirty feet of Nipissing under your boots.',
      'Our tug threw a crankpin off Beaucage two weeks back, so we dropped anchor and kept the stove lit. Come inside out of the wind.',
      'If you ring my iron triangle outside dinner hour, you wash six tin plates. That is shanty law.'
     ],
     again:[
      'Back off the open water already? The kettle never went cold. Step in and warm your thumbs.',
      'Good, you rowed straight this time. Last visitor nearly took off my dish-shelf with his bow.'
     ],
     evening:['At dusk the whole Beaucage basin turns to pewter, and my stove-pipe smoke smells half a league downwind.'],
     rain:['Rain on the tin roof, dry cedar in the firebox, salt pork in the pot. Let the lake complain.'],
     winter:['Before the hard freeze the tug hauls our cribs into Callander Bay. Until then, the soup stays thick.'],
     known:['Aha, the steady oarsman! I kept a corner of the bannock pan warm for you.'],
     trouble:[
      'Put that iron away on my deck! One hole in a boom-log and we all swim with the soup kettle.',
      'No roughhouse near my stove, or I chase you back to your skiff with a wet mop.'
     ],
     about:[
      'J.R. Booth’s pine booms have crossed this basin since the eighties, chained stick to stick with a cookhouse wanigan riding tail.',
      'Callie bosses the boom chains and Toby welds the iron dogs on the west float. I keep both of them, and that spotted hog, well fed.'
     ]
    }
   },
   {
    id:'callie',name:'Callie MacLeod',sex:'f',age:38,role:'boom boss',
    looks:'rolled flannel sleeves, brass tally rule on a lanyard, corked boots left by the shanty door',temper:'dry',
    day:[[6,[2.8,7.8],'checks the boom chains'],[12,'cookhouse','eats dinner'],[14,[2.4,6.6],'tends the windlass'],[19,'bunkhouse','keeps tally'],[22,'bunkhouse']],
    home:'bunkhouse',
    lines:{
     hello:[
      'Mind the wet pine edge by the slip. We have a four-ton deadhead wedged against the boom rollers and only half a crew to heave it.',
      'Welcome aboard the Beaucage Wanigan. No granite island under us here, just cedar cribbing, chain iron, and ten metres of clear water.',
      'If you have a friend in a second skiff, bring them to the windlass. Two pairs of shoulders roll that deadhead clean onto deck.'
     ],
     again:[
      'Boom ring is holding tight today, though the west swell keeps chewing the toggle pins.',
      'Glad to see another bow out in the empty east water. Passing skiffs are our only newspaper.'
     ],
     evening:['We hoist the high mast lantern before dark so any packet a mile off sees our pine boom in good time.'],
     rain:['Wet pine turns slick as tallow. Keep your boots on the patched centre planks.'],
     winter:['Come November we double-chain every stick and wait for the alligator tug to tow us clear before skim ice sets.'],
     known:['You know the feel of a windlass spoke now. Anytime you pass the Beaucage drift, there is a tie-up cleat with your name on it.'],
     trouble:[
      'Steady now. A peavey hook reaches farther than you think.',
      'Keep your quarrel off my timber crib or I cut your painter loose.'
     ],
     about:[
      'Every spring thousands of white-pine logs come down into Nipissing and ride inside booms like ours toward the mills.',
      'Toby Marsh forged half these boom chains by hand on that west pontoon. Never once dropped his hammer in the lake, either.'
     ]
    }
   },
   {
    id:'toby',name:'Toby Marsh',sex:'m',age:44,craft:'river smith',
    looks:'soot-dark leather apron, scarred knuckles, wool cap pulled low over his ears',temper:'quiet',
    day:[[6,[-10.2,1.6],'hammers boom chains'],[12,'cookhouse','eats dinner'],[13,[-10.2,1.6],'forges iron dogs'],[18,'pier-lantern-w','trims the wicks'],[21,'bunkhouse']],
    home:'bunkhouse',
    trade:{sells:{bar:84,tools:74,wedge:46,charcoal:18},buys:{ore:34,wood:20}},
    lines:{
     hello:[
      'Careful of the hot scale on the west float. I keep a double bed of brick and wet clay under the hearth so the raft does not catch.',
      'Toggle-chains, rafting dogs, pike-pole ferrules. Out here if an iron link snaps, you weld it before the swell opens the boom.',
      'Give the bellows a couple of pulls if you like. Charcoal takes the damp fast on open water.'
     ],
     again:[
      'Anvil rings clearer over deep water than it ever did in a town shop. Hear it echo off the clouds.',
      'Need a wedge dressed or a spare iron bar? Step onto the west pontoon.'
     ],
     evening:['I bank the coals with lake water at dusk and trim both landing lanterns before supper.'],
     rain:['Timber windbreak and tin overhead keep the lake spray off my fire, and the wind carries the smoke straight east.'],
     winter:['Cold iron bites back in late autumn. I heat the anvil face with a spare billet before I strike.'],
     known:['You work a steady bellows. Fair iron at fair weight whenever your skiff touches here.'],
     trouble:[
      'Set that down before I quench it in the lake.',
      'Wrong place to start a fight. Everything on this float is oak or hot iron.'
     ],
     about:[
      'Folks on shore laugh at a blacksmith shop bolted to a raft, right until their rudder pintle shears five miles from land.',
      'Odilon claims my coal smoke seasons his pea soup. I tell him it is the other way round.'
     ]
    }
   }
  ],
  finds:[
   {
    id:'boom-tally',x:-3.6,z:-3.8,y:.75,
    label:'Read the Booth boom tally book',
    text:'A grease-thumbed ledger of white-pine booms towed across the Beaucage basin in the 1890s: stick counts, chain links lost to autumn chop, and in the back margin, Odilon’s recipe for sixty-man pea soup. Tucked behind the cover sit two dry cedar tally pegs and six crowns.',
    give:{peg:2,gold:6}
   }
  ]
 },
 {
  id:'survey-barge',size:'cluster',kind:'Channel survey & diving barge',on:'water',floating:true,
  name:'Manitou Shoal Tender',x:19600,z:-2600,y:.45,yaw:-.42,r:40,view:1500,
  text:'Department of Marine Tender No. 4, rolling gently on her anchor chains between the Goose Islands and the Manitous. A tall red-and-white bell-buoy sweeps a Fresnel light at dark, a high oak derrick hangs a salt-green copper diving bell over the rail, and half-awash on dark granite off the bow lies an old riveted boiler.',
  decks:[
   {x:0,z:0,w:10.8,d:19.6,y:0},
   {x:6.6,z:1.8,w:2.8,d:9.6,y:0}
  ],
  beacons:[
   {x:8.6,z:10.4,y:6.73,colour:0xffcf6a,size:17,night:true,sweep:.42,reach:1600},
   {x:4.2,z:8.8,y:2.6,colour:0xffaa55,size:1.5,night:true,flame:true},
   {x:-4.2,z:8.8,y:2.6,colour:0xffaa55,size:1.5,night:true,flame:true}
  ],
  buildings:[
   {id:'chart-cabin',type:'cabin',x:0,z:-5.2,a:0,y:0,w:5.8,d:4.8,name:'Hydrographic Chart Cabin',paint:0x3f5b69,seed:51,open:true},
   {id:'gear-shed',type:'netshed',x:-2.8,z:1.8,a:1.57,y:0,w:3.8,d:3.2,name:'Diving & Buoy Locker',paint:0x8c3b2b,seed:52,open:false}
  ],
  props:[
   {id:'survey-barge',type:'raft',custom:'survey-barge',x:0,z:0,a:0,fixed:true},
   {id:'buoy-post',type:'lantern',x:4.2,z:8.8,a:0,fixed:true},
   {id:'bow-lantern',type:'lantern',x:-4.2,z:8.8,a:0,fixed:true},
   {id:'barrels',type:'barrels',x:-4.1,z:-1.8,a:.2,fixed:true},
   {id:'crates',type:'crates',x:3.8,z:-2.0,a:-.3,fixed:true},
   {id:'woodpile',type:'woodpile',x:3.8,z:-5.8,a:0,fixed:true},
   {id:'nets',type:'nets',x:-4.2,z:-6.4,a:1.57,fixed:true},
   {id:'deck-bench',type:'bench',x:3.2,z:2.4,a:-1.57,fixed:true}
  ],
  paths:[
   [0,-.8,0,7.8,1.3],
   [0,1.8,6.2,1.8,1.2],
   [0,7.4,-3.4,7.4,1.1],
   [0,7.4,3.8,7.4,1.1]
  ],
  doings:[
   {
    id:'diving-bell',do:'dive',x:1.0,z:7.2,reach:3.0,label:'Ride the copper diving bell down (3 min)',fixed:true,
    pair:{
     kind:'dive',stateKey:'dive',wait:10,reach:9,leave:6.5,
     resident:'arthur',residentName:'Captain Arthur Bell',
     verb:'Work the brass air pump for',solo:'Dive while Captain Arthur Bell pumps',secs:180,sound:'plunge',
     tale:'manitou-bottom-seen',good:'oil',
     waitMsg:'Stepping toward the copper diving bell. Waiting up to {wait} s for a pump hand, or press again to {solo}.'
    }
   },
   {
    id:'ring-buoy',do:'ring',x:4.2,z:8.4,reach:2.8,label:'Pull the channel bell-buoy check line',fixed:true,sound:'bell-ship',
    lines:[
     'The red-and-white channel buoy nods in the swell and sends one deep bronze toll walking toward the Manitou Islands.',
     'Four iron clappers kiss the bronze rim; the note hangs low and steady over the steamer channel.',
     'Maren enters the carry in her pocket book: clean tone, true bearing, cage free of weed.'
    ]
   },
   {
    id:'cast-lead',do:'cast',x:-3.6,z:8.4,reach:2.8,label:'Cast the brass sounding lead',fixed:true,sound:'plunge',
    lines:[
     'The hemp line sings through your palm and checks sharp on stone: eight fathoms, bare grey granite, not a grain of sand on the tallow.',
     'Seven and a half fathoms over the reef crown; the brass weight clinks once on iron plate before resting on dark granite.',
     'Eight fathoms and a quarter by the red flannel mark. Cold clear water all the way down to the sunken paddle-tug.'
    ]
   }
  ],
  people:[
   {
    id:'arthur',name:'Arthur Bell',sex:'m',age:63,role:'salvage diver',
    looks:'heavy knit wool jersey, white side-whiskers, brass pocket barometer on a leather strap',temper:'measured',
    day:[[6,[1.2,6.4],'checks the diving rig'],[11,'chart-cabin','reads the charts'],[14,[-2.6,7.0],'watches the clear water'],[18,'deck-bench','rests his knees'],[21,'chart-cabin']],
    home:'chart-cabin',
    lines:{
     hello:[
      'Step up on the starboard float and look at that battered green copper bell. She carries one person thirteen metres down to the granite floor for three full minutes.',
      'Arthur Bell, retired hard-hat diver. Down below our keel rests the broken paddle-tug Wahnapitae, her oak wheel upright in the stone and giant lake sturgeon circling her ribs.',
      'Bring a friend to crank the twin-flywheel air pump while you ride the bell, or I will work the brass handles for you myself.'
     ],
     again:[
      'Water is clear as window glass down on the shelf today. Good lamp visibility through all four bell windows.',
      'Good to see you back aboard. The bell-buoy kept good time all night.'
     ],
     evening:['Once the buoy Fresnel catches at dusk, every packet pilot a mile and a half off sees our amber sweep between Goose Island and the Manitous.'],
     rain:['Rain flattens the small ripple on top, and thirteen metres down in the bell you never feel a drop.'],
     winter:['We lift the bell-buoy off her moorings before the heavy ice moves, or spring breakup drags her halfway to the French River.'],
     known:['You have steady nerves inside a copper bell and good eyes on deep granite. Always welcome on this deck.'],
     trouble:[
      'Easy with that iron near my air hose. A pinhole in canvas costs a diver his lungs.',
      'Keep the peace aboard a marine tender, or take your boat back into the channel.'
     ],
     about:[
      'On 7 November 1893 the steamer John B. Fraser burned over by the Goose Islands to the west of us. Folks still light her memorial lamp on the rocks there.',
      'Down beneath our bow sits the old timber-tug Wahnapitae on a folded granite ledge, her copper ingots spilled beside the wheel and two-metre sturgeon drifting through her cabin.'
     ]
    }
   },
   {
    id:'maren',name:'Maren Lindqvist',sex:'f',age:34,craft:'marine clerk',
    looks:'navy oilskin coat, brass dividers tucked in her breast pocket, ink-stained cuffs',temper:'crisp',
    day:[[6,'chart-cabin','keeps the sounding ledger'],[10,[5.8,2.0],'watches the channel buoy'],[14,'chart-cabin','draws reef bearings'],[18,'buoy-post','checks the lantern'],[22,'chart-cabin']],
    home:'chart-cabin',
    trade:{sells:{oil:38,cloth:44,tools:74,ink:86},buys:{fish:22,peg:26,bar:92}},
    lines:{
     hello:[
      'Welcome aboard Marine Tender No. 4. Step into the chart cabin if you want the true fathom readings between Goose Island and the Manitous.',
      'Every shore and reef out here is hard shield granite, not sand. One misread sounding tears a keel open in three seconds.',
      'We keep spare lamp oil, canvas, and waterproof ink in the locker if your skiff is running short.'
     ],
     again:[
      'Back for a fresh bearing? Barometer fell a tenth since morning, so expect a breeze off the west basin.',
      'The brass lead-line is coiled at the bow if you care to verify our eight-fathom mark yourself.'
     ],
     evening:['I trim the buoy Fresnel lens before sundown. A steady amber sweep carries a full mile and a half across dark water.'],
     rain:['Wet charts curl at the corners, so we keep the cabin stove humming low whenever clouds cross the islands.'],
     winter:['In winter we fair-copy all summer soundings in town and paint the red-and-white buoy cages fresh for May.'],
     known:['Your soundings match our copper plate to the quarter-fathom. Fair prices at the locker anytime.'],
     trouble:[
      'This is a Department of Marine station. Put that weapon away at once.',
      'Do not make me log your skiff in the harbour master’s black book.'
     ],
     about:[
      'Arthur Bell knows every submerged granite ledge on the eastern lake by the feel of the lead line alone.',
      'The Goose Island light lies six kilometres west of us; on a clear night you can see her flame blink when someone stops to tend her.'
     ]
    }
   }
  ],
  finds:[
   {
    id:'sounding-ledger',x:.2,z:-4.8,y:.75,
    label:'Read the 1894 channel sounding ledger',
    text:'Department of Marine sounding sheets for the Goose-to-Manitou steamer track: bare granite reefs marked in fathoms, compass bearings to the November Light kept on the Goose Islands to the west after the loss of the John B. Fraser on 7 November 1893, and neat ink drawings of the sunken timber-tug Wahnapitae resting thirteen metres beneath this barge. Inside the folio sit a bottle of waterproof ink, a flask of lamp oil, and six crowns.',
    give:{ink:1,oil:1,gold:6}
    },
   {
    id:'keeper-mist-log',x:-2.4,z:3.2,y:.95,reach:3.0,once:false,
    label:'Read the Fog-Bell Keeper’s Mist Log',
    text:'A salt-stiff oilskin notebook logging the three-hour Mist-Hook fog rendezvous southeast of Gull Rock.',
    read:w=>[
     'Fog-Bell Keeper’s Mist Log (Manitou Shoal)',
     'A salt-stiff oilskin notebook tied to the Survey Barge rail with brass wire. Entries in cramped pencil note an uncharted fog rendezvous: "Two miles southeast of Gull Rock, halfway between this barge and Sunset Point Pavilion. Never ink it on a Crown chart. Every three hours a cold white wall settles for fifteen minutes; listen for a slow bronze bell, dipped oars, and a voice calling lot numbers. Ten boats lash in a ring, and one black gig keeps no bow lamp. Two hands on the twin brass horns bring an eleventh hull out of the north." Live watch note: '+mistHookHintText(w?.time??0,w?.province?.sites?.state)
    ]
   }
   ]
  },
  {
   id:'floating-pavilion',size:'cluster',kind:'Floating dance pavilion',on:'water',floating:true,
   name:'The Cedar-Cask Pavilion',x:24500,z:1500,y:.48,yaw:.35,r:34,view:1600,
   text:'An octagonal Victorian open-colonnade dance pavilion riding on twenty-four pitched cedar barrels in deep eastern water. By day its cooper mends the brass barrel-organ while the cornetist naps on the bandstand bench; at dusk thirty-two carnival lanterns and a glazed cupola light the waves and waltz music carries half a kilometre across the lake.',
   decks:[
    {x:0,z:0,r:8.6,y:0},
    {x:0,z:10.0,w:3.8,d:4.8,y:0}
   ],
   beacons:[
    {x:0,z:0,y:8.6,colour:0xffc864,size:19,night:true,far:true,reach:1700},
    {x:-1.8,z:11.6,y:2.5,colour:0xffa852,size:4.8,night:true,flame:true},
    {x:1.8,z:11.6,y:2.5,colour:0xffa852,size:4.8,night:true,flame:true}
   ],
   band:{x:0,y:2.8,z:-4.2,r:580,v:1.18,night:['lanterns','nipissing','tune-reel'],day:['tune-lake']},
   buildings:[],
   props:[
    {id:'floating-pavilion',type:'raft',custom:'floating-pavilion',x:0,z:0,a:0,fixed:true},
    {id:'band-bench',type:'bench',x:2.4,z:-3.7,a:-.42,fixed:true},
    {id:'landing-lantern-w',type:'lantern',x:-1.8,z:11.6,a:0,fixed:true},
    {id:'landing-lantern-e',type:'lantern',x:1.8,z:11.6,a:0,fixed:true},
    {id:'refreshment-table',type:'table',x:-5.4,z:1.6,a:1.35,fixed:true},
    {id:'side-bench',type:'bench',x:5.4,z:1.8,a:-1.35,fixed:true}
   ],
   paths:[
    [0,11.6,0,1.5,1.6],
    [0,1.5,0,-3.4,1.4],
    [-4.8,1.6,4.8,1.6,1.4]
   ],
   doings:[
    {
     id:'waltz',do:'dance',x:0,z:.6,reach:4.5,radius:2.15,centre:{x:0,z:.6},flag:'cedar-cask-waltz',
     label:'Take the maple floor for a waltz',fixed:true,sound:'step-wood',
     pair:{
      kind:'dance',wait:10,reach:10,leave:7,
      resident:'celeste',residentName:'Céleste Moreau',
      verb:'Waltz with',solo:'Waltz with Céleste Moreau',secs:26,sound:'step-wood',
      tale:'cedar-cask-waltz',good:'oil',
      waitMsg:'Stepping onto the maple floor. Waiting up to {wait} s for a partner, or press again to {solo}.'
     },
     lines:[
      'Céleste takes your hand as the twenty-four barrels lift on a slow swell; three-four time feels twice as light when the floor rises under every turn.',
      'You glide round the inlaid brass compass rose while the lantern garlands swing slow golden arcs over the varnished maple.',
      'Even a daytime step rehearsal feels festive out here, with gulls banking above the cupola and cedar staves creaking on the beat.'
     ],
     again:[
      'Your footwork already anticipates the lake roll. Céleste laughs and spins you cleanly past the refreshment table.',
      'One more turn across the octagonal floor while the brass organ pipes answer across dark water.'
     ]
    },
    {
     id:'mend-organ',do:'pump',x:0,z:-4.2,reach:2.8,label:'Mend and crank the brass barrel-organ',fixed:true,sound:'bell-ship',
     lines:[
      'You seat a loose cedar flue pipe, pump the leather bellows, and turn the brass flywheel: eleven pipes open in a bright shivering waltz chord across the water.',
      'A dab of beeswax on the pinned oak barrel frees a sticking brass tooth; the treble pipes ring true all the way to the east buoys.',
      'Hector nods approvingly as the flywheel hums steady: clean wind pressure, dry valves, ready for dusk.'
     ]
    },
    {
     id:'rehearse',do:'ring',x:-2.4,z:-3.2,reach:2.8,label:'Tap the baton for a daytime rehearsal',fixed:true,sound:'step-wood',
     lines:[
      'One-two-three, one-two-three! You tap the brass baton on the music stand and Céleste counts out a crisp afternoon rehearsal against the lake swell.',
      'Hector marks the bar line in pencil: hold the half-beat when a west roller lifts the starboard barrels, then glide on the drop.',
      'The practice fiddle answers from the east rail; half a dozen gulls wheel low to see what the tapping is about.'
     ]
    },
    {
     id:'nudge-gaspard',do:'ring',x:2.4,z:-3.5,reach:2.8,label:'Nudge Gaspard on the bandstand bench',fixed:true,sound:'creak',
     lines:[
      'Gaspard lifts one brim of his straw boater: "Played till two for the timber boats. Wake me when the first cupola lamp catches, friend."',
      'A brass cornet rolls softly against his boot as he mutters a three-four bar in his sleep and settles back into the velvet cushion.',
      '"Check the third valve oil if you are up," Gaspard mumbles without opening his eyes. "A dry cornet carries half as far over water."'
     ]
    }
   ],
   people:[
    {
     id:'hector',name:'Hector Beaulieu',sex:'m',age:59,craft:'cooper & bandmaster',
     looks:'rolled linen shirtsleeves, leather cooper apron over Sunday waistcoat, brass tuning fork in his pocket',temper:'warm',
     day:[[6,[.6,-3.6],'mends the barrel-organ'],[11,[4.8,2.4],'checks the barrel lashings'],[14,[-1.8,-2.8],'runs afternoon rehearsal'],[18,[0,-3.4],'conducts the dusk waltz'],[22,[.2,-3.4],'cranks the lantern waltz']],
     trade:{sells:{oil:36,sugar:28,cloth:46},buys:{fish:24,peg:28,wood:20}},
     lines:{
      hello:[
       'Welcome aboard The Cedar-Cask Pavilion! Twenty-four pitched white-cedar puncheons in two iron-hooped rings, and not one penny of shore rent.',
       'Hector Beaulieu, cooper by trade and bandmaster by stubbornness. Step up to the barrel-organ if you want to help mend a flue pipe before sundown.',
       'Come back at dusk when all thirty-two lanterns catch and the cupola glows like a warm lighthouse; you can hear our waltz half a kilometre across the water.'
      ],
      again:[
       'Glad to see your skiff tied off again. The maple floor took two coats of linseed oil yesterday and dances like silk.',
       'Bring a friend onto the floor anytime; two partners make the compass rose spin properly.'
      ],
      evening:['Every lantern is trimmed and the cupola glass is throwing gold straight across the swells. Take a partner onto the maple!'],
      rain:['Our bell-cast octagonal roof throws rain clear past the outer rails; a dry waltz in a warm summer shower is the finest thing on Nipissing.'],
      winter:['Before November freeze-up we haul the twenty-four barrels ashore and stack the gingerbread arches numbered one to eight.'],
      known:['You know our beat and you have steady sea-legs on maple boards. Fair trades at the refreshment counter anytime.'],
      trouble:[
       'Leave iron weapons in your skiff! Nobody punctures my cedar barrels or spoils a waltz.',
       'Put that away before the band stops playing and we cast your painter adrift.'
      ],
      about:[
       'I built this pavilion in ninety-four after the shore landlords doubled dock fees and banned fiddles past ten. Out here in fourteen metres of water the only neighbour is the wind.',
       'Every barrel beneath your boots is pitched tight with pine resin and bound in double iron hoops; she lifts and rolls gentle as a cradle.'
      ]
     }
    },
    {
     id:'celeste',name:'Céleste Moreau',sex:'f',age:31,craft:'dance mistress',
     deals:[
      {
       say:'Have you heard rumours of a fog rendezvous out on the reach?',
       sound:'page',
       reply:'Keep your voice down by the rail. About once every three hours a thick white wall settles two miles southeast of Gull Rock, halfway between here and the Survey Barge. Fifteen minutes before it gathers you can smell cold pine-pitch, wet wool, and burnt lamp-oil drifting on the water. Then a bronze bell tolls, oars knock in the white, and ten boats lash in a ring where nobody asks names. They say the Survey Barge keeps a pencil log of the hours, and watch out for an unlit black gig that has no business being there.'
      }
     ],
     looks:'cream cotton blouse, pleated crimson skirt, fiddle tucked under one arm, ribbons pinned in her dark hair',temper:'lively',
     day:[[6,[2.2,1.8],'rehearses waltz steps'],[10,[-4.6,1.4],'rosins her bow'],[14,[-2.0,-2.8],'calls daytime rehearsal'],[18,[.4,5.4],'greets evening boats'],[22,[2.0,1.6],'leads the night waltz']],
     lines:{
      hello:[
       'Step straight onto the octagonal maple! If you brought a companion, press E together on the compass rose and we will play you a full waltz.',
       'Céleste Moreau. If you sailed out solo, press twice and I will take the floor with you myself.',
       'By day we rehearse footwork for the rolling barrels; by dusk the lanterns come alive and every boat within half a kilometre turns her helm toward the music.'
      ],
      again:[
       'Back for another turn? Keep your knees soft on the crest of each swell and your turn stays smooth as glass.',
       'Gaspard is still snoring on the bandstand bench if it is daylight, so tap the music stand to start a daytime rehearsal.'
      ],
      evening:['Listen to how clear the brass pipes carry over flat evening water! Come take the maple floor while the lanterns are bright.'],
      rain:['Rain on the bell-cast shingle roof sounds like a snare drum keeping tempo for us. Step inside the colonnade and stay dry.'],
      winter:['All winter I teach waltz steps in town parlours, counting the weeks until Hector launches the barrels again in May.'],
      known:['Best dancer on the eastern lake! Whenever your lantern shows on the water we save you the opening waltz.'],
      trouble:[
       'This is a dance floor, not a tavern brawl. Put that away at once.',
       'No blades under the lanterns. Step back to your boat if you want a fight.'
      ],
      about:[
       'Waltzing on land is easy because the floorboards never move. Out here the barrels rock two degrees with every wave, and once you feel it you never want a stiff hall again.',
       'When dusk settles, our glazed cupola sits eight metres above the lake so sailors spot the amber glow more than a kilometre away.'
      ]
     }
    },
    {
     id:'gaspard',name:'Gaspard Leduc',sex:'m',age:44,craft:'cornetist',
     looks:'tilted woven straw boater, unbuttoned navy band jacket, polished brass cornet slung on a cord',temper:'easygoing',
     day:[[6,'band-bench','asleep in the bandstand'],[17,[2.0,-3.2],'polishes his brass cornet'],[19,[2.2,-3.4],'plays cornet for the waltz'],[2,'band-bench','dozes after the last set']],
     lines:{
      hello:[
       'Mmm? Oh, daylight already. Gaspard Leduc, first cornet and second napper. We played five encores last night for a pair of timber skiffs.',
       'If the sun is high I am storing up breath on the bandstand bench. Come back at dusk and you will hear my brass bell half a kilometre down the east reach.',
       'Hector lets visitors crank and mend the barrel-organ by day if you want to hear the pipes speak before sundown.'
      ],
      again:[
       'Still waking up, friend. Did Hector get that third treble pipe seated properly yet?',
       'At dusk the air cools over the lake and a single cornet note skips right across the water like a flat stone.'
      ],
      evening:['Wide awake now! Brass polished, valves oiled, and the lantern garlands glowing gold. Let us give the lake a proper waltz!'],
      rain:['Best nap in the province is on this velvet bench with rain drumming on the cedar cupola overhead.'],
      winter:['In winter I mend reeds and leather bellows by the stove, dreaming of open water and warm lantern glass.'],
      known:['Always good to see a friend who knows both the daytime naps and the midnight waltzes.'],
      trouble:[
       'Easy there, do not dent my cornet bell. Put that weapon up.',
       'Take that noise back to shore; this bench is for music and honest sleep.'
      ],
      about:[
       'People ask why I sleep right in the bandstand all afternoon. Because the gentle barrel rock under these planks beats any featherbed on shore.',
       'Hector built the curved cedar sounding-board behind us like a shell so every bar of brass and fiddle flies straight out across the water.'
      ]
     }
    }
   ],
   finds:[
    {
     id:'tune-roll',x:-1.8,z:-4.2,y:.9,
     label:'Read Hector’s 1894 barrel-organ tune roll',
     text:'A pinned cedar-and-brass music roll inked in Hector Beaulieu’s careful hand: "Built June 1894 on twenty-four pitched cedar puncheons out past the east shoals, where no landlord can hush a fiddle. Rehearsals at two, organ-mending at noon, Gaspard asleep till five, lanterns lit at sundown." Tucked beside the brass tuning key are a flask of lamp oil, a parcel of maple sugar, and eight crowns.',
     give:{oil:1,sugar:1,gold:8}
    }
   ]
  },
  {
   id:'mist-hook',size:'cluster',kind:'Fog-only open-water rendezvous',on:'water',floating:true,uncharted:true,fogOnly:true,noBeacon:true,
   name:'The Mist-Hook Fog Rendezvous',x:MIST_X,z:MIST_Z,y:.42,yaw:.20,r:34,view:640,
   text:'An uncharted ring of ten lashed boats and a weathered cedar bell-float that only gathers out of empty open water when dense lake fog settles, about once every three hours. You hear the slow bronze bell, dipped oars, and a low voice calling lot numbers long before the first hooded lantern shows in the white.',
   decks:[
    {x:0,z:0,r:4.8,y:0},
    {x:0,z:6.3,w:2.2,d:3.6,y:0},
    {x:0,z:-6.3,w:2.2,d:3.6,y:0},
    {x:-6.3,z:0,w:3.6,d:2.2,y:0},
    {x:6.3,z:0,w:3.6,d:2.2,y:0}
   ],
   buildings:[],
   props:[
    {id:'mist-hook',type:'raft',custom:'mist-hook',x:0,z:0,a:0,fixed:true}
   ],
   paths:[
    [0,6.8,0,-6.8,1.5],
    [-6.8,0,6.8,0,1.5]
   ],
   doings:[
    {
     id:'horn-call',do:'work',x:0,z:-1.9,reach:3.4,fixed:true,sound:'foghorn',
     label:'Sound the twin brass fog-horns into the white',
     pair:{
      kind:'work',stateKey:'horn',wait:10,reach:10,leave:8,
      resident:'barnaby',residentName:'Barnaby Rook',
      verb:'Sound the twin fog-horns with',solo:'Blow a single fog-horn with Barnaby Rook',
      secs:14,sound:'foghorn',tale:'mist-hook-horn-call',good:'oil',
      waitMsg:'Pumping the port copper bellows. Waiting up to {wait} s for a second hand on the starboard reed, or press again to {solo}.',
      hostMsg:'You and {partner} lean into both copper bellows together. A deep twin-reed brass chord rolls across the whiteout, holding the mist steady as the eleventh boat, The Blind Heron, glides out of the northern fog to the north catwalk!',
      guestMsg:'You catch {partner}’s rhythm on the starboard brass reed. Twin low notes carry half a mile into the white, and an eleventh hull with twin emerald-and-amber lamps slips up to the north catwalk!',
      bonusLine:'Barnaby Rook slips you a flask of clean lamp oil for bringing the Heron home.',
      soloMsg:'Barnaby Rook helps pump one bellows while you sound a single reed. A lone bell answers deep in the northern fog, too far to make the ring; Rook mutters that it takes two live hands on both horns to guide The Blind Heron in.'
     },
     lines:[
      'Two copper bellows wheeze and a low brass foghorn chord shivers across the whiteout.',
      'Out in the blind northern mist an emerald bow lamp blinks twice and oars begin to pull closer.'
     ]
    },
    {
     id:'ring-bell',do:'ring',x:0,z:1.5,reach:2.8,fixed:true,sound:'bell',
     label:'Toll the bronze Mist-Hook fog-bell',
     lines:[
      'You haul the tarred lanyard once; a deep bronze note rolls out through the white wall and ten unseen boats tap their gunwales in answer.',
      'One slow stroke hangs in the damp air. From somewhere off the starboard quarter a quiet voice calls back: "Fourteen on the bell, all oars in."'
     ]
    }
   ],
   people:[
    {
     id:'barnaby',name:'Barnaby Rook',sex:'m',age:56,craft:'fog-bell keeper',
     looks:'dripping yellow oilskin coat, knitted wool watch cap, brass lanyard wrapped round one gloved fist',temper:'watchful',
     day:[[0,[.8,1.8],'tends the bronze fog-bell'],[12,[-.8,1.6],'chalks the blind-lot board']],
     lines:{
      hello:[
       'Keep your lantern shuttered half-down and step light on the cedar. Barnaby Rook. If you heard the bell before you saw the beams, you found us the right way.',
       'Ten hulls lashed round the float while the white sits heavy, and not one name written down. When the sun eats the fog we cast off one by one and leave only a cork float adrift.',
       'Got a friend with you? Take both copper bellows on the twin brass horns to the north and we can call The Blind Heron in out of the deep mist.'
      ],
      again:[
       'Still thick enough to slice with an oar blade. Trade fast with Mireille before the wind backs west.',
       'Count ten lanterns on the ring, friend, and notice how the long black gig on the west catwalk carries none at all.'
      ],
      evening:['Night fog holds longest. Keep your voice low; water carries a whisper twice as far as a shout.'],
      rain:['Drizzle melts a fog bank fast, so Mireille runs the blind lots double-quick when drops hit the oilskins.'],
      winter:['Before the ice locks Nipissing we haul the bell-float into a hidden creek and grease the bronze clapper till May.'],
      known:['You know the bell count and you keep your shutters low. Welcome back to the white.'],
      trouble:[
       'Put that iron away at once! One spark or shout brings every Revenue cutter from North Bay down on us.',
       'No weapons on the bell-float, or I ring three quick strokes and this whole ring vanishes under your boots.'
      ],
      about:[
       'Every three hours or so, cold water off the deep shelf makes a wall of white right here two miles southeast of Gull Rock. Fifteen minutes before it closes in, the air smells of pine-pitch, wet wool, and lamp oil.',
       'Ten boats come in from ten bearings: brandy bateaux, whitefish dories, a birch mail canoe, sounding launches, and one dark gig on the west rail that nobody invited.'
      ]
     }
    },
    {
     id:'mireille',name:'Mireille Vasseur',sex:'f',age:42,craft:'blind-lot broker',
     looks:'heavy charcoal wool shawl, fingerless mittens, chalk stub behind one ear, hooded tin bullseye lantern at her belt',temper:'sharp',
     day:[[0,[2.2,-.4],'calls blind lots from the east catwalk'],[12,[2.0,.6],'weighs unbranded kegs by hand']],
     deals:[
      {
       say:'Buy a Blind-Lot Unbranded Oak Keg (18 crowns)',
       cost:{gold:18},give:{oil:2,sugar:2,tools:1},sound:'coin',
       reply:'No brand on the stave and no receipt in your pocket. Knock once on the oak and stow it before the mist thins: lamp oil, maple sugar, and good Sheffield tools by weight.'
      },
      {
       say:'Buy Wool-Muffled Rowlocks & Blind-Channel Bearings (14 crowns)',
       cost:{gold:14},give:{cloth:2,oil:2},keep:'mist-hook-blind-chart',once:true,sound:'coin',
       reply:'Thick grey wool strips so your oars never knock in fog, plus twelve private lead-line soundings through the east shoals that no Crown chart will ever print.'
      },
      {
       say:'Pass an Unsigned Debt Envelope into the White (8 crowns)',
       cost:{gold:8},give:{furs:2,gold:12},keep:'mist-hook-cipher-slip',once:true,sound:'page',
       reply:'No wax crest, no surname. The birch mail-canoe takes your slip and hands back two prime beaver pelts and twelve crowns owed from last autumn, settled with nobody the wiser.'
      }
     ],
     lines:{
      hello:[
       'Lot fourteen, unbranded oak, no names asked! Mireille Vasseur. Everything traded on this ring only makes sense while neither of us can read the other’s sail number.',
       'Step close to the chalkboard. Blind-lot kegs sold by knock, wool-muffled rowlocks for quiet nights, and unsigned envelopes passed straight into the birch canoe.',
       'If you and a partner sound the twin brass horns at the north rail, The Blind Heron slips in from the deep fog with cargo none of the harbour masters know exists.'
      ],
      again:[
       'Quick hands, friend. Once the wind lifts the ceiling we cast off in three minutes flat.',
       'Did you look twice at the tall quiet fellow by the west black gig? Claims he is deaf and buying shingles, yet his oars are wrapped in fresh excise wool.'
      ],
      evening:['Best business happens when the mist glows amber around the belfry and you cannot see six boat-lengths ahead.'],
      rain:['Keep the chalk dry under the oilskin flap; a washed tally is nobody’s debt.'],
      winter:['All winter the debts wait in memory until the first spring fog bank rolls southeast of Gull Rock.'],
      known:['Fair coin and quiet oars. You always get first knock on the blind lots.'],
      trouble:[
       'Keep steel out of sight! Business here runs on quiet hands and short memories.',
       'Draw that again and the boats slip their painters before you finish a breath.'
      ],
      about:[
       'Half the lake trades here not because they are rogues, though plenty are, but because a harbour wharf has twenty pairs of eyes and a tax collector on every bollard.',
       'When the air clears we leave one corked float adrift with the last lot number. Anyone who finds it knows we were here, and nothing else.'
      ]
     }
    },
    {
     id:'verner',name:'Man in the Navy Coat',sex:'m',age:47,craft:'quiet buyer',
     looks:'long dark-navy greatcoat with collar turned high, unlit black gig moored behind him, leather pocket ledger tucked beneath his cuff',temper:'guarded',
     day:[[0,[-3.6,-.2],'counts hulls beside the unlit black gig'],[12,[-3.5,.4],'jots boat lengths in a hidden notebook']],
     deals:[
      {
       say:'Mention his wool-wrapped oars and quietly warn Barnaby Rook (+15 crowns, 2 oil)',
       give:{gold:15,oil:2},flag:'mist-hook-warned',once:true,sound:'bell-ship',
       reply:'Verner stiffens and snaps the leather ledger shut. Across the planks Barnaby Rook catches your nod, taps the bronze bell twice, and slides fifteen crowns and two flasks of oil into your hand while the dark gig’s rower nervously reaches for the painter.'
      },
      {
       say:'Keep his Revenue badge quiet in exchange for a Customs Amnesty Chit (+20 crowns)',
       give:{gold:20},keep:'mist-hook-customs-pass',flag:'mist-hook-hush',once:true,sound:'coin',
       reply:'He lowers his collar just enough for the dull brass Excise pin to glint in the mist. "Sensible sailor. I am only logging hull lengths tonight. Take twenty crowns and a signed wharf pass, and forget you saw a black gig on the west line."'
      }
     ],
     lines:{
      hello:[
       'Eh? Speak slower, friend, the damp gets in my ears. Just an ordinary buyer looking for bundled cedar shingles off the marsh punt.',
       'My boat? Oh, the bow lantern wick drowned half a mile back. Nothing unusual about a dark hull on a foggy night.',
       'Move along and let a deaf man count his shingle bundles in peace.'
      ],
      again:[
       'Still watching me? Look at the brandy bateau or the brass horns instead of my pocketbook.',
       'When the bell rings three quick strokes I will be the first oar back into the white.'
      ],
      evening:['Keep your lantern out of my face, sailor. Spoils a man’s night vision.'],
      rain:['Even wool-wrapped oars drip in weather like this. Leave me to my notes.'],
      winter:['Revenue work never stops for ice, though do not quote me on that.'],
      known:['We understand each other, sailor. Quiet tongues keep both our boats afloat.'],
      trouble:[
       'Careful! Laying hands on a Crown officer in the fog is a hanging ledger entry.',
       'Back off from the west catwalk before my rower slips the painter.'
      ],
      about:[
       'Everybody on this ring thinks the fog makes them invisible. Nobody checks whether the tenth boat came in without a bow lamp.',
       'Fourteen paces of cedar raft, nine trading hulls, and two brass horns pointed north. Quite a tidy little operation when nobody is looking.'
      ]
     }
    }
   ],
   finds:[
    {
     id:'heron-lot',x:0,z:-7.4,y:.45,reach:3.6,
     when:(book,_n,w)=>mistHookCycle(w?.time??0,book?.state).hornCalled,
     label:'Claim the Blind Heron’s unmanifested fog crate',
     text:'Lashed to the north catwalk just off the Blind Heron’s emerald-lit bow sits a waxed-canvas crate slid aboard only for crews who answered the twin brass horns: prime north-shore pelts, three flasks of clean beacon oil, heavy iron tools, thirty-two crowns, and a stamped lead Heron seal.',
     give:{gold:32,furs:3,oil:3,tools:2},keep:'mist-hook-heron-seal'
    },
    {
     id:'cork-float',x:0,z:0,y:0,reach:5.5,once:false,
     when:(book,_n,w)=>!mistHookCycle(w?.time??0,book?.state).active,
     label:'Inspect the floating Mist-Hook cork canister',
     text:'A carved cedar net-float, pale soaked rag, and corked copper tally canister left floating after the fog lifts.',
     read:w=>[
      'The Mist-Hook Cork-Float (Left Behind in Clear Water)',
      'Empty open water stretches in every direction, except for a single carved cedar net-float wrapped with a pale soaked rag and a corked copper canister bobbing quietly on the swell. It still smells faintly of pine-pitch and burnt lamp-oil. Inside lies a chalk-smudged tally slip stamped "LOT 14, TEN BOATS, ONE UNLIT GIG". '+mistHookHintText(w?.time??0,w?.province?.sites?.state)
     ]
    }
   ]
  },
  {
   id:STRIDER_ID,size:'cluster',kind:'Moving twin-hull chain crawler',on:'water',floating:true,noBeacon:true,
   crawler:(t,w)=>chainStriderPose(t,w?.province?.sites?.state),
   name:'The Chain-Strider Arch',x:STRIDER_X,z:STRIDER_Z_MID,y:0,yaw:0,r:24,view:1500,
   text:'Officially Provincial Channel Commission Survey Arch Number Four, known across the lake as the Straight Shot. A twin-hulled iron-red arch crawling back and forth along a two-mile submerged iron chain for eleven years under a faded ARRIVING TUESDAY signboard, cook smoke drifting from its striped awning and a five-person crew still packed to disembark.',
   decks:[
    {x:4.3,z:0,w:2.2,d:20.0,y:STRIDER_DECK_Y},
    {x:-4.3,z:0,w:2.2,d:20.0,y:STRIDER_DECK_Y},
    {x:0,z:0,w:3.4,d:4.6,y:STRIDER_CROWN_Y}
   ],
   buildings:[],
   props:[
    {id:STRIDER_ID,type:'raft',custom:STRIDER_ID,x:0,z:0,a:0,fixed:true}
   ],
   doings:[
    {
     id:'brake-clutch',do:'work',x:0,z:.2,y:STRIDER_CROWN_Y,reach:3.6,fixed:true,sound:'bell-ship',
     label:'Throw the crown brake wheel and dog-clutch lever',
     pair:{
      kind:'work',stateKey:'clutch',holdClutch:true,wait:12,reach:6,leave:8,
      resident:'phineas',residentName:'Captain Phineas Calk',
      verb:'lock the crown brake and dog-clutch with',
      solo:'strain at the iron brake wheel with Captain Phineas Calk',
      secs:45,soloSecs:6,sound:'bell-ship',
      tale:'chain-strider-braked',keep:'chain-strider-plumb',good:'oil',
      waitMsg:'Holding the iron brake wheel hard over. Waiting up to {wait} s for a second hand on the port dog-clutch lever, or press again to {solo}.',
      hostMsg:'You spin the iron brake wheel home while {partner} slams the port dog-clutch lever into its red notch! The great spoked wheel locks dead still with a booming clang, Toby blows a celebratory high C on his brass trumpet, and Captain Calk finally takes a stationary bearing before handing you a Provisional Arrival Ticket wired to a brass sounding-plumb!',
      guestMsg:'You throw the port dog-clutch lever just as {partner} cinches the iron brake wheel tight! With a ringing iron clang the whole arch halts in mid-lake for forty-five seconds, Toby blasts his arrival trumpet below, and Captain Calk presses a Provisional Arrival Ticket wired to a two-pound brass plumb into your palm!',
      bonusLine:'Gideon also sends up a fresh flask of clean chain oil in gratitude for forty-five seconds of silence.',
      soloMsg:'You and Captain Phineas Calk heave together on the iron brake wheel while the spoked rim groans and showers cold lake water into the canal. The pawl slips free; Calk shouts that it takes two live hands across the pulpit, one on the brake wheel and one on the port dog-clutch lever, to lock the arch still.'
     },
     lines:[
      'Iron shoes bite the wet red rim with a deep ringing clang and the whole arch slows on its chain.',
      'Down on the port deck Toby lifts his gleaming brass trumpet hopefully toward empty water.'
     ]
    },
    {
     id:'winch-snag',do:'work',x:3.62,z:6.25,y:STRIDER_DECK_Y,reach:3.4,fixed:true,shared:true,sound:'creak',
     label:'Crank Gideon’s snag-davit to haul the next bottom find',
     lines:[
      'The iron pawl clanks round the drum and wet hemp tightens straight into the canal. Something heavy and weed-wrapped breaks the surface onto the catch-tray.',
      'Lake mud sluices down the iron boom as another snag swings clear of the rising chain and drips onto the planks.',
      'Gideon grins over his grease bucket as the davit hook hauls a fresh piece of lakebed history up out of fourteen metres of water.'
     ]
    },
    {
     id:'check-board',do:'read',x:-4.25,z:7.35,y:STRIDER_DECK_Y,reach:3.4,fixed:true,
     label:'Read the ARRIVING TUESDAY signboard',
     lines:[
      'Bold faded lettering declares SURVEY ARCH NO. 4: ARRIVING TUESDAY. Beneath it eleven years of chalked dates have been scratched out beside a fresh DAYS LEFT: 2.',
      'Someone has pencilled in the corner: technically every week brings another Tuesday, so the sign remains accurate.'
     ]
    }
   ],
   people:[
    {
     id:'phineas',name:'Captain Phineas Calk',sex:'m',age:59,craft:'arch master',
     looks:'faded brass-buttoned Commission tunic, crooked surveyor cap, brass spyglass permanently raised toward empty open water',temper:'buoyant',
     day:[[0,[0,-.85,STRIDER_CROWN_Y],'peers through spyglass at empty water'],[12,[.45,-1.05,STRIDER_CROWN_Y],'sights the crown transit']],
     lines:{
      hello:[
       'Ahoy down there! Mind your step on the steps, we are docking Tuesday. Captain Phineas Calk, Provincial Channel Commission, Survey Arch Number Four.',
       'Eleven years on the chain and every morning the far shore looks half a cable closer. Could be haze, could be progress, I log both.',
       'If you brought a friend up to the crown, lay hold of the iron brake wheel and the dog-clutch lever together. Give me forty seconds dead still so I can take one honest bearing without the lake sliding out from under my transit.'
      ],
      again:[
       'Do not unpack your kit on my pulpit, friend. The moment we touch the jetty we are handing over the ceremonial mile-post and going straight to supper.',
       'Gideon swears the chain runs in a closed oval between two sunken buoys. Complete nonsense. An oval would feel curvier.'
      ],
      evening:['Lantern is hoisted at the masthead so the welcoming committee on shore can spot us coming in. They have been remarkably patient.'],
      rain:['Wet brass throws a transit off by half a degree, which explains why we missed the harbour on Thursday. Also the Thursday before that.'],
      winter:['When the ice locks the chain we call it a scheduled winter anchorage and paint the red iron twice.'],
      known:['Steady hands on the clutch, you two! I have your Provisional Arrival Tickets stamped and wired to brass plumbs so they cannot blow away.'],
      trouble:[
       'Put that weapon away on a Commission vessel! You will knock my tripod out of plumb and set us back another three weeks.',
       'No brawling on the crown pulpit. Take it down to the water where it cannot dent the arrival bell.'
      ],
      about:[
       'The Commission built this arch to haul a dressed limestone mile-post straight across Nipissing without waiting on wind or horses. Then somebody bolted the reversing dogs onto both anchor buoys, and here we still are, nearly there.',
       'Maudie keeps the landfall chowder hot under the striped awning, Beatrice logs every buoy we pass, and Toby has polished that arrival trumpet nearly through to the air inside.'
      ]
     }
    },
    {
     id:'maudie',name:'Maudie Quirk',sex:'f',age:54,craft:'galley cook',
     looks:'flour-dusted linen apron over oilskin, red wool scarf knotted under her chin, long copper ladle steaming in one hand',temper:'warm',
     day:[[0,[4.25,-4.0,STRIDER_DECK_Y],'stirs eleven-year landfall chowder'],[12,[4.25,-5.3,STRIDER_DECK_Y],'stokes the galley iron stove']],
     trade:{sells:{chowder:18,bannock:12,sprucebeer:16},buys:{fish:18,wood:14,oil:24}},
     lines:{
      hello:[
       'Follow the smoke, did you? Good. Maudie Quirk. Step under the striped awning and take a bowl of Landfall Chowder before the steam blows east.',
       'I put this pot on the morning we cast off for the welcoming banquet. Eleven years later it is mostly lake trout, cedar smoke, and sheer stubbornness, and it is still the best soup on Nipissing.',
       'If you climb up and help the Captain throw his crown brake, tell him supper does not keep forever. Well, it does, apparently, but tell him anyway.'
      ],
      again:[
       'Spoon is clean, ladle is hot, and the shore is still nowhere in sight. Take a seat out of the spray.',
       'Every time the wheel turns round at the south buoy, the wind blows my stove smoke right across the Captain’s spyglass. He writes down fog bank in the log.'
      ],
      evening:['Dusk is when the chimney plume shows best from the open lake. Half the skiffs out here steer by my onion pot.'],
      rain:['Thank heaven for this striped canvas. Last dry square yard between here and Manitou.'],
      winter:['Stove stays lit from November to April. Otherwise the chowder sets like mortar and we would have to chisel our supper.'],
      known:['Back for a second ladle? I skimmed the richest whitefish straight off the bottom for you.'],
      trouble:[
       'Wave that steel near my copper kettle and you will wear a gallon of scalding fish broth over your ears.',
       'Out from under my awning with that! I have a cast-iron skillet heavier than an anchor.'
      ],
      about:[
       'Do I know we are going back and forth on the same two-mile chain? Of course I do, dear. Have you seen the price of rent on shore? Here I have a lake view, free trout, and nobody asks for harbour dues.',
       'Beatrice keeps her carpetbag strapped to the rail every single day. Eleven years, and she has not once unpacked her spare shoes.'
      ]
     }
    },
    {
     id:'gideon',name:'Gideon Pawl',sex:'m',age:44,craft:'chain greaser',
     looks:'red-lead paint streaks on both forearms, heavy tallow-stained canvas smock, long-handled grease brush tucked under his arm',temper:'dry',
     day:[[0,[4.15,3.8,STRIDER_DECK_Y],'greases the rising iron chain'],[12,[4.25,5.6,STRIDER_DECK_Y],'watches for painted link 1408']],
     lines:{
      hello:[
       'Watch your boots for wet tallow! Gideon Pawl, chain greaser and iron painter. Everything you see in iron red is mine, and half of it is still tacky.',
       'Look down at the rising chain if you have sharp eyes. Somewhere around link one thousand four hundred and eight I painted my initials in white lead back in year four. It comes up out of the lake every two hours like a faithful hound.',
       'Captain says I am imagining it. Funny how my imagination has rust on the third letter.'
      ],
      again:[
       'Six point seven metres across on that big spoked wheel, and every tooth still sings like a wet violin when the tallow runs thin.',
       'Mind the wet drip under the rim if you row through the canal. Lake water off cold iron wakes you faster than coffee.'
      ],
      evening:['After dark you can count the links by sound alone. Clank, drip, groan, clank. Best lullaby on the lake.'],
      rain:['Rain washes off fresh tallow faster than I can slap it on, which is why the wheel is groaning loud enough to wake North Bay.'],
      winter:['Ice freezes right onto the wet iron links and turns the wheel into a giant white millstone until I chip it clean.'],
      known:['You heard that iron brake seat up on the crown! First quiet minute my ears have had since the summer of year six.'],
      trouble:[
       'Back off from the capstan, friend. One slip near a taut iron chain and you will go over the fairlead faster than a mud-anchor.',
       'Put that away before I drop a forty-pound grease bucket on your toes.'
      ],
      about:[
       'The big spoked wheel does not slip a single inch on the chain. Whatever else is daft about this voyage, the ironwork is honest.',
       'Once we pass the south buoy the chain starts hauling up mud, old boots, and whatever else fell off passing schooners. I keep a davit rigged aft for the worst of it.'
      ]
     }
    },
    {
     id:'beatrice',name:'Beatrice Plumb',sex:'f',age:48,craft:'survey clerk',
     looks:'pinched steel spectacles, dark wool cape buttoned high, ink-stained cuffs beside a towering stack of leather ledgers and buckled suitcases',temper:'crisp',
     day:[[0,[-4.25,3.5,STRIDER_DECK_Y],'logs passing buoys as new reefs'],[12,[-4.25,5.1,STRIDER_DECK_Y],'updates the Tuesday signboard']],
     lines:{
      hello:[
       'Good afternoon! Please sign the visitor manifest before you touch a bollard. Beatrice Plumb, Chief Clerk of the Straight Shot.',
       'If you just rowed out from shore, could you kindly tell me which side of the lake it was sitting on this morning? My ledger shows we passed twenty-one uncharted barrel reefs since breakfast.',
       'My carpetbag has been packed and buckled since our second Tuesday out. I am not unpacking my good lace collar for a mere eleven-year delay.'
      ],
      again:[
       'Volume forty-two, page ninety, and still no customs wharf in sight. Still, the inkwork is spotless.',
       'Do not mind the crossed-out Tuesdays on the signboard. Technically every week brings a fresh Tuesday, so the sign has never once been untruthful.'
      ],
      evening:['I tally by lantern light until nine, then tie the inkwell down so the wave roll does not paint my cuffs blue.'],
      rain:['Oilcloth over the ledgers, always. Eleven years of identical water depths must not be lost to a squall.'],
      winter:['In January the ink freezes in the nib, so I log our progress in pencil. Mostly zeroes.'],
      known:['Ah, the holders of the Provisional Arrival Ticket! I have entered both your names in red ink under Premature Landfalls.'],
      trouble:[
       'Kindly remove that weapon from my ledger desk! You are dripping grease on eleven years of provincial paperwork.',
       'I will note your name in the Conduct Column in very small, very permanent ink.'
      ],
      about:[
       'Captain Calk insists the Commission pays per day underway until formal delivery of the mile-post. When I pointed out we have not seen a paymaster in a decade, he said the back pay will be magnificent.',
       'Toby keeps polishing his brass trumpet down by the gangplank. Every time a loon calls, he lifts it to his lips thinking it is the harbour pilot.'
      ]
     }
    },
    {
     id:'stint',name:'Toby Stint',sex:'m',age:28,craft:'lookout and trumpeter',
     looks:'bright red wool watch cap, brass ceremonial trumpet slung on a lanyard, standing perpetually ready beside a varnished gangplank that has never touched land',temper:'eager',
     day:[[0,[-4.3,-4.4,STRIDER_DECK_Y],'polishes the arrival trumpet'],[12,[-4.3,-2.5,STRIDER_DECK_Y],'coils the ceremonial bunting']],
     lines:{
      hello:[
       'Easy on the gangplank there, I just varnished the cleats! Toby Stint, lookout and ceremonial trumpeter. Signed on at seventeen for a two-day afternoon trip.',
       'Eleven years I have kept this landing-plank coiled dry and this brass horn bright as a buttercup. The instant our bow kisses mud, I am blowing three verses of Hail the Channel.',
       'Say, when you left the harbour this morning, did anybody happen to mention whether the brass band is still waiting on the pier?'
      ],
      again:[
       'Thought I saw a steeple off the port bow an hour back. Turned out to be a cormorant sitting on buoy number nine.',
       'You and a mate climb up to the crown and lock that brake-and-clutch for Captain Calk. Gives me an excuse to blow a practice fanfare!'
      ],
      evening:['Even at dusk I keep the bunting untangled. No telling when a harbour might sneak up on us in the dark.'],
      rain:['Brass tarnishes in lake rain faster than a rumour spreads in Callander. Hand me that dry rag if you see one.'],
      winter:['Last February I froze my lip to the mouthpiece on a false alarm. Turned out to be a snowdrift.'],
      known:['Did you hear my fanfare when the wheel locked still? Best high C I have blown since year three!'],
      trouble:[
       'Watch it with that! Dent my arrival trumpet and I will have to announce our landing on a tin mug.',
       'Easy now! Nobody shoots up the welcoming committee before we have even arrived.'
      ],
      about:[
       'We only ever crawl at a slow walking pace, so skiffs and schooners slip past us all day long. Half of them wave, the other half throw us fresh onions for Maudie’s pot.',
       'Sometimes a rower slips right down our middle canal under the turning wheel just to feel the spray off the iron links. Gives Gideon fits.'
      ]
     }
    }
   ],
   finds:STRIDER_SNAGS.map(sn=>({
    id:sn.id,x:3.45,z:5.35,y:STRIDER_DECK_Y,reach:3.4,
    label:sn.label,text:sn.text,
    ...(sn.give?{give:sn.give}:{}),...(sn.keep?{keep:sn.keep}:{}),
    ...(sn.flag?{flag:sn.flag}:{}),...(sn.heard?{heard:sn.heard}:{}),
    when:(_st,_n,w)=>chainStriderSnagAt(w?.time??0,w?.province?.sites?.state).id===sn.id
   }))
  },
  {
   id:'mile-zero-quarry',size:'cluster',kind:'Granite quarry and derrick yard',on:'road',
   name:'Mile-Zero Quarry Yard',x:8330,z:-14325,yaw:0,r:34,
   text:'A fourteen-metre stiff-leg timber derrick towers above a stepped pink-granite quarry bench beside the North Shore highway, holding a four-ton dressed obelisk carved MILE ZREO over a stone flatcar while three earlier botched milestones lean in disgrace along the drive.',
   sight:[[0,34,26],[-18,28,20],[18,28,20]],
   beacons:[{x:0,z:-2,y:15.2,colour:0xffbe54,size:2.4,night:true,far:true}],
   buildings:[
    {id:'derrick',type:'depot',custom:'mile-zero-quarry-derrick',x:0,z:-2.0,a:0,w:6.4,d:6.4,h:14.0,name:'Mile-Zero Stiff-Leg Derrick',paint:0x7d5c3c,seed:171,open:false,yard:false},
    {id:'shed',type:'hut',custom:'quarry-tool-shed',x:-10.0,z:-.6,a:.34,w:5.0,d:4.2,h:2.5,name:'Stonecutter’s Shed & Scale-House',paint:0x5e686b,seed:174,open:true,yard:false}
   ],
   props:[
    {id:'yard',type:'table',custom:'mile-zero-quarry-yard',x:0,z:0,a:0,fixed:true},
    {id:'fire',type:'fire',x:-7.2,z:4.4,a:0},
    {id:'bench',type:'bench',x:7.4,z:1.8,a:-.45},
    {type:'grindstone',x:-6.8,z:2.4,a:.25},
    {type:'woodpile',x:-13.2,z:-3.8,a:.32},
    {type:'lantern',x:4.4,z:5.6,a:0},
    {type:'lantern',x:-4.6,z:5.2,a:0},
    {type:'hitch',x:-4.2,z:15.0,a:.10}
   ],
   paths:[
    [0,27,0,10.5,2.2],
    [0,10.5,-5.8,8.4,1.5],
    [-5.8,8.4,-8.4,2.2,1.3],
    [0,10.5,4.8,8.4,1.5],
    [4.8,8.4,4.4,3.2,1.3]
   ],
   doings:[
    {id:'crank-derrick',do:'signal',x:3.1,z:2.4,reach:3.2,sound:'wood',shared:true,flag:'mile-zero-quarry.crank',
     label:'Crank the brass bull-gear on the Mile-Zero Derrick',
     lines:[
      'Iron gears clatter as the twelve-metre boom groans round above the rails, hoisting the four-ton MILE ZREO obelisk into a slow dignified pendulum sway over the stone flatcar.',
      'Gédéon squints up from under his cap: "Maybe if we turn her twenty degrees west the sun catches the E before the R, eh?"'
     ],
     rain:'Wet hemp groans over the iron sheaves while the four-ton typo swings slick and bright in the rain.',
     winter:'Frozen grease pops in the bull-gear and frost cascades off the iron chains as MILE ZREO swings clear of the rails.'},
    {id:'blast-horn',do:'ring',x:5.2,z:6.8,reach:2.8,sound:'horn',shared:true,flag:'mile-zero-quarry.blast',
     label:'Blow the brass quarry blasting horn',
     lines:[
      'A deep brass blast rolls across the highway, the red warning flag zips up the quarry pole, and a brisk puff of pink granite dust jumps cleanly out of the upper splitting seam!',
      'Gédéon waves his red chalk stub at the settling rock-dust: "Clean split! Now somebody check the spelling before we touch it with a point chisel!"'
     ]},
    {id:'read-botched',do:'read',x:-4.2,z:10.8,reach:3.2,
     label:'Inspect the Hall of Botched Milestones',
     lines:[
      'Three granite failures stand lined up along the drive in chronological disgrace: MLIE ZERO (cracked cleanly in half), MILE 00 (crossed out in red chalk: ONE TOO MANY), and a knee-high stub reading MILE Z... (BUDGET RAN OUT).',
      'Hanging beside the fourth stone on the derrick is a slate reading DAYS SINCE LAST SPELLING MISTAKE: 0 (PREVIOUS RECORD: 3 DAYS).'
     ]},
    {id:'read-benchmark',do:'read',x:6.4,z:11.4,reach:3.0,
     label:'Inspect the Dominion Survey brass benchmark',
     lines:[
      'A gleaming oiled naval-brass Dominion Survey disk sits bolted dead level into the bare Shield granite outcrop, stamped NORTH SHORE BENCHMARK NO. 1.',
      'A hand-painted cedar arrow right beside it reads: "ACTUAL MILE ZERO -> 40 FEET EAST (IN THE DITCH) · DO NOT MOVE THIS BRASS DISK AGAIN."'
     ]}
   ],
   beasts:[{kind:'horse',x:7.8,z:6.2,n:1}],
   finds:[
    {id:'quarry-square',x:-10.02,z:-2.17,y:.92,label:'Pick up Gédéon’s brass stonecutter square inside the Shed',
     text:'Beside a carefully chalked practice block spelling M-I-L-E Z-E-R-O rest a heavy oiled brass try-square, two forged iron splitting wedges, and three silver crowns wrapped in a railway voucher.',
     give:{gold:3,wedge:2}}
   ],
   people:[
    {id:'gedeon',name:'Gédéon Brassard',sex:'m',age:58,craft:'master quarryman',
     looks:'white granite dust in his eyebrows, leather knee-pads, stub of red chalk behind one ear',temper:'gruff',
     day:[[6,[3.8,4.2],'oils derrick windlass gears'],[10,[-4.2,8.6],'chalks spelling guidelines on granite'],[14,[5.2,8.8],'checks brass survey benchmark'],[18,'bench','sharpens point chisels'],[21,'home']],
     home:'shed',
     lines:{
      hello:[
       'Mind your hat under the boom! That is four tons of pink Shield granite hanging up there, and yes, I already know the E and the R swapped seats!',
       'Go ahead and crank the brass windlass if you want to swing Mile Zreo over the flatcar. Three stones in the ditch and the fourth one still mocks me from the highway.'
      ],
      again:[
       'Back to check if we learned how to spell zero? Step inside the shed; I nailed a chart on the wall in letters six inches tall so nobody blames the chisel again.',
       'Sound the brass blasting horn if you want to see the upper granite seam breathe. Just keep clear of the ditch forty feet east where actual Mile Zero sits.'
      ],
      evening:['Dusk hides a bad letter better than limewash. Still, I leave the lantern lit so no teamster backs a wagon into Mile Double-Zero.'],
      rain:['Rain washes off my red chalk lines in two minutes flat, which is how we ended up with Mlie Zero in the first place.'],
      winter:['Freeze a drop of water in a drill row and January splits Shield granite cleaner than black powder. Saves me half a keg every winter.'],
      known:['Steady hand on that bull-gear! If you can spell four letters straight without blinking, I have a mallet with your name on it.'],
      trouble:['Put that iron down before you chip dressed granite!','Step away from the powder kegs and the derrick cables!'],
      about:[
       'The Dominion surveyor bolted his little brass disk forty feet east in an alder ditch and told me to dress a monument beside the road. Still waiting on the spelling committee.',
       'My shed has eighteen tempered chisels, a hanging brass stone-scale, and a wall chart written so plain even a railway inspector could follow it.'
      ]
     }}
   ]
  },
  {
   id:'listing-range-light',size:'cluster',kind:'Granite-crib range light & herring smokehouse',on:'water',
   name:'The Listing Range Light',x:24566,z:8646,y:0,yaw:0,r:36,view:1850,
   text:'An octagonal red-and-white banded range lighthouse anchored onto a real submerged granite shoal in empty Lower South Bay, leaning six honest degrees to starboard because the keeper packed the starboard cellar with salted herring casks. Every floor inside and out truly tilts under your boots while loose kegs and oil tins roll downhill, a giant brass plumb-bob hangs half a metre off the tower wall above a sign reading TOWER IS PLUMB / CHECK YOUR KEEL, and alder smoke rises from the twin smokehouse stacks.',
   // Six-degree starboard lean (tan 6 deg = 0.1051042): every crib deck, cellar bay,
   // keeper room floor and lantern gallery truly slopes under the player's feet.
   decks:[
    {x:1.5,z:10.6,w:10.6,d:4.8,y:0.56},
    {x:1.6,z:7.5,w:2.6,d:2.4,a:0,y:1.51,to:0.56},
    {x:-2.0,z:-0.3,a:1.5707963,w:13.8,d:10.4,y:2.437,to:1.344},
    {x:5.2,z:4.0,a:1.5707963,w:5.2,d:4.0,y:1.344,to:0.923},
    {x:5.2,z:-6.2,a:1.5707963,w:2.0,d:4.0,y:1.344,to:0.923},
    {x:5.0,z:-2.4,a:1.5707963,w:5.6,d:3.6,y:0.660,to:0.281},
    {x:5.1,z:0.9,w:3.8,d:1.6,a:0,y:0.46,to:1.18},
    {x:0.0,z:0.0,a:1.5707963,w:5.0,d:5.0,y:2.084,to:1.558},
    {x:0.82,z:-0.82,r:1.30,hole:0.26,y:1.85,rise:3.65,turns:2.5,from:0.4,hand:1},
    {x:1.0,z:0.0,a:1.5707963,w:5.3,d:5.3,y:11.305,to:10.748}
   ],
   beacons:[
    {x:1.17,y:12.80,z:0,colour:0xffdea2,size:16,sweep:.32,reach:2000}
   ],
   paths:[
    [-4.6,-1.6,-4.6,3.8,1.2],
    [-4.6,3.8,0.0,3.8,1.2],
    [0.0,3.8,4.4,3.8,1.2],
    [0.0,3.8,0.0,0.4,1.2],
    [4.4,3.8,4.4,0.8,1.2],
    [4.4,0.8,4.4,-2.2,1.2]
   ],
   props:[
    {id:'rlight-core',type:'sign',custom:'listing-range-light',x:0,z:0,a:0}
   ],
   doings:[
    {
     id:'rlight-winch',do:'work',x:4.8,z:-2.4,level:0.49,reach:2.8,sound:'chain',
     label:'Wind the cellar clockwork counterweight drum',
     pair:{
      kind:'work',stateKey:'rangeSweep',wait:10,reach:20,leave:22,
      resident:'morag',residentName:'Morag MacNab',
      verb:'wind the cellar clockwork counterweight and trip the Fresnel brake with',
      solo:'wind the cellar counterweight drum with Morag MacNab',
      secs:22,soloSecs:8,sound:'horn',
      tale:'south-bay-range-sweep',keep:'true-spirit-level',good:'oil',
      waitMsg:'Heaving the brass clockwork drum tight in the tilted herring cellar. Waiting up to {wait} s for a second hand on the lantern gallery brake, or press again to {solo}.',
      hostMsg:'You crank the cellar counterweight dead tight just as {partner} trips the brass Fresnel brake overhead! The red-and-white range beam roars across South Bay while the reed horn blasts, and Murdoch grudgingly parts with his "True" Spirit Level.',
      guestMsg:'You throw the brass Fresnel brake right as {partner} winds the cellar counterweight drum! Crimson and white range beams sweep clean across South Bay while the reed horn bellows, earning you Murdoch’s "True" Spirit Level.',
      bonusLine:'Fernand tosses a pint tin of coal oil up from the smokehouse doorway and shouts in French that the vibration just rolled three more kegs to starboard.',
      soloMsg:'You and Morag crank the cellar counterweight taut and give the reed horn a brief test blast across South Bay. Morag wipes brass grease from her cuff: sweeping the full crimson-and-white sector takes one hand winding the cellar drum while a second hand holds the Fresnel brake open up on the gallery.'
     },
     lines:[
      'The heavy brass clockwork drum groans up the tilted cellar wall, lifting three hundred pounds of cast iron past Fernand’s salted herring casks.'
     ]
    },
    {
     id:'rlight-brake',do:'work',x:1.0,z:2.0,level:11.03,reach:2.8,sound:'horn',
     label:'Release the Fresnel prism brake & pump the reed foghorn',
     pair:{
      kind:'work',stateKey:'rangeSweep',wait:10,reach:20,leave:22,
      resident:'morag',residentName:'Morag MacNab',
      verb:'hold the Fresnel brake open and wind the cellar counterweight with',
      solo:'pump the reed foghorn and test the brake with Morag MacNab',
      secs:22,soloSecs:8,sound:'horn',
      tale:'south-bay-range-sweep',keep:'true-spirit-level',good:'oil',
      waitMsg:'Pumping the reed foghorn bellows and holding the brass prism lever open on the leaning gallery. Waiting up to {wait} s for a second hand on the cellar counterweight drum, or press again to {solo}.',
      hostMsg:'You throw the Fresnel brake and pump the reed foghorn just as {partner} winds the cellar counterweight taut! The red-and-white range beam sweeps clear across South Bay, shaking loose a stray herring keg below, and Morag hands you Murdoch’s "True" Spirit Level.',
      guestMsg:'You heave the cellar counterweight tight right as {partner} trips the prism brake overhead! Twin red-and-white fans flare out across South Bay to a blast of the reed horn, and you win Murdoch’s "True" Spirit Level.',
      bonusLine:'Fernand leans out of the smokehouse with a fresh pint of coal oil and calls up that every gull in Callander Bay just sat down.',
      soloMsg:'You and Morag trip the brass prism brake and pump a proud, indignantly level blast out of the reed horn. Morag nods toward the stairwell: locking the full crimson-and-white sweep takes a second pair of hands winding the cellar counterweight drum at the same moment.'
     },
     lines:[
      'The brass reed foghorn lets out a deep, indignantly level blast while the Fresnel lens rings spin past the leaning window mullions.'
     ]
    },
    {
     id:'rlight-keg',do:'work',x:-1.8,z:3.6,level:1.87,reach:2.6,sound:'wood',
     label:'Shove Fernand’s runaway herring keg uphill',
     lines:[
      'You heave the wet oak herring keg six feet up the tilted crib planks. It pauses one hopeful second near the port rail, thinks better of it, and thunders straight back down against the starboard coaming.'
     ]
    }
   ],
   finds:[
    {id:'rlight-smokehouse-tin',x:-4.4,z:-2.0,y:2.14,label:'Lift the tin box beside the alder smokehouse',text:'Packed dry beside Fernand’s alder chips are two fillets of warm smoked Nipissing herring, a pint tin of coal oil, and four hand-whittled cedar table shims.',give:{food:2,oil:1,gold:4}}
   ],
   people:[
    {
     id:'murdoch',name:'Murdoch MacNab',sex:'m',age:61,craft:'range-light keeper',
     looks:'peaked keeper’s cap worn slightly crooked to match the floor, brass spyglass, pocket spirit level with a suspicious red dot',temper:'stubborn',
     day:[[6,[-2.6,4.2],'inspects his plumb-bob'],[11,[-0.8,0.6],'checks the shimmed table inside'],[15,[1.4,4.4],'scans South Bay'],[19,[-0.8,0.6],'trims the wicks'],[22,[-0.8,-0.8]]],
     trade:{sells:{oil:26,food:18,cloth:24},buys:{wood:18,tools:38,charcoal:22}},
     lines:{
      hello:[
       'Mind your boots coming up the gangplank, and do not start telling me the tower leans. This crib is dead plumb to the hair; it is the whole east side of Lake Nipissing that has settled since eighty-eight.',
       'Look at my brass spirit level on the table inside if you doubt me. Bubble sits square on the centre mark every hour of the day, rain or gale.',
       'Fernand insists on stacking forty salted herring casks down the starboard cellar, yet I promise you granite does not budge for a few fish.'
      ],
      again:[
       'That brass plumb-bob on the gallery rail swings east because of the South Bay magnetic anomaly. Nothing whatever to do with the masonry.',
       'Wind the cellar clockwork drum while somebody trips the Fresnel brake upstairs if you want to see our full red-and-white range beam sweep the bay.'
      ],
      evening:['Dusk is when South Bay earns her keep. Nobody misses a red-and-white range sector from three miles out, even if their own keel is six degrees off.'],
      rain:['Rain runs clean off the starboard coping at twice the ordinary speed. Best drainage in the Dominion Lighthouse Service, if you ask me.'],
      winter:['Come January the lake freezes dead flat right up to my starboard rail, which only proves the ice is crooked too.'],
      known:['Still checking my horizon? Keep that spirit level dry and never rub the glass with turpentine, or you will spoil the calibration.'],
      trouble:['Leave those cedar shims under my table legs alone! Took Morag twenty minutes to get the teapot level!','Watch that runaway herring keg before it takes your ankles!'],
      about:[
       'My brother-in-law Fernand smokes the finest alder herring on Nipissing, though I wish he would stack his casks on the port side for once.',
       'Morag keeps the foghorn ledger neat as print. Only soul on this shoal who never spills her soup.'
      ]
     }
    },
    {
     id:'fernand',name:'Fernand Guérin',sex:'m',age:49,craft:'herring-smoker & cooper',
     looks:'alder-smoked canvas apron, rolled flannel sleeves, oak bung-mallet tucked in his belt',temper:'merry',
     day:[[6,[-4.6,-1.6],'feeds alder chips to the smokehouse'],[11,[4.2,-2.2],'rolls another herring cask to starboard'],[15,[-4.2,-1.4],'hangs fresh herring on the cedar racks'],[19,[3.8,2.6],'chases a runaway keg'],[22,[-0.6,0.4]]],
     trade:{sells:{food:16,fish:18,wood:14},buys:{charcoal:20,oil:24}},
     lines:{
      hello:[
       'Bienvenue sur le quai qui penche! Watch the loose barrel on the deck, mon ami, elle roule plus vite que mon beau-frère ne veut l’avouer!',
       'Je fume le hareng au bois d’aulne depuis le matin. Murdoch says put the heavy casks on the high side, mais les barils descendent tout seuls vers tribord!',
       'Goûte à mon poisson fumé avant de grimper dans la tour. C’est meilleur que de discuter du niveau à bulle avec Murdoch!'
      ],
      again:[
       'Encore un tonneau qui a glissé jusqu’à la lisse! Give that keg a shove uphill if you like, tu vas voir, she comes straight back down like a dog.',
       'Si tu veux allumer le grand phare rouge et blanc, tourne le treuil dans la cave pendant que quelqu’un lâche le frein là-haut.'
      ],
      evening:['La fumée d’aulne sent bon sur l’eau le soir. Even the gulls over Callander Bay turn their heads toward our stacks.'],
      rain:['Il pleut, tant mieux pour le feu d’aulne! Slow smoke makes the herring shine like copper.'],
      winter:['En hiver, mes tonneaux de hareng font de très bons traîneaux jusqu’à la glace.'],
      known:['Ah, te voilà revenu! Murdoch still swears the lake is crooked, et moi je garde mes barils bien calés.'],
      trouble:['Attention au tonneau, sacrebleu!','Ne touche pas au feu d’aulne avec des bottes mouillées!'],
      about:[
       'Murdoch est un bon gars, mais il a peint un petit point rouge sur son niveau à bulle pour avoir toujours raison.',
       'Morag et moi on cache des cales de cèdre sous la table chaque matin avant qu’il ne verse son thé.'
      ]
     }
    },
    {
     id:'morag',name:'Morag MacNab',sex:'f',age:27,craft:'signal-hand & ledger-keeper',
     looks:'navy wool jumper, brass foghorn ledger under one arm, pocketful of whittled cedar wedges',temper:'dry',
     day:[[6,[1.0,1.8,11.03],'checks the Fresnel lens on the gallery'],[11,[0.8,0.8],'shins cedar wedges under the table'],[15,[1.0,1.8,11.03],'keeps the South Bay signal watch'],[19,[0.8,0.8],'entries in the foghorn ledger'],[22,[0.4,-0.8]]],
     lines:{
      hello:[
       'Six degrees and two minutes of starboard list, measured honestly from the window sill, though you did not hear that from me. Uncle Murdoch thinks the east shore dropped.',
       'Step inside the keeper’s room and mind the brass oil tin on the floorboards. If you bump it uphill it rolls straight back to the wainscoting every single time.',
       'I whittle three new cedar wedges a week so our soup stays in the tureen. Uncle Murdoch credits his own steady hand.'
      ],
      again:[
       'Climb the spiral stairs up to the lantern gallery if you want the full view of South Bay. You can feel all six degrees in your calves eleven metres up.',
       'Wind the counterweight down in the herring cellar and trip the prism brake up on my gallery; the red sector lights up the whole bay.'
      ],
      evening:['Once the dusk mist gathers over South Bay, our sweeping beam reaches clear past Boomhead and the south ferry.'],
      rain:['Keep a hand on the spiral rail climbing up in wet weather; the inner wall leans toward your left shoulder all the way round.'],
      winter:['In January I slide the coal scuttle across the keeper’s room floor with one toe and it parks itself beside the stove.'],
      known:['Glad you got the red sector sweeping! Uncle Murdoch has been beaming since the horn blew, and he still has not noticed his painted spirit level is gone.'],
      trouble:['Steady on the gallery rail, it is a clear eleven metres down to the shoal!','Watch your footing on the tilted boards!'],
      about:[
       'Uncle Murdoch painted that red dot on the spirit-level vial with red-lead lantern paint three summers ago and swore himself into believing it.',
       'Uncle Fernand stacks every single fresh herring keg on the low starboard side because rolling them uphill makes his back ache.'
      ]
     }
    }
   ]
  }
 ]

const camps=[
 {
  id:'trapper-beaver-creek',size:'camp',kind:'Trappers’ bush camp',on:'bush',
  name:'Beaver Creek Trappers',x:9745,z:9815,yaw:-2.32,r:16,
  text:'Two French-Canadian bush trappers camped beside a cedar swale, currently losing a bitter battle of wits against one scar-faced wolverine that empties their line every second night.',
  buildings:[
   {id:'shelter',type:'leanto',x:0,z:-5,a:0,name:'Trappers’ Lean-to',seed:71,open:true}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:1,a:0},
   {id:'stretcher',type:'hides',x:-6,z:-2,a:.4},
   {id:'trapline',type:'trap',x:6,z:2,a:-.3},
   {type:'woodpile',x:6,z:-5,a:.2},
   {type:'barrels',x:-6,z:4,a:0},
   {type:'kettle',x:1,z:2,a:0},
   {type:'lantern',x:-2,z:-3,a:0}
  ],
  paths:[[0,-4,0,10,1.2]],
  beasts:[{kind:'dog',x:-3,z:3,n:1}],
  people:[
   {
    id:'alcide',name:'Alcide Bouchard',sex:'m',age:49,craft:'bush trapper',
    looks:'tuque pulled low, spruce-gum on his mittens, grey stubble',temper:'exasperated',
    day:[[6,'trapline','checks jaw-springs'],[12,'fire','boils salt pork'],[14,'stretcher','scrapes beaver pelts'],[21,'shelter']],
    home:'shelter',
    trade:{sells:{furs:50,pelt:32,snare:16},buys:{ammo:28,bannock:10,spirit:34}},
    lines:{
     hello:[
      'Careful where you step, friend. We set a blind deadfall for the p’tit crisse that’s been robbing our cache.',
      'Thirty winters on Nipissing creeks and never once did a carcajou untie my rawhide lashings until this week.',
      'You smell cedar smoke and burnt lard? That means Remy let the kettle boil dry again.'
     ],
     again:[
      'Not a single marten left untouched on the south bend. The brute took the bait and left a pine cone in the pan.',
      'If you see a squat brown fiend with a white scar across his snout, do not offer him your boots.'
     ],
     evening:['Darkness comes quick under these hemlocks. Hang your food sack high or lose your breakfast.'],
     rain:['Wet bush hides our bootprints, which would help if that wolverine didn’t hunt by pure spite.'],
     winter:['Wait till the snow crusts over. Then we’ll read his trail plain as newspaper print.'],
     known:['Good to see an honest face in the brush. Sit by the coals and take the chill off your knees.'],
     trouble:[
      'Easy now! Between a thieving wolverine and a bold stranger, my patience is worn paper-thin.',
      'Keep your hands clear of our pelts or I’ll spring a number-four trap on your shins!'
     ],
     about:[
      'Remy thinks the beast is a cursed timber-boss come back from the Ottawa. I think it’s just smart and hungry.',
      'Old Gordon down at Shoal Point trades us smoked sturgeon whenever the bush runs lean.'
     ]
    }
   },
   {
    id:'remy',name:'Remy Lachance',sex:'m',age:27,trade:'junior trapper',
    looks:'red sash, knife tucked in his belt, wide darting eyes',temper:'superstitious',
    day:[[6,'stretcher','ties stretching hoops'],[12,'fire','stirs the pot'],[15,'trapline','baits snares'],[21,'shelter']],
    home:'shelter',
    lines:{
     hello:[
      'Cross yourself before you laugh, ostie. No ordinary wolverine stacks four empty tins in a neat triangle.',
      'Alcide swears it’s just an old boar carcajou, but I heard it chuckling behind the birchfall last night.',
      'Have you got any salt? Even the pork barrel smells nervous out here.'
     ],
     again:[
      'I hung our flour sack twelve feet up a smooth poplar. Come morning, only the string was left.',
      'Every snap of a dry twig makes my scalp lift half an inch.'
     ],
     evening:['Throw another split birch on the fire. Shadows get long teeth after sundown.'],
     rain:['Rain drips off the lean-to tarp right onto my collar. Even the weather sides with the beast.'],
     winter:['When freeze-up hits we’re hauling back to Claybank for a week of warm walls and cider.'],
     known:['You’re braver than me, walking this creek after dusk without a lantern.'],
     trouble:[
      'Back off! I’ve got enough monsters in these woods without you acting like one!',
      'Leave the camp alone or Alcide will fetch the double-barrel!'
     ],
     about:[
      'Alcide knows every beaver dam between here and French River, though this brute has him talking to himself.',
      'They say the Claybank creamery makes cheese strong enough to keep bears away. Maybe we should try a wheel.'
     ]
    }
   }
  ],
  finds:[
   {id:'wolverine-tuft',x:6,z:3,label:'Inspect the sprung steel trap',text:'A heavy steel trap lies neatly flipped upside down with a stiff tuft of dark-brown wolverine hair caught in the chain ring and the bait cleanly stolen.',give:{snare:1,pelt:1}}
  ]
 },
 {
  id:'prospector-mica-ridge',size:'camp',kind:'Prospectors’ camp',on:'bush',
  name:'Mica Ridge Prospectors',x:18175,z:10420,yaw:-0.75,r:16,
  text:'Two hardrock mineral hunters camped on a glittering ridge of white mica and rusty gossan, sleeping with one eye on a padlocked iron-banded sample chest.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Prospectors’ Tent',seed:72,open:true},
   {id:'shed',type:'leanto',x:5,z:-4,a:-.25,name:'Assay Lean-to',seed:73,open:true}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:2,a:0},
   {id:'samplebox',type:'crates',x:4,z:-1,a:.1},
   {type:'stones',x:-6,z:3,a:.5},
   {type:'grindstone',x:6,z:4,a:0},
   {type:'woodpile',x:-6,z:-1,a:0},
   {type:'lantern',x:2,z:-3,a:0}
  ],
  paths:[[0,-4,0,10,1.2]],
  people:[
   {
    id:'trevor',name:'Trevor Polglase',sex:'m',age:44,craft:'Cornish prospector',
    looks:'iron-stained duck jacket, brass loupe on a cord, chipped knuckles',temper:'guarded',
    day:[[6,'samplebox','taps quartz samples'],[12,'fire','drinks strong tea'],[14,'shed','labels ore bags'],[21,'tent']],
    home:'tent',
    trade:{sells:{ore:34,nickel:78,garnet:62},buys:{tools:64,ammo:30,bannock:10}},
    lines:{
     hello:[
      'Keep your boot off that gossan outcrop, mate. Looks like common rust till you crack the fresh face.',
      'No, we haven’t staked a mine yet, and no, you can’t peek inside the locked chest.',
      'Twenty years from Cornwall to the Sudbury cut, and I still know good nickel-glance by the weight in my palm.'
     ],
     again:[
      'Every wandering timber cruiser suddenly turns geologist the minute they spot a prospector’s hammer.',
      'If you’re buying loose garnet or raw ore, step up. If you’re fishing for our compass bearings, walk on.'
     ],
     evening:['Dusk turns every wet mica flake into fool’s silver. Better pack the hammers till sunrise.'],
     rain:['Rain washes the moss off the ledges. Only time a prospector thanks a wet sky.'],
     winter:['Snow buries the veins, so we haul the best sacks to the assay office before November locks us out.'],
     known:['You keep a quiet tongue, which is rarer than copper up here. I’ll give you fair rate on stone.'],
     trouble:[
      'Touch that sample chest and you’ll taste a four-pound drilling hammer!',
      'Claim-jumpers don’t walk off Mica Ridge on two straight legs!'
     ],
     about:[
      'Hamish pours acid on every pebble I bring back. When his eyebrows shoot up, I know we’ve struck colour.',
      'Surveyors over at South Line keep asking where we chipped our cores. Tell them nothing.'
     ]
    }
   },
   {
    id:'hamish',name:'Hamish Cruickshank',sex:'m',age:36,trade:'Scots assayer',
    looks:'acid-spotted apron, spectacles tied with twine, neat leather satchel',temper:'dry',
    day:[[6,'shed','tests ore shavings'],[12,'fire','eats oatcakes'],[14,'samplebox','tallies assays'],[21,'tent']],
    home:'tent',
    lines:{
     hello:[
      'Mind your elbow by the blowpipe table. One drop of nitric acid ruins both my ledger and your trousers.',
      'Trevor sees a fortune in every rusty cobble. My job is telling him when it’s iron pyrites and when it’s wages.',
      'This ridge carries fair garnet and a whisper of nickel, though I’ll not swear on the tonnage yet.'
     ],
     again:[
      'Padlock’s mostly to keep curiosity out and rainwater off the chalk tags.',
      'Bring me clean charcoal if you pass a lime kiln. Pine embers burn too dirty for a proper bead test.'
     ],
     evening:['Candlelight lies about mineral colour. Assay work ends when the sun drops behind the pines.'],
     rain:['Keep the canvas flap pegged tight. Damp ruins my dry-flux powder in ten minutes.'],
     winter:['Come frost we’ll winter in town and let the Toronto syndicates argue over our samples.'],
     known:['Sensible sort, you are. Most folks ask if it’s gold before they even say good morning.'],
     trouble:[
      'Step back from my glassware! Nitric burns a sight worse than black powder!',
      'Leave this camp at once or I’ll shout for Trevor’s mallet!'
     ],
     about:[
      'Trevor could smell a sulphide seam through three feet of peat, stubborn old Cornishman that he is.',
      'Manitou Lime Island burns the cleanest limestone on this side of the lake.'
     ]
    }
   }
  ],
  finds:[
   {id:'vein-chip',x:-5,z:4,label:'Pick up glittering vein chips',text:'Beneath a peeled birch root lie two heavy, freshly hammered ore chips veined with dull nickel-grey metal and tiny red garnets.',give:{nickel:1,garnet:1}}
  ]
 },
 {
  id:'surveyors-south-line',size:'camp',kind:'Survey chainmen’s camp',on:'bush',
  name:'South Line Chainmen',x:22405,z:14050,yaw:-0.59,r:16,
  text:'Three junior Crown survey chainmen camped off the southern township line, frantically fishing a muskeg creek with a willow pole after losing Chief Holloway’s spare sixty-six-foot Gunter chain.',
  buildings:[
   {id:'bigtent',type:'bigtent',x:0,z:-4,a:0,name:'Chainmen’s Tent',seed:74,open:true}
  ],
  props:[
   {id:'fire',type:'fire',x:-4,z:3,a:0},
   {id:'maptable',type:'table',x:4,z:2,a:-.2},
   {type:'crates',x:6,z:-2,a:.1},
   {type:'woodpile',x:-6,z:-2,a:.3},
   {type:'flag',x:6,z:6,a:0},
   {type:'lantern',x:3,z:1,a:0}
  ],
  paths:[[0,-4,0,10,1.2]],
  people:[
   {
    id:'walter',name:'Walter Osgood',sex:'m',age:23,trade:'head chainman',
    looks:'sweat-ringed collar, mud to the thighs, chewed pencil stub',temper:'panicky',
    day:[[6,'maptable','checks link counts'],[12,'fire','bolts down biscuits'],[14,'maptable','sketches creek bed'],[21,'bigtent']],
    home:'bigtent',
    lines:{
     hello:[
      'Please tell me you aren’t from Holloway’s survey post! The Chief thinks we’re two miles further east!',
      'Sixty-six feet of tempered iron links, sunk straight into four feet of black beaver-sludge!',
      'If Holloway finds out we dropped his spare Gunter chain, he’ll make us pace the whole township in our boots!'
     ],
     again:[
      'Paddy hooked a sunken barrel hoop and shouted so loud I nearly fell off the log.',
      'We’ve got forty-eight hours before the supply canoe checks our blazes. Forty-eight!'
     ],
     evening:['Too dark to dredge the creek now. Tomorrow at first light we’re wading in up to our ribs.'],
     rain:['Rain makes the creek rise six inches, which puts that blasted chain six inches further from our fingers.'],
     winter:['If it freezes into the creek bottom before we fish it out, I’m emigrating to Manitoba.'],
     known:['You haven’t breathed a word to Chief Holloway, have you? Bless you, friend.'],
     trouble:[
      'Don’t start a brawl here! I’ve already got enough disaster for one government season!',
      'Back off! Paddy’s got a brush-axe and terrible aim!'
     ],
     about:[
      'Chief Holloway up on the north road can tell if a line is half a link short just by squinting down the trees.',
      'Kenneth’s been tallying every scrap of wire we drag up like it’s Crown treasure.'
     ]
    }
   },
   {
    id:'paddy',name:'Paddy Flaherty',sex:'m',age:21,trade:'survey axeman',
    looks:'rolled sleeves, grin ear to ear, muddy hemp rope over shoulder',temper:'cheerful',
    day:[[6,'fire','ties magnet to pole'],[12,'fire','roasts bacon'],[14,'maptable','coils dredge line'],[21,'bigtent']],
    home:'bigtent',
    lines:{
     hello:[
      'Afternoon! Care to fish for Crown iron? So far I’ve landed two horseshoes and a rusty tin boot-heel.',
      'Walter’s sweating like a horse in July, all over a chain we’ll have back by supper.',
      'Best part of bush surveying is nobody sees when you sit on a stump for twenty minutes.'
     ],
     again:[
      'Wait till I tie a bigger iron hook on this willow pole. That Gunter chain doesn’t stand a chance.',
      'My arms are sore from blazing spruce all week, so creek-fishing feels like a holiday.'
     ],
     evening:['Pass the kettle and leave the mud for morning. A man can’t worry on a full belly.'],
     rain:['Little rain washes the creek muck off my shins for free.'],
     winter:['Come snow they pay us off and I’m buying the thickest wool coat in North Bay.'],
     known:['Still rooting for us? If we haul that chain up I’ll buy you a spruce beer at Boomhead.'],
     trouble:[
      'Whoa there, hothead! Save your fists for the brush-clearing!',
      'Try anything crooked and three chainmen will sit on you till you’re flat!'
     ],
     about:[
      'Walter takes Holloway way too seriously. Nobody ever died of a muddy survey chain.',
      'Boomhead’s only a short haul east if we run short of flour.'
     ]
    }
   },
   {
    id:'kenneth',name:'Kenneth Bain',sex:'m',age:25,trade:'survey rodman',
    looks:'wire spectacles, leather notebook, clean-brushed boots',temper:'meticulous',
    day:[[6,'maptable','enters transit bearings'],[12,'fire','drinks barley tea'],[14,'maptable','checks brass pins'],[21,'bigtent']],
    home:'bigtent',
    lines:{
     hello:[
      'One hundred links make one chain, and right now zero of our hundred links are dry.',
      'I told Walter not to swing the chain over a mossy deadfall. Did anyone listen to the rodman? Never.',
      'At least our sighting stakes are straight to a quarter-degree. Holloway can’t fault the line itself.'
     ],
     again:[
      'We still have nine of the ten brass tally-pins, though I’m sure the tenth rolled near the flag.',
      'If you’re walking east toward Boomhead, follow the fresh white blazes on the red pines.'
     ],
     evening:['Checking my field book by lantern before I turn in. One smudged digit ruins a whole concession.'],
     rain:['Oilskin over the field book first, my own hat second. That’s Crown rule number one.'],
     winter:['Winter surveying on frozen lakes is twice as fast, provided your thumbs don’t stick to the brass.'],
     known:['Always glad to talk to someone who reads a compass without spinning in circles.'],
     trouble:[
      'Put that away! Destroying Crown survey instruments is a jail offence!',
      'Step off our station line right now!'
     ],
     about:[
      'Paddy keeps morale up, even if he did drop the chain in the deepest hole on the creek.',
      'The prospectors over on Mica Ridge eye our stakes as if we’re stealing their rock.'
     ]
    }
   }
  ],
  finds:[
   {id:'tally-pin',x:5,z:5,label:'Retrieve dropped survey pin',text:'Half-buried beside the red-cloth range flag sit two brass survey tally-pins and a stoppered vial of India ink.',give:{peg:2,ink:1}}
  ]
 },
 {
  id:'painter-durrell-point',size:'camp',kind:'Shoreline painter’s camp',on:'shore',
  name:'Durrell Point Easel',x:19295,z:6835,yaw:2.62,r:16,
  text:'A solitary canvas tent and pine easel pitched on a windswept point above the eastern bay, where a Toronto landscape painter battles two brazen crows over his last tube of vermilion oil paint.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.3,name:'Julian’s Canvas Tent',seed:75,open:true}
  ],
  props:[
   {id:'easel',type:'easel',x:3,z:2,a:.15},
   {id:'fire',type:'fire',x:-5,z:3,a:0},
   {type:'canoe',x:5,z:8,a:-.4},
   {type:'crates',x:-1,z:-3,a:.2},
   {type:'bench',x:1,z:0,a:.15},
   {type:'lantern',x:-2,z:1,a:0}
  ],
  paths:[[-3,-3,3,7,1.1]],
  people:[
   {
    id:'julian',name:'Julian Vance',sex:'m',age:33,craft:'landscape painter',
    looks:'linseed-stained smock, floppy velvet tam, vermilion smudge on cheek',temper:'high-strung',
    day:[[6,'easel','paints dawn water'],[12,'fire','boils coffee'],[14,'easel','mixes cobalt glaze'],[21,'tent']],
    home:'tent',
    trade:{sells:{ink:22,cloth:18},buys:{oil:32,berries:12,bannock:10}},
    lines:{
     hello:[
      'Shoo, you feathered thieves! Oh, pardon me, I thought you were the crow that stole my Prussian blue.',
      'Stand two paces left, please. You’re blocking the exact reflection of the pine headland.',
      'Toronto thinks Nipissing is all grey timber. Have they ever seen this shore burn orange at dawn?'
     ],
     again:[
      'That ragged crow pecked right through my vermilion tube. Bright red footprints all over my bench!',
      'Peaceful at dawn now, at least. All week some madman down the coast hammered an iron bell before sun-up!'
     ],
     evening:['Cobalt twilight lasts eleven minutes flat. Do not ask me directions while the sky is turning violet.'],
     rain:['Rain on Nipissing turns the water pure pewter. Impossible to mix without fresh linseed oil.'],
     winter:['I’ll pack my stretchers before the bay freezes, though I’d give my boots to paint snow on red granite.'],
     known:['Ah, a viewer with patience! Look at the shoreline light on this panel, tell me if the wave-crest reads true.'],
     trouble:[
      'Keep back from the wet canvas! Do you know what a smudge costs in turpentine and fury?',
      'Touch my paintbox and I’ll blind you with raw umber!'
     ],
     about:[
      'Reverend Finch down at All Saints has a lovely chapel, if only he’d stop ringing that cannon of a bell at four in the morning.',
      'The fishermen at Shoal Point laugh at my canvases until I sketch their boats in charcoal.'
     ]
    }
   }
  ],
  finds:[
   {id:'sketch-rag',x:2,z:-1,label:'Unwrap the oil-stained cloth',text:'Tucked beneath the paintbox lies a clean square of primed linen wrapped around a fresh bottle of drawing ink.',give:{ink:1,cloth:1}}
  ]
 },
 {
  id:'loggers-birch-hollow',size:'camp',kind:'Timber cutters’ camp',on:'bush',
  name:'Birch Hollow Cutters',x:16635,z:-15805,yaw:-1.98,r:18,
  text:'Four winter pine cutters, two North-Shore Finns and two Ottawa-Valley Frenchmen, camped in a quiet hollow filing seven-foot crosscut teeth ahead of the first hard frost.',
  buildings:[
   {id:'bigtent',type:'bigtent',x:-4,z:-5,a:.15,name:'Cutters’ Tent',seed:76,open:true},
   {id:'shed',type:'leanto',x:6,z:-4,a:-.2,name:'Filing Lean-to',seed:77,open:true}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:2,a:0},
   {id:'sawhorse',type:'sawhorse',x:6,z:1,a:.3},
   {type:'woodpile',x:-7,z:1,a:.1},
   {type:'grindstone',x:4,z:5,a:0},
   {type:'barrels',x:-5,z:6,a:-.2},
   {type:'sledge',x:0,z:8,a:.4},
   {type:'lantern',x:2,z:-1,a:0}
  ],
  paths:[[-3,-4,0,10,1.4]],
  people:[
   {
    id:'mikko',name:'Mikko Niemi',sex:'m',age:38,craft:'head sawyer',
    looks:'heavy wool shirt, scarred knuckles, quiet grey eyes',temper:'taciturn',
    day:[[6,'sawhorse','files raker teeth'],[12,'fire','eats pork stew'],[14,'sawhorse','sets crosscut kerf'],[21,'bigtent']],
    home:'bigtent',
    trade:{sells:{wood:18,wedge:20,tools:58},buys:{meat:16,grease:22,spirit:34}},
    lines:{
     hello:[
      'Sharp saw talks quiet. Dull saw screams all morning.',
      'We cut white pine forty inches at the butt when the ground freezes hard enough for the sledges.',
      'Sit. Kettle is hot.'
     ],
     again:[
      'Three strokes with a flat file on every raker tooth. Not two, not four.',
      'Good timber still stands north of this hollow if the fires stay out.'
     ],
     evening:['Night air sharpens the frost. Good for icing the haul road soon.'],
     rain:['Rain rusts a bright blade in one hour. Wipe it down with tallow.'],
     winter:['Deep snow is our friend. Slides two tons of pine with one team of horses.'],
     known:['You walk quiet in the bush. Better than half the crew.'],
     trouble:[
      'Put your weapon away. Four axe-men stand right here.',
      'Take your fight down the road, not into my filing camp.'
     ],
     about:[
      'Telesphore talks twice as fast as he cuts, yet somehow his stack is always even with mine.',
      'Eero is my sister’s boy from Sault Ste. Marie. Strong shoulders, stubborn skull.'
     ]
    }
   },
   {
    id:'eero',name:'Eero Korhonen',sex:'m',age:29,trade:'pine feller',
    looks:'knitted cap, birch-bark sheath knife, broad grin',temper:'dry',
    day:[[6,'shed','grinds axe bits'],[12,'fire','drinks strong coffee'],[14,'sawhorse','tests saw tension'],[21,'bigtent']],
    home:'bigtent',
    lines:{
     hello:[
      'Watch your fingers near that grindstone. We sharpen these bits so fine you could shave a deacon.',
      'Ottawa men file their teeth wide for soft pine. Finns file clean and pull half as hard.',
      'Got any spare tallow? Nothing sings like a greased blade in cold pitch.'
     ],
     again:[
      'Telesphore bet half a plug he can drop a ninety-foot pine onto a peg. He’s already missed twice.',
      'My uncle Mikko said four words all Tuesday, which was a regular speech for him.'
     ],
     evening:['Nothing beats hot pea soup when your shoulders ache from the saw-pit.'],
     rain:['Wet bark slips under caulked boots. Stay off downed logs till the wind dries them.'],
     winter:['Wait till twenty below. Every axe blow rings like a church bell.'],
     known:['Still wandering these ridges? Keep your ears open for timber coming down.'],
     trouble:[
      'Drop it, stranger! We split four-foot blocks for fun out here!',
      'Start swinging here and you’ll wake up in a brush pile!'
     ],
     about:[
      'Noel dreams of riding the spring logs all the way down to Boomhead.',
      'Salt-Rook Drovers camped west of us have good salt beef if you’ve got silver.'
     ]
    }
   },
   {
    id:'telesphore',name:'Telesphore Gauthier',sex:'m',age:42,trade:'timber notchman',
    looks:'plaid mackinaw, red neckerchief, curling moustache',temper:'jovial',
    day:[[6,'sawhorse','chalks felling wedges'],[12,'fire','tells camp yarns'],[14,'shed','checks sledge runners'],[21,'bigtent']],
    home:'bigtent',
    lines:{
     hello:[
      'Tabarnac! A visitor who doesn’t owe me tobacco! Come warm your hands before the Finns scare you into silence.',
      'A good notchman puts a hundred-foot pine right between two saplings without bruising a twig.',
      'You smell that spruce pitch? Better than any cologne sold on Sparks Street.'
     ],
     again:[
      'Tell Eero my pine missed the peg by three inches only because a squirrel distracted me.',
      'Once the haul roads ice over, you’ll hear our teams singing half a mile before you see them.'
     ],
     evening:['Pass the tin mug and let’s hear what news is stirring down by the lake!'],
     rain:['Wet coat, dry heart. That’s the Ottawa Valley way.'],
     winter:['Forty below and clear stars, that’s when the real pine comes out of the bush!'],
     known:['Welcome back, friend! Take a stool and mind the wet paint on the sledge runners.'],
     trouble:[
      'Whoa now! Save that temper for a knotty hemlock!',
      'Four loggers against one fool is poor arithmetic, my friend!'
     ],
     about:[
      'Mikko looks fierce as a winter owl, yet he patched my split thumb cleaner than any town doctor.',
      'Boomhead’s cook Aino makes bear stew worth ten miles on snowshoes.'
     ]
    }
   },
   {
    id:'noel',name:'Noel Desjardins',sex:'m',age:24,trade:'swamp-cutter',
    looks:'patched corduroy trousers, bright scarf, quick restless hands',temper:'restless',
    day:[[6,'shed','splits kindling'],[12,'fire','carves birch spoon'],[14,'sawhorse','hauls cedar wedges'],[21,'bigtent']],
    home:'bigtent',
    lines:{
     hello:[
      'I clear brush all winter so the teams can haul, and come April I’m signing on as a whitewater driver!',
      'Ever seen the sorting chute at Boomhead when the spring ice breaks? Logs stacked ten feet high!',
      'One more month of swamp-cutting and I’ll have enough wages for new cork-soled boots.'
     ],
     again:[
      'Telesphore says I swing my axe too fast, but my cord pile is already waist-high.',
      'Did you pass the railway navvies further east? Heard they’re blasting straight through solid granite.'
     ],
     evening:['Stars through pine boughs look twice as bright up here in the hollow.'],
     rain:['My boots squelch every step, yet I’d still rather be out here than sweeping a town store.'],
     winter:['First good snow I’m trading my brush-hook for a peavey pole!'],
     known:['Good seeing you again! Tell the folks at Boomhead Noel Desjardins is coming in April!'],
     trouble:[
      'Hey! Keep your distance or I’ll holler for Mikko!',
      'Don’t mess with our gear!'
     ],
     about:[
      'Telesphore taught me how to read a lean in a crooked pine before it pinches the blade.',
      'Moonshine Hollow lies west of us, though Mikko forbids us buying a drop till the cut is finished.'
     ]
    }
   }
  ],
  finds:[
   {id:'hickory-wedge',x:6,z:2,label:'Check beneath the sawhorse',text:'Tucked under the heavy timber sawhorse are two seasoned ironwood felling wedges and a jar of saw-grease.',give:{wedge:2,grease:1}}
  ]
 },
 {
  id:'navvies-grade-camp',size:'camp',kind:'Railway navvies’ camp',on:'road',
  name:'East Grade Navvies',x:22900,z:-14000,yaw:0,r:18,
  text:'Four railway track-graders, Italian rock-drillers and Irish barrow-men, camped beside the eastern spur grade with iron wheelbarrows, black-powder kegs, and a battered button accordion.',
  buildings:[
   {id:'messtent',type:'bigtent',x:-4,z:-4,a:.1,name:'Navvies’ Mess Tent',seed:78,open:true},
   {id:'sleeptent',type:'tent',x:6,z:-4,a:-.2,name:'Drillers’ Tent',seed:79,open:false}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:2,a:0},
   {id:'barrows',type:'cart',x:-6,z:4,a:.4},
   {type:'barrels',x:6,z:3,a:-.2},
   {type:'crates',x:3,z:-2,a:0},
   {type:'woodpile',x:-7,z:-1,a:.1},
   {type:'bench',x:0,z:5,a:0},
   {type:'lantern',x:2,z:1,a:0}
  ],
  paths:[[0,-4,0,14,1.6]],
  people:[
   {
    id:'marco',name:'Bruno Marchetti',sex:'m',age:34,craft:'rock-driller',
    looks:'granite dust in his hair, rolled linen sleeves, brass watch-chain',temper:'proud',
    day:[[6,'barrows','checks drill steels'],[12,'fire','eats polenta and pork'],[14,'barrows','packs powder tamping'],[21,'sleeptent']],
    home:'sleeptent',
    trade:{sells:{stone:24,ammo:32,tools:60},buys:{meat:16,oil:30,spirit:34}},
    lines:{
     hello:[
      'Three blows of the sledge, quarter turn of the steel, three blows more. That is how you open Canadian granite.',
      'Keep your pipe well clear of those banded kegs unless you wish to inspect the clouds.',
      'They hire us for the hard rock cuts because Italian drillers leave a wall straight as a church nave.'
     ],
     again:[
      'Six more chains of ballast and the rail-laying gang can bring the iron right past this bend.',
      'My brother Aldo plays better than half Montreal’s dance halls when the shovel hasn’t cramped his hands.'
     ],
     evening:['When the whistle blows at six, the granite can wait till morning. Bring a cup to the fire.'],
     rain:['Wet powder misfires and kills good men. We tarpaulin the kegs before we cover our own beds.'],
     winter:['Frost helps split the rock seams, though a cold iron sledge stings straight to the elbow.'],
     known:['Good shoulders on you! If you ever want two dollars a day on the rock cut, ask for Bruno.'],
     trouble:[
      'Back off! One wrong spark near my powder boxes and nobody walks away!',
      'Start a fight with grade-men and you’ll meet four oak pick-handles!'
     ],
     about:[
      'Cormac curses the muskeg every hour, yet he knows gravel grade better than the company engineers.',
      'Aldo sends half his wages home to Piedmont and spends the rest on accordion reeds.'
     ]
    }
   },
   {
    id:'lorenzo',name:'Aldo Marchetti',sex:'m',age:26,trade:'barrow-man and accordionist',days:[93,84],
    looks:'dark curls, red wool vest, battered button accordion on lap',temper:'warm',
    day:[[6,'barrows','greases wheel axles'],[12,'fire','boils garlic broth'],[14,'barrows','hauls crushed gravel'],[20,'fire','plays evening tunes'],[22,'sleeptent']],
    home:'sleeptent',
    lines:{
     hello:[
      'Buon giorno, traveller! Rest your boots. I’ll play a lively tune as soon as the kettle sings.',
      'All day I push granite barrows uphill, so at evening I push only bellows and buttons.',
      'Listen to the road crews whistle along when I strike up a fast tarantella!'
     ],
     again:[
      'Even gruff old Cormac taps his heel when he thinks nobody is watching.',
      'Bellows leather needs a little tallow before the autumn cold cracks the folds.'
     ],
     evening:['Hear that? Two bars of music and a bush camp feels like a piazza!'],
     rain:['Accordion stays dry inside my coat while I sit out the shower. A man must protect his music.'],
     winter:['Cold fingers play slow waltzes. Better than no waltzes at all.'],
     known:['My friend returns! Tell me, do you favour a reel or an Italian march tonight?'],
     trouble:[
      'Hey! Mind my accordion, you brute!',
      'We are peaceful working men! Take your anger down the grade!'
     ],
     about:[
      'Bruno drilled through the toughest spur west of Mattawa without snapping a single steel.',
      'Ronan brings us fresh spring water and all the gossip from every station agent on the line.'
     ]
    }
   },
   {
    id:'cormac',name:'Cormac Gallagher',sex:'m',age:41,trade:'grade foreman',
    looks:'clay-caked boots, brass pocket watch, bristling red sideburns',temper:'gruff',
    day:[[6,'barrows','inspects culvert fill'],[12,'messtent','checks time-book'],[14,'barrows','paces grade stakes'],[21,'messtent']],
    home:'messtent',
    lines:{
     hello:[
      'If you’re looking for the pay-car, you’re three days early and standing on my fresh gravel.',
      'We dumped forty barrows of granite into that bog sinkhole yesterday and the mud ate every stone by dawn.',
      'Company engineer sits in North Bay drawing lines over sixty-foot muskeg. Let him push a barrow once!'
     ],
     again:[
      'Keep your horse off the fresh ballast shoulder. Took four men all morning to tamp that edge.',
      'Good crew here, Italian and Irish both, long as the pork barrel holds out.'
     ],
     evening:['Six o’clock and the grade’s two rods longer than it was at dawn. Honest day’s work.'],
     rain:['Rain turns clay into axle grease. Half my crew spent the afternoon sliding backwards.'],
     winter:['Once the bog freezes solid, we’ll lay cribwork right over it and dare the spring thaw to move it.'],
     known:['Still roaming the bush road? Watch for runaway ballast carts round the east bend.'],
     trouble:[
      'Step off my grade before I introduce you to a tamping bar!',
      'We’ve got no room for road-toughs in a working camp!'
     ],
     about:[
      'Bruno’s the steadiest powder-man on the whole division.',
      'Ronan’s quick on his feet, though he talks ten words to every bucket of water.'
     ]
    }
   },
   {
    id:'declan',name:'Ronan Duffy',sex:'m',age:22,trade:'camp water-boy',
    looks:'tin yoke across shoulders, freckled grin, battered cap',temper:'bright',
    day:[[6,'fire','fills water pails'],[12,'messtent','dishes out stew'],[14,'barrows','carries dippers to crew'],[21,'messtent']],
    home:'messtent',
    lines:{
     hello:[
      'Cold spring water, right off the rock! Cost you nothing if you’ve got news from the lake!',
      'Heard a McIvor lad ran off to join our crew at dawn, only he never made it past the cattle drovers.',
      'Next spring I’m graduating from water pails to spiking ties. Twice the pay and half the running!'
     ],
     again:[
      'Every time Bruno shouts FIRE IN THE HOLE, the crows scatter for three miles.',
      'Aldo’s teaching me two chords on the accordion after supper.'
     ],
     evening:['Last pail hauled and my shoulders feel two inches taller without the yoke.'],
     rain:['Only day nobody yells for the water-boy is when the sky dumps it straight down their necks.'],
     winter:['In frost we boil tea instead of hauling cold buckets, which suits my ears fine.'],
     known:['Back again! Wait till you hear how far east we pushed the gravel since you passed!'],
     trouble:[
      'Hey! Cormac! Got a troublemaker poking around the kegs!',
      'Leave off! I’ll swing this tin pail right at your ears!'
     ],
     about:[
      'Cormac barks like a bulldog, yet he always slips extra bacon onto my plate.',
      'The cutters over in Birch Hollow trade us cedar kindling for blasting scraps.'
     ]
    }
   }
  ],
  finds:[
   {id:'powder-tin',x:4,z:-2,label:'Inspect the brass cap tin',text:'Left atop a gravel crate sits a sealed tin of ammo and a sack of dry charcoal.',give:{ammo:1,charcoal:1}}
  ]
 },
 {
  id:'fishermen-shoal-point',size:'camp',kind:'Sturgeon fishermen’s camp',on:'shore',
  name:'Shoal Point Nets',x:13210,z:4545,yaw:3.67,r:16,
  text:'Three sturgeon fishermen living beneath a tarped cedar shelter beside an upturned pointer-boat, smoking five-foot lake sturgeon over green alder coals.',
  buildings:[
   {id:'shelter',type:'leanto',x:-4,z:-4,a:.2,name:'Netters’ Lean-to',seed:80,open:true}
  ],
  props:[
   {id:'boat',type:'rowboat',x:5,z:4,a:-.4},
   {id:'nets',type:'nets',x:-5,z:4,a:.3},
   {id:'rack',type:'fishrack',x:5,z:-3,a:-.2},
   {id:'fire',type:'fire',x:0,z:1,a:0},
   {type:'barrels',x:-1,z:-5,a:0},
   {type:'woodpile',x:2,z:-6,a:.2},
   {type:'lantern',x:-2,z:-1,a:0}
  ],
  paths:[[-3,-3,4,7,1.2]],
  people:[
   {
    id:'gordon',name:'Gordon Pelton',sex:'m',age:51,craft:'sturgeon netter',
    looks:'oilskin apron, salt-bleached beard, calloused rope-hands',temper:'weather-beaten',
    day:[[6,'boat','checks gill-nets'],[12,'fire','tends alder smoke'],[14,'rack','salts sturgeon sides'],[21,'shelter']],
    home:'shelter',
    trade:{sells:{fish:16,spitfish:22,oil:30},buys:{wood:18,cloth:18,bannock:10}},
    lines:{
     hello:[
      'Smell green alder smoke? That’s sixty pounds of Nipissing sturgeon turning gold on the rack.',
      'Sturgeon don’t fight like pike. They sulk on the mud bottom like a sunken oak log till your net groans.',
      'Pull up a barrel if you’re buying fish. Fresh off the shoal this morning.'
     ],
     again:[
      'Steamer wake from the Cedar Slip boats keeps rolling our marker buoys onto the gravel.',
      'Best roe goes in the oak keg for the Toronto buyers. Rest feeds half the bush camps south of here.'
     ],
     evening:['Water lays flat at sunset, and you can hear the big fish rolling right out past the weed bed.'],
     rain:['Lake’s already wet, and so am I. Just throw a spare tarp over the smokefire.'],
     winter:['Come freeze we pull the pointer-boat high into the cedars and fish through holes off Goose Island.'],
     known:['Good customer! Take a warm strip off the rack, no charge for a steady hand.'],
     trouble:[
      'Keep off my drying rack or I’ll wrap you in wet hemp net!',
      'Don’t test three fishermen with gaff-hooks in reach!'
     ],
     about:[
      'Sylvie mends forty fathoms of net in the time it takes me to untangle one anchor line.',
      'Baptiste swears a sturgeon towed him half a mile Tuesday. Might even be true.'
     ]
    }
   },
   {
    id:'sylvie',name:'Sylvie Pelton',sex:'f',age:46,trade:'net-mender',
    looks:'knotted shawl, wooden netting shuttle flying, keen dark eyes',temper:'sharp',
    day:[[6,'nets','knits torn hemp mesh'],[12,'fire','boils fish broth'],[14,'nets','tars float corks'],[21,'shelter']],
    home:'shelter',
    lines:{
     hello:[
      'Mind your boots around the stretched twine. One spur-catch undoes an hour of my shuttle work.',
      'Men boast about hauling the fish in, yet without clean mesh every big sturgeon punches straight through.',
      'Trade you two smoked sides for decent flour or dry cloth if your pack isn’t empty.'
     ],
     again:[
      'Look at the tear in this leader net. Either a six-foot sturgeon or a submerged cedar snag did that.',
      'Trappers down at Beaver Creek bring us good beaver grease for waterproofing our boots.'
     ],
     evening:['Needle goes back in the horn case once I can’t count the knots by firelight.'],
     rain:['Tarred hemp doesn’t rot in rain, which is more than I can say for Gordon’s old hat.'],
     winter:['Winter evenings are when I knit the new spring leads beside a real stove.'],
     known:['Always nice to see someone who steps round the nets instead of through them.'],
     trouble:[
      'Get away from our barrels before I crack your knuckles with this ash oar!',
      'Try robbing a net camp and see how fast three gaffs move!'
     ],
     about:[
      'Gordon’s fished this shoal since he was twenty and still forgets to bail the skiff before rain.',
      'The brothers over at Kestrel Mill south of here buy our smoked fish on separate tabs so neither pays for the other.'
     ]
    }
   },
   {
    id:'baptiste',name:'Baptiste Morin',sex:'m',age:30,trade:'pointer-boat oarsman',
    looks:'striped jersey, rolled canvas trousers, easy grin',temper:'easygoing',
    day:[[6,'boat','pitches hull seams'],[12,'fire','eats smoked fish'],[14,'rack','splits alder sticks'],[21,'shelter']],
    home:'shelter',
    lines:{
     hello:[
      'Don’t mind Gordon’s grin. Tuesday a sturgeon big as a canoe dragged me halfway to Goose Island, câlisse!',
      'Pointer-boat handles Nipissing chop better than any fancy skiff, long as you keep the bow into the swell.',
      'Need a crossing? Can’t leave the nets today, though I’ll show you where the hidden rock shoals lie.'
     ],
     again:[
      'Watch the shallow reef just north of this point. Took two planks off a timber scow last summer.',
      'Alder smoke gets in your wool shirt and stays till Easter, yet nobody complains when supper’s served.'
     ],
     evening:['Hear the loons starting up? Wind’s dropping off to nothing tonight.'],
     rain:['Rain flattens the whitecaps faster than oil, so I don’t mind pulling oars in a drizzle.'],
     winter:['When the ice locks the bay I hire on with the cordwood men up the coast.'],
     known:['Hey there! Next big sturgeon we haul, I’ll save you the sweetest cut near the collar.'],
     trouble:[
      'Easy, friend! No sense bleeding on clean cedar planks!',
      'Step off the rocks before Gordon loses his temper!'
     ],
     about:[
      'Sylvie knows more about lake weather from the colour of the clouds than any steamer captain.',
      'Julian the painter over on Durrell Point sketched my pointer-boat last week and made me look ten years handsomer.'
     ]
    }
   }
  ],
  finds:[
   {id:'smoked-pack',x:5,z:-2,label:'Take birchbark fish wrap',text:'Hanging on the lower smoke peg is a neat birchbark parcel of warm alder-smoked sturgeon strips and fresh lake fish.',give:{spitfish:2,fish:2}}
  ]
 },
 {
  id:'family-moving-west',size:'camp',kind:'Homesteaders’ roadside halt',on:'road',
  name:'The Broken Singletree',x:11845,z:5450,yaw:0.06,r:16,
  text:'A homesteading family bound west from Renfrew County with a snapped ash singletree, a tethered milk cow, and four blackened cooking pots clanking from the wagon bows.',
  buildings:[
   {id:'fly',type:'tent',x:-4,z:-4,a:.15,name:'Wagon Canvas Fly',seed:81,open:true}
  ],
  props:[
   {id:'wagon',type:'cart',x:4,z:2,a:-.1},
   {id:'fire',type:'fire',x:-1,z:3,a:0},
   {type:'crates',x:5,z:-3,a:.2},
   {type:'barrels',x:-6,z:1,a:0},
   {type:'kettle',x:0,z:4,a:0},
   {type:'washing',x:-5,z:6,a:.3},
   {type:'lantern',x:2,z:0,a:0}
  ],
  paths:[[0,-4,0,12,1.5]],
  beasts:[{kind:'cow',x:7,z:-1,n:1},{kind:'ox',x:6,z:6,n:1},{kind:'dog',x:-2,z:6,n:1}],
  people:[
   {
    id:'arthur',name:'Arthur Hilliard',sex:'m',age:39,trade:'homesteader',
    looks:'rolled shirt-sleeves, drawknife in hand, dust-streaked brow',temper:'determined',
    day:[[6,'wagon','shapes ash singletree'],[12,'fire','eats bannock'],[14,'wagon','tightens iron clevis'],[21,'fly']],
    home:'fly',
    lines:{
     hello:[
      'Hit a buried granite boulder right at the culvert and snapped our singletree clean in two.',
      'Straight white ash grows right in this ditch. Give me two hours with the drawknife and we’ll roll again.',
      'We’re claiming a hundred acres west past Sturgeon Falls, God willing and the wheels holding.'
     ],
     again:[
      'Clara wanted to trade the ox for a pair of mares in Callander, yet old Barnaby never bolts at a bear.',
      'Just need to bore the iron pin-holes true so the new bar doesn’t split on the next hill.'
     ],
     evening:['We’ll camp right here till morning. No sense breaking a second axle in the dark.'],
     rain:['Canvas over the seed sacks first! A wet shirt dries, sprouted seed wheat ruins a whole year.'],
     winter:['We mean to have four walls and a roof up before November snow flies. Every hour counts.'],
     known:['Good to see a friendly face on a long bush road. Mind the wood-shavings by the wheel.'],
     trouble:[
      'Stand clear of my family and my stock! I’ve got a loaded fowling piece under the wagon seat!',
      'Not one step closer to that cow, mister!'
     ],
     about:[
      'Clara hasn’t complained once since Pembroke, even when the axle-grease gave out.',
      'Toby’s worth two grown hands with the stock, though he’s forever chasing chipmunks.'
     ]
    }
   },
   {
    id:'clara',name:'Clara Hilliard',sex:'f',age:36,craft:'homesteader',
    looks:'calico apron, hair pinned neat under kerchief, flour on palms',temper:'steady',
    day:[[6,'fire','bakes griddle bannock'],[12,'fire','milks cow and pours'],[14,'fly','mends wagon canvas'],[21,'fly']],
    home:'fly',
    trade:{sells:{bannock:10,oatcakes:12},buys:{cloth:18,oil:30,tools:58}},
    lines:{
     hello:[
      'Sit a minute if you’re travelling light. There’s warm bannock off the iron pan and fresh milk from Bessie.',
      'A broken bar is only half a day lost. Better a snapped ash pole than a lame ox.',
      'Four weeks on the wagon road and my cast-iron kettle hasn’t cracked yet. That’s good luck in my book.'
     ],
     again:[
      'If you’ve got spare linen or lantern oil to trade, I’ve got hot oatcakes right off the coals.',
      'We passed Claybank yesterday morning. Lovely butter smell rolling down off the hill.'
     ],
     evening:['Children washed, cow tethered, coals banked. Home is wherever the fly is pegged tight.'],
     rain:['Rain washes the road dust off the quilts, though I’d rather it waited till we had a roof.'],
     winter:['By Christmas we’ll have our own chimney smoking on our own clearing, wait and see.'],
     known:['Welcome back, traveller! Take an extra oatcake for the mile ahead.'],
     trouble:[
      'Leave my children and my wagon alone, you scoundrel!',
      'Arthur! Fetch the iron bar, someone’s forgetting their manners!'
     ],
     about:[
      'Arthur can mend anything made of wood or iron as long as nobody tries to rush him.',
      'Hannah keeps a neat tally of every bird and bridge we’ve crossed since Callander.'
     ]
    }
   },
   {
    id:'toby',name:'Toby Hilliard',sex:'m',age:13,trade:'herd-boy',
    looks:'oversized cap, willow switch, grass-stained knees',temper:'eager',
    day:[[6,'wagon','waters ox and cow'],[12,'fire','eats warm bannock'],[14,'wagon','brushes deerflies off Bessie'],[21,'fly']],
    home:'fly',
    lines:{
     hello:[
      'Don’t spook Bessie! She kicks sideways if strangers walk up behind her tail.',
      'Pa says once we clear our land west of the lake, I get my own single-shot rifle for partridge!',
      'Are there really sturgeon in Nipissing longer than our wagon bed?'
     ],
     again:[
      'I found a porcupine quill stuck in the ditch fence ten minutes ago. Want to see?',
      'Old Barnaby the ox chewed half my hat brim while I wasn’t looking.'
     ],
     evening:['I’m keeping watch till moonrise in case a fox sneaks after our bacon sack.'],
     rain:['Bessie doesn’t mind rain at all, she just stands there chewing wet clover.'],
     winter:['Pa says snow gets deep as the wagon hood up here. Hope we build a sled!'],
     known:['Hey, you came back! Pa’s nearly done boring the new singletree!'],
     trouble:[
      'Pa! Someone’s bothering our camp!',
      'Stay back! Old Barnaby’s horns are sharper than they look!'
     ],
     about:[
      'Ma bakes better bannock over three sticks than most townsfolk bake in an iron range.',
      'Hannah thinks every red squirrel we pass is the same one following us west.'
     ]
    }
   },
   {
    id:'hannah',name:'Hannah Hilliard',sex:'f',age:9,trade:'young traveller',
    looks:'braided pigtails, tin cup on string, bright curious eyes',temper:'observant',
    day:[[6,'fly','folds patchwork quilt'],[12,'fire','drinks warm milk'],[14,'fly','counts roadside birds'],[21,'fly']],
    home:'fly',
    lines:{
     hello:[
      'I’ve counted forty-seven red-winged blackbirds and three wooden bridges since yesterday morning!',
      'Our dog Jasper barked at a turtle this big down by the culvert and then ran behind Ma’s skirts.',
      'Do you live in a real house with glass windows or under canvas like us?'
     ],
     again:[
      'Toby says the mill down the road is painted two colours because two brothers won’t share a paintbrush.',
      'Bessie gives sweeter milk when she eats wild clover off the ditch.'
     ],
     evening:['Look how many fireflies come out of the cedar swamp when the kettle stops hissing!'],
     rain:['Rain sounds like drumsticks on the wagon cover!'],
     winter:['When we build our cabin I get the loft bed right over the chimney.'],
     known:['Hello again! I’m up to fifty-three blackbirds now!'],
     trouble:[
      'Ma! Tell this person to go away!',
      'Jasper, bark at them!'
     ],
     about:[
      'Pa carved me a little cedar cow from a scrap off the broken pole.',
      'The lady at Kestrel Mill gave me a ribbon when we stopped for water.'
     ]
    }
   }
  ],
  finds:[
   {id:'milk-tin',x:3,z:4,label:'Check beside the wagon wheel',text:'Sitting in the clover by the rear spoke is a spare bundle of oatcakes and a cup of fresh road-edge berries.',give:{oatcakes:2,berries:1}}
  ]
 },
 {
  id:'hiding-deserter',household:{size:'post',why:'he is hiding and keeps nobody by him'},size:'camp',kind:'Runaway’s island hideout',on:'island',
  name:'The Velvet Coat',x:8490,z:3450,yaw:3.67,r:15,
  text:'A rocky cedar islet off Frank’s Bay where a runaway lake-steamer purser hides under a spruce-bough lean-to, brushing pine needles off his burgundy velvet waistcoat after a crooked cribbage night.',
  buildings:[
   {id:'hideout',type:'leanto',x:-3,z:-4,a:.25,name:'Spruce-Bough Hideout',seed:82,open:true}
  ],
  props:[
   {id:'skiff',type:'canoe',x:4,z:5,a:-.5},
   {id:'fire',type:'fire',x:0,z:1,a:0},
   {type:'crates',x:-5,z:1,a:.2},
   {type:'woodpile',x:4,z:-3,a:-.2},
   {type:'lantern',x:-2,z:-2,a:0}
  ],
  paths:[[-2,-3,3,6,1.1]],
  people:[
   {
    id:'monty',name:'Montague Pritchard',sex:'m',age:35,craft:'runaway purser',
    looks:'burgundy velvet waistcoat, ivory cufflinks, quick charming smirk',temper:'slick',
    day:[[6,'skiff','scans mainland shore'],[12,'fire','brushes waistcoat'],[14,'hideout','shuffles marked deck'],[21,'hideout']],
    home:'hideout',
    trade:{sells:{spirit:36,nightdrops:30,cloth:20},buys:{bannock:12,spitfish:24,meat:18}},
    lines:{
     hello:[
      'Ah! Please tell me you are neither a timber scaler from Cedar Slip nor the captain of the Nipissing Belle.',
      'A gentleman takes a quiet island retreat to let a small cribbage misunderstanding cool down.',
      'I may be sleeping on cedar boughs, friend, yet I refuse to let pine sap ruin honest burgundy velvet.'
     ],
     again:[
      'Willy Pegg swore I slipped a second jack of spades out of my cuff. Pure slander! It was the jack of clubs.',
      'Should you happen to have fresh bannock or smoked fish, I pay handsomely in fine spirits and sleep draughts.'
     ],
     evening:['Small fire only after dusk. No sense lighting a beacon for four furious lumbermen in a rowboat.'],
     rain:['Damp granite does dreadful things to polished calfskin boots. Give me a warm steamer saloon any day.'],
     winter:['Wait till the first steamboat leaves port in November, and Monty Pritchard will be dining in Toronto.'],
     known:['A discreet soul! Discretion is the highest virtue on Lake Nipissing, take my word for it.'],
     trouble:[
      'Steady now! You wouldn’t strike an unarmed purser in his finest waistcoat!',
      'Easy! Take my silver if you must, just don’t tear the silk lining!'
     ],
     about:[
      'Willy Pegg at Cedar Slip is a wonderful boiler-man and a terrible card-player. He’ll forgive me by spring.',
      'The fishermen over on Shoal Point paddle past every morning without ever spotting my canoe in the reeds.'
     ]
    }
   }
  ],
  finds:[
   {id:'marked-box',x:-5,z:2,label:'Pry up the mossy tin box',text:'Wedged under a flat granite slab beside the crates sits a japanned tin containing two shaved playing cards, six silver coins, and a half-flask of good rye.',give:{gold:6,spirit:1}}
  ]
 },
 {
  id:'sugar-camp-ridge',size:'camp',kind:'Off-season sugarbush camp',on:'bush',
  name:'Hardwood Sugar Camp',x:14200,z:8590,yaw:1.24,r:16,
  text:'A maple ridge sugarshack pressed into autumn duty by two enterprising cousins boiling iron cauldrons of black-spruce beer and wild berry cordial for the winter timber camps.',
  buildings:[
   {id:'shack',type:'sugarshack',x:0,z:-4,a:0,name:'Savard Sugarshack',seed:83,open:true}
  ],
  props:[
   {id:'kettle',type:'kettle',x:-4,z:3,a:0},
   {id:'fire',type:'fire',x:-4,z:4,a:0},
   {type:'woodpile',x:6,z:-2,a:.2},
   {type:'barrels',x:5,z:4,a:-.3},
   {type:'crates',x:-6,z:-2,a:.1},
   {type:'lantern',x:2,z:0,a:0}
  ],
  paths:[[0,-3,0,10,1.2]],
  people:[
   {
    id:'odette',name:'Odette Savard',sex:'f',age:41,craft:'spruce-beer brewer',
    looks:'hemp apron, wooden skimming ladle, bright laugh',temper:'lively',
    day:[[6,'kettle','boils spruce boughs'],[12,'shack','racks amber kegs'],[14,'kettle','stirs maple molasses'],[21,'shack']],
    home:'shack',
    trade:{sells:{sprucebeer:18,cordial:24,sugar:22},buys:{berries:14,wood:18,grain:16}},
    lines:{
     hello:[
      'Smell that steam? Fresh black-spruce tips, last April’s dark maple sugar, and zero headache come morning!',
      'Why let a perfectly good sugarshack sit idle till March when forty bush camps are thirsty right now?',
      'Try a dipper before you buy. One sip cures trail dust and bad humour together.'
     ],
     again:[
      'Keep horses off the cooling troughs. A grey mare drank half a gallon and trotted sideways to Callander.',
      'Bring me wild berries if you pass a burn-patch. Celeste turns them into cordial worth its weight in brass.'
     ],
     evening:['Nothing smells sweeter at dusk than maple smoke drifting under hard-maple boughs.'],
     rain:['Steam rises thicker in rain, makes the whole ridge look like a witch’s laundry.'],
     winter:['Come March we scrub the cauldrons clean and go straight back to sap-running.'],
     known:['Back for another jug? I saved a cool bottle from the back of the spring trough for you!'],
     trouble:[
      'Step off my sugar-yard or I’ll ladle boiling spruce mash over your boots!',
      'Hands off those kegs! We’ve got splitting mauls right by the doorway!'
     ],
     about:[
      'Celeste knows every root and berry on this ridge by taste alone.',
      'The brothers at Kestrel Mill send Nora up twice a month for four stone jugs.'
     ]
    }
   },
   {
    id:'celeste',name:'Celeste Landry',sex:'f',age:34,trade:'herb-gatherer',
    looks:'woven basket on hip, green wool scarf, berry-stained fingertips',temper:'calm',
    day:[[6,'shack','sorts spruce tips'],[12,'kettle','measures wild berries'],[14,'shack','corks stone jugs'],[21,'shack']],
    home:'shack',
    lines:{
     hello:[
      'Pick only the tender pale-green spruce tips, never the old woody needles, or the beer turns bitter as pitch.',
      'Folks walk straight past wintergreen and chokecherry without knowing good medicine grows at their boots.',
      'Take a breath of this maple air. Clears the lungs faster than any bottle from a city chemist.'
     ],
     again:[
      'Odette laughs at my baskets till the loggers pay double for berry cordial.',
      'Watch the hollow log north of here; a mother fox raised four kits under it this summer.'
     ],
     evening:['Evening dew brings out the scent of crushed cedar and pine resin all along the ridge.'],
     rain:['Best time to dig sweet-flag root is right after a soft rain loosens the loam.'],
     winter:['Winter means dried yarrow, spruce tea, and waiting for the first warm drip on the south maples.'],
     known:['Walk easy, friend. May your pack stay light and your spring water cold.'],
     trouble:[
      'Leave this camp in peace, stranger. There is nothing here worth your blood.',
      'Put your steel away before Odette loses her famous temper!'
     ],
     about:[
      'Odette inherited this sugarbush from our grandfather and keeps it cleaner than a parlour.',
      'Mica Ridge prospectors stop by every fortnight swearing spruce beer keeps the granite dust off their chests.'
     ]
    }
   }
  ],
  finds:[
   {id:'cooled-jug',x:5,z:5,label:'Lift stone jugs from damp moss',text:'Nestled in cool wet moss behind the oak barrels sit two corked jugs of sparkling spruce beer and a phial of berry cordial.',give:{sprucebeer:2,cordial:1}}
  ]
 },
 {
  id:'tug-wooders-cove',size:'camp',kind:'Steamer cordwood camp',on:'shore',
  name:'Cordwood Cove',x:17650,z:4750,yaw:3.14,r:16,
  text:'Three shore cordwood cutters stacking four-foot split birch and tamarack ricks along the shore, keeping a white signal flag ready to wave down passing lake tugs needing boiler fuel.',
  buildings:[
   {id:'tent',type:'tent',x:-5,z:-4,a:.2,name:'Wooders’ Tent',seed:84,open:true},
   {id:'cook',type:'leanto',x:5,z:-4,a:-.25,name:'Cook Lean-to',seed:85,open:true}
  ],
  props:[
   {id:'rick1',type:'woodpile',x:-6,z:3,a:.1},
   {id:'rick2',type:'woodpile',x:6,z:3,a:-.1},
   {type:'sawhorse',x:0,z:-2,a:0},
   {id:'fire',type:'fire',x:0,z:3,a:0},
   {type:'rowboat',x:4,z:8,a:-.3},
   {type:'flag',x:-5,z:8,a:0},
   {type:'lantern',x:2,z:0,a:0}
  ],
  paths:[[0,-4,0,10,1.4]],
  people:[
   {
    id:'duncan',name:'Duncan McCrae',sex:'m',age:47,craft:'cordwood contractor',
    looks:'stout flannel braces, splitting maul over shoulder, booming voice',temper:'booming',
    day:[[6,'rick1','measures cord height'],[12,'fire','boils tea bucket'],[14,'rick2','chalks steamer tally'],[21,'tent']],
    home:'tent',
    trade:{sells:{wood:16,charcoal:18,oil:30},buys:{tools:60,meat:16,bannock:10}},
    lines:{
     hello:[
      'Four feet high, eight feet long, split clean so a fireman can heave it straight through the furnace door!',
      'A tug burns six cords to French River. Without beach wooders, every paddlewheel on Nipissing stops dead!',
      'Keep your shoulder clear of the birch rick unless you mean to help stack!'
     ],
     again:[
      'Captains offer two dollars a cord with half bunkers, and four dollars once they’re burning deck-planks!',
      'Dry white birch throws a bright quick flame; tamarack holds the coals through a headwind.'
     ],
     evening:['Flag comes down when the last tug whistle fades past Manitou Islands.'],
     rain:['Wet wood hisses in a boiler and makes engineers swear in three languages. Cover the top tier!'],
     winter:['When the boats haul out for winter we sled our remaining cords up to Callander West Wharf.'],
     known:['Good strong back on you! Step by the fire and share a mug of boiled tea.'],
     trouble:[
      'Try starting trouble on my landing and I’ll split your hat with an eight-pound maul!',
      'Off my cove, right now!'
     ],
     about:[
      'Henri swings an axe faster than any man his weight on the lake.',
      'Owen keeps one eye on the splitting block and both ears cocked for the Nipissing Belle’s whistle.'
     ]
    }
   },
   {
    id:'henri',name:'Henri Beaulieu',sex:'m',age:31,trade:'cordwood splitter',
    looks:'sinewy forearms, sweat-dark cap, brass whistle on string',temper:'wiry',
    day:[[6,'rick1','splits birch billets'],[12,'cook','eats salt pork'],[14,'rick1','stacks dry ricks'],[21,'tent']],
    home:'tent',
    lines:{
     hello:[
      'Two cords before noon, one more before supper, and never a blister left on my palms!',
      'Hear a tug blow two long and one short? Means she’s hungry for fuel and steering straight into our cove.',
      'Birch splits clean as butter if you hit the frost-crack right down the heart.'
     ],
     again:[
      'Duncan insists every rick be squared flush as a stone wall so the mate can’t short-count us.',
      'Sometimes the deckhands toss us fresh town newspapers in exchange for a dry billet.'
     ],
     evening:['Arms feel like two oak beams at sundown, which guarantees ten hours of solid sleep.'],
     rain:['Rain makes the bark slick, so mind your shins when the wedge pops free.'],
     winter:['Frozen birch pops open with a single tap! Best splitting weather of the whole year.'],
     known:['Salut, friend! Still dodging steamboat whistles along the shore?'],
     trouble:[
      'Hey! Keep clear of our stacks before three axes answer you!',
      'Walk back up the bank while you’ve still got clean boots!'
     ],
     about:[
      'Duncan drove timber booms on the Mattawa before he bought this cove lease.',
      'All Saints chapel lies just east down the shore. You can hear their bell clear across the water.'
     ]
    }
   },
   {
    id:'owen',name:'Owen Davies',sex:'m',age:25,trade:'shore loader',
    looks:'faded navy jersey, rope belt, squinting out over the bay',temper:'restless',
    day:[[6,'rick2','watches horizon'],[12,'fire','toasts bread'],[14,'rick2','rolls billets to shore'],[21,'tent']],
    home:'tent',
    lines:{
     hello:[
      'Thought I saw funnel smoke behind the Manitous ten minutes ago, turned out to be lime-kiln haze.',
      'Soon as a tug bumps the gravel, we run two planks out and heave cordwood till our shirts steam.',
      'Come autumn I’m trading this birch hook for a fireman’s shovel aboard the big paddle-wheeler.'
     ],
     again:[
      'Flag’s hanging limp today. Means flat water and easy rowing if you’re crossing to Manitou Lime.',
      'Henri can mimic a steamer whistle so well he fooled a whole logging crew last Tuesday.'
     ],
     evening:['Watch the navigation lanterns slide across the dark bay. Best sight on Nipissing.'],
     rain:['Mist hides the islands completely. You hear the paddlewheel thumping ten minutes before you see the bow.'],
     winter:['Winter on bare granite is cold business. I’m heading to Cedar Slip to help mend hulls.'],
     known:['Seen any smoke trails out west? We’ve got twelve dry cords itching for a furnace!'],
     trouble:[
      'Don’t push me! Duncan’s got a maul twice the size of your head!',
      'Keep your hands off our boat!'
     ],
     about:[
      'Duncan pays fair on the first of the month, never a penny short.',
      'Cedar Slip’s steamer yard buys half our best tamarack knees.'
     ]
    }
   }
  ],
  finds:[
   {id:'fuel-tally',x:-5,z:4,label:'Gather loose birch billets',text:'Stacked beside a stamped brass steamer fuel-tally token sit four dry split birch billets and a pouch of charcoal.',give:{wood:4,charcoal:1}}
  ]
 },
 {
  id:'moonshine-hollow',size:'camp',kind:'Backcountry distillers’ hollow',on:'bush',
  name:'Cedar-Oil Hollow',x:10500,z:-16390,yaw:1.04,r:16,
  text:'A tucked-away cedar hollow humming with a gleaming copper worm-still, tended by two razor-tongued kinfolk who swear straight-faced to every stranger that they boil only horse hoof liniment.',
  buildings:[
   {id:'shed',type:'hut',x:-4,z:-4,a:.2,name:'Distilling Shed',seed:86,open:true},
   {id:'mash',type:'leanto',x:5,z:-4,a:-.25,name:'Mash Lean-to',seed:87,open:true}
  ],
  props:[
   {id:'still',type:'still',x:1,z:1,a:0},
   {id:'fire',type:'fire',x:1,z:3,a:0},
   {type:'barrels',x:-5,z:3,a:.3},
   {type:'woodpile',x:6,z:2,a:-.2},
   {type:'crates',x:-2,z:-6,a:0},
   {type:'lantern',x:-1,z:0,a:0}
  ],
  paths:[[0,-4,0,10,1.2]],
  people:[
   {
    id:'barnabas',name:'Barnabas Quinn',sex:'m',age:58,craft:'hoof-liniment distiller',
    looks:'soot-streaked waistcoat, silver beard, wicked wink',temper:'sly',
    day:[[6,'still','checks copper worm'],[12,'fire','tastes mash drip'],[14,'still','fills stone jugs'],[21,'shed']],
    home:'shed',
    trade:{sells:{spirit:32,tonic:28,grease:20},buys:{grain:18,sugar:24,wood:16}},
    lines:{
     hello:[
      'Morning, officer! Or traveller, whichever you be. Nothing brewing here save pure cedar-oil hoof liniment.',
      'Why does horse liniment smell like sweet corn and rye? Why, a proud draught horse appreciates bouquet, friend!',
      'Keep your embers three paces back from the copper worm unless you want your eyebrows trimmed for free.'
     ],
     again:[
      'Excise man came snooping last April. We rubbed a drop on his mare’s hoof and sent him home singing praises.',
      'Bring me clean dry grain or dark sugar and I’ll trade you the finest tonic on the north shore.'
     ],
     evening:['We burn only dry dead cedar under the kettle. Makes no black smoke for busybodies on the road to spy.'],
     rain:['Rain cools the condenser coil twice as quick! Nature’s own partner in honest veterinary medicine.'],
     winter:['Snow bank packed round the copper worm gives you a clear, smooth run that would melt a deacon’s frost.'],
     known:['A friend who keeps a zipped coat and a quiet mouth! Step inside the shed for the top-shelf batch.'],
     trouble:[
      'Careful waving iron near high-proof cedar oil, fool! We’ll all go sky-high together!',
      'Step off Quinn Hollow before Maggie fetches the salt-loaded scattergun!'
     ],
     about:[
      'Maggie keeps the barrels tighter than any town cooper and shoots tighter still.',
      'McIvor Homestead south of here swears our liniment saved their old bay mare’s fetlock.'
     ]
    }
   },
   {
    id:'maggie',name:'Maggie Quinn',sex:'f',age:54,trade:'cooper’s daughter',
    looks:'rolled sleeves, brass hoop-driver in apron, fierce narrowed eyes',temper:'razor-tongued',
    day:[[6,'mash','stirs sour mash'],[12,'fire','boils turnip soup'],[14,'shed','bungs oak kegs'],[21,'shed']],
    home:'shed',
    lines:{
     hello:[
      'If you’re from the revenue office, show your warrant. If you’re buying liniment, show your silver.',
      'I dare any Ontario magistrate to drink two fingers of this batch and say his horse won’t trot straighter.',
      'Clean oak staves and cold spring water, that’s the whole secret. No swamp-water rotgut leaves my shed.'
     ],
     again:[
      'Barnabas winks too much when he lies. That’s why I handle the talking whenever strangers ride in.',
      'Every timber boss from Birch Hollow to Rookhaven knows whose kegs don’t leak on a rough tote road.'
     ],
     evening:['Fire down, bung hammered tight, and the copper wiped gleaming before dark.'],
     rain:['Wet weather keeps nosey road-wardens indoors where they belong.'],
     winter:['Nothing warms a frozen teamster’s knuckles like a drop of Quinn’s winter tonic.'],
     known:['Back so soon? Must be a lot of sore horses down your way.'],
     trouble:[
      'One more crooked look and I’ll crack this iron hoop-driver straight across your nose!',
      'Get out of my hollow right now!'
     ],
     about:[
      'Barnabas built that copper still with his own hammer twenty years ago and loves it better than his boots.',
      'The drovers down on Salt-Rook Road trade us good salted beef for two flasks of hoof-balm every trip.'
     ]
    }
   }
  ],
  finds:[
   {id:'hoof-balm',x:-5,z:4,label:'Take the labelled stone jar',text:'A corked jar marked "HOOF BALM - KEEP AWAY FROM LAMP" smells unmistakably of smooth clear rye spirit alongside a bottle of herbal tonic.',give:{spirit:1,tonic:1}}
  ]
 },
 {
  id:'ice-fishers-island',size:'camp',kind:'Island fishermen’s camp',on:'island',
  name:'West Goose Skiff',x:14660,z:-1060,yaw:2.36,r:15,
  text:'Two weathered twin brothers camped on the western Goose islet beneath a canvas windbreak and flipped cedar skiff, waiting out a chop while arguing politely over the wind.',
  buildings:[
   {id:'shelter',type:'leanto',x:-4,z:-4,a:.2,name:'Windbreak Shelter',seed:88,open:true}
  ],
  props:[
   {id:'skiff',type:'rowboat',x:4,z:4,a:-.35},
   {id:'nets',type:'nets',x:-5,z:3,a:.25},
   {id:'fire',type:'fire',x:0,z:1,a:0},
   {type:'fishrack',x:5,z:-3,a:-.2},
   {type:'barrels',x:-1,z:-5,a:0},
   {type:'woodpile',x:3,z:-5,a:.1},
   {type:'lantern',x:-2,z:-1,a:0}
  ],
  paths:[[-2,-3,3,6,1.1]],
  people:[
   {
    id:'tobias',name:'Tobias Lindholm',sex:'m',age:61,craft:'lake whitefish netter',days:[120,111],
    looks:'white wool sweater, pipe clenched in teeth, crinkled sea-eyes',temper:'philosophical',
    day:[[6,'nets','clears whitefish mesh'],[12,'fire','simmers fish chowder'],[14,'skiff','caulks cedar seams'],[21,'shelter']],
    home:'shelter',
    trade:{sells:{whitefish:22,fish:16,chowder:24},buys:{wood:18,bannock:10,spirit:34}},
    lines:{
     hello:[
      'Sit out the chop with us, traveller. A wise boatman never argues with Nipissing whitecaps.',
      'Wind hauled round to north-northwest right at two o’clock, no matter what my stubborn brother says.',
      'Good whitefish run deep off this shelf when the water cools.'
     ],
     again:[
      'We’ve shared one skiff for forty years and still haven’t agreed on the exact hour a squall turns.',
      'Ladle yourself some hot chowder if the spray chilled your ribs.'
     ],
     evening:['When the red sun touches the water west of Goose Island, tomorrow’s lake lies like glass.'],
     rain:['Rain beats the chop down flat, though it’s cold comfort when you’re bailing with a tin can.'],
     winter:['Wait till February ice hits two feet thick. We haul forty-pound boxes right over the frozen bay.'],
     known:['Good wind to your back! Always room by our driftwood fire for a calm hand.'],
     trouble:[
      'Easy now! Two old brothers on a bare rock aren’t worth staining your name over!',
      'Put your steel away and let the lake stay peaceful!'
     ],
     about:[
      'Petrus was born twelve minutes after me and has spent sixty-one years contradicting my clock.',
      'Goose Ferry south of us keeps an eye out for our lantern whenever a gale blows up.'
     ]
    }
   },
   {
    id:'petrus',name:'Petrus Lindholm',sex:'m',age:57,trade:'lake fisherman',days:[120,111],
    looks:'patched pea-coat, heavy oarsman’s wrists, blunt scowl',temper:'blunt',
    day:[[6,'skiff','scrapes dried weeds'],[12,'fire','eats fish chowder'],[14,'nets','weights lead-line'],[21,'shelter']],
    home:'shelter',
    lines:{
     hello:[
      'Quarter past two! The wind shifted at quarter past two, not two flat! Tell Tobias I’m right.',
      'Flared cedar skiff like ours rides three-foot chop dry, provided nobody rushes the launch.',
      'Whitefish are sweet and firm this week. Buy a string before the gulls steal half.'
     ],
     again:[
      'Tobias thinks being born first makes him an admiral. I’m the one who keeps the lead-line untangled.',
      'You see the big steamer race skiffs tearing past Goose Island? Bunch of young fools soaking their shirts.'
     ],
     evening:['Pull the skiff two yards higher before dark. Night swells sneak up on lazy men.'],
     rain:['Pull your hood down and boil more chowder. Rain never sank a boat on dry gravel.'],
     winter:['Ice fishing beats autumn chop any day, long as your wool socks stay dry.'],
     known:['Back on West Goose? Wind’s steady now if you’re heading for the north shore.'],
     trouble:[
      'Step off our shingle before I swing a twelve-foot ash oar!',
      'We’re too old to run and too stubborn to rob!'
     ],
     about:[
      'Tobias makes the best whitefish chowder on Lake Nipissing, though don’t tell him I said so.',
      'Manitou Lime Island lies east of us; you can smell their kilns whenever the breeze blows west.'
     ]
    }
   }
  ],
  finds:[
   {id:'oilcloth-fish',x:4,z:-2,label:'Open the oilcloth pouch',text:'Tucked beneath the rack tarp is an oilcloth pouch holding two salted whitefish fillets and a sealed jar of thick chowder.',give:{whitefish:2,chowder:1}}
  ]
 },
 {
  id:'drovers-rest-camp',size:'camp',kind:'Cattle drovers’ road camp',on:'road',
  name:'Salt-Rook Drovers',x:10775,z:-14120,yaw:2.82,r:18,
  text:'Three cattle drovers resting four head of red cattle on the Salt-Rook bush road west toward Rookhaven, while nursing a runaway homestead boy who twisted his ankle jumping a rail fence.',
  buildings:[
   {id:'tent',type:'tent',x:-5,z:-4,a:.15,name:'Drovers’ Tent',seed:89,open:true},
   {id:'tack',type:'leanto',x:5,z:-4,a:-.2,name:'Tack Shelter',seed:90,open:true}
  ],
  props:[
   {id:'campfire',type:'fire',x:0,z:2,a:0},
   {type:'fence',x:-6,z:4,a:.2},
   {type:'trough',x:5,z:4,a:-.1},
   {type:'hitch',x:6,z:0,a:0},
   {type:'cart',x:-1,z:-6,a:.3},
   {type:'barrels',x:4,z:-1,a:0},
   {type:'woodpile',x:-5,z:0,a:.1},
   {type:'lantern',x:2,z:1,a:0}
  ],
  paths:[[0,-4,0,14,1.6]],
  beasts:[{kind:'cow',x:-4,z:7,n:3},{kind:'horse',x:7,z:1,n:1},{kind:'dog',x:-1,z:5,n:1}],
  people:[
   {
    id:'roderick',name:'Roderick MacLean',sex:'m',age:48,craft:'head cattle drover',
    looks:'drover’s ash stick, oilskin duster, weather-lined face',temper:'steady',
    day:[[6,'campfire','checks herd tallies'],[12,'campfire','drinks black coffee'],[14,'tack','mends halter ropes'],[21,'tent']],
    home:'tent',
    trade:{sells:{meat:16,hide:24,pemmican:22},buys:{grain:16,bannock:10,spirit:34}},
    lines:{
     hello:[
      'Easy past the rail pen, friend. Two of these red heifers spook at a flapping coat.',
      'We’re driving four head along Salt-Rook Road to Rookhaven butcher-market before the autumn prices drop.',
      'Picked up a limping young runaway from McIvor Homestead this morning. Boy’s ankle looks like a boiled turnip.'
     ],
     again:[
      'Good grass by this bend and clean ditch water. The cattle put on half a stone just resting.',
      'Passing Morag McIvor’s yard west of here? Tell her we’re keeping her grandson fed till she sends for him.'
     ],
     evening:['Cattle settle down once the crows roost. Dog keeps watch better than two hired men.'],
     rain:['Droving in mud is slow misery. Better to wait an hour under canvas than lame a good steer.'],
     winter:['Last autumn drive of the year. Once frost bites hard, stock stays in the barn till May.'],
     known:['Good travelling, friend. Need trail pemmican or salted beef, I’ve got plenty in the pack-box.'],
     trouble:[
      'Step away from my stock! Drovers carry heavy ash sticks for wolves and cattle thieves both!',
      'Don’t spook my herd or you’ll regret it!'
     ],
     about:[
      'Martha keeps our camp running like clockwork and makes coffee strong enough to float a horseshoe.',
      'Young Callum tried acting tough about joining the railway navvies till he hopped over our fence and landed wrong.'
     ]
    }
   },
   {
    id:'gideon',name:'Gideon Frost',sex:'m',age:32,trade:'drover outrider',
    looks:'wide felt hat, coiled hemp lariat, wry half-smile',temper:'wry',
    day:[[6,'tack','curries packhorse'],[12,'campfire','chews dried beef'],[14,'tack','checks saddle cinch'],[21,'tent']],
    home:'tent',
    lines:{
     hello:[
      'Never seen a lad clear four rails so gracefully and land so badly as young Callum over there.',
      'Salt-Rook Road looks quiet till a black bear steps from the alders and scatters your steers three ways.',
      'My mare’s got more sense than half the town folk in North Bay, and twice the manners.'
     ],
     again:[
      'Callum begged to ride my packhorse to the rail grade. Told him she carries salt pork, not runaways.',
      'Moonshine Hollow lies just north in the cedars if your horse ever needs, ah, hoof liniment.'
     ],
     evening:['Tighten the hobbles, throw birch on the coals, and listen to the wolves complain two ridges away.'],
     rain:['Broad hat brim keeps rain off my collar, though my saddle creaks like an old barn door.'],
     winter:['Come November I trade cattle driving for hauling hay sleds into the lumber camps.'],
     known:['Still riding the north bush road? Keep an eye out for wolves near the McIvor clearing.'],
     trouble:[
      'Hold on, hothead! You’re outnumbered three drovers and one angry sheepdog!',
      'Take your quarrel down the trail!'
     ],
     about:[
      'Roderick has driven cattle over every mud track between Ottawa and Nipissing without losing a single beast.',
      'Callum’s a decent enough boy, just got too much railway fever and not enough sense.'
     ]
    }
   },
   {
    id:'martha',name:'Martha MacLean',sex:'f',age:43,trade:'drover’s cook and tally-keeper',
    looks:'checked wool shawl, tin coffee boiler, brisk capable hands',temper:'crisp',
    day:[[6,'campfire','boils strong coffee'],[12,'campfire','bandages Callum’s ankle'],[14,'tent','writes road ledger'],[21,'tent']],
    home:'tent',
    lines:{
     hello:[
      'Pour yourself a tin of coffee if you’ve got a clean cup, and mind you don’t wake the lame boy.',
      'Wrapped Callum’s swollen ankle in cold cloth twice already. Stubborn lad still swears he can walk ten miles.',
      'Three men and four head of cattle to keep in order, and somehow the cattle give me less lip.'
     ],
     again:[
      'Morag McIvor is going to tan that boy’s ears when he gets home, right after she feeds him two plates of pie.',
      'Salt-Rook Road needs half a dozen new culvert planks before the autumn rains wash it out.'
     ],
     evening:['Soup kettle’s scraped clean and the bread tin’s buckled shut. Night shift belongs to the dog.'],
     rain:['Put your wet coat under the tack lean-to, not dripping beside my flour sack.'],
     winter:['I’ll be mighty glad to trade this canvas tent for a tight kitchen stove come November.'],
     known:['Good day again! You look steadier than most folks wandering these woods.'],
     trouble:[
      'Get your boots out of my cook-fire before I brain you with this iron kettle!',
      'Roderick! Gideon! Run this pest off the camp!'
     ],
     about:[
      'Roderick’s my elder brother. Calmest man alive until somebody mistreats a calf.',
      'Birch Hollow loggers east of us always buy two sides of fresh beef when we pass.'
     ]
    }
   },
   {
    id:'callum',name:'Callum McIvor',sex:'m',age:19,trade:'runaway farmhand',
    looks:'one boot unlaced, bruised swollen ankle, flushed sheepish grin',temper:'sheepish',
    day:[[6,'campfire','nurses swollen ankle'],[12,'campfire','eats drovers’ stew'],[14,'tack','whittles willow stick'],[21,'tent']],
    home:'tent',
    lines:{
     hello:[
      'Don’t laugh! That fence rail was slick with morning dew, or I’d be halfway to the railway grade by now!',
      'My ankle’s puffed up big as a turnip, and Martha won’t even let me stand on it to prove I’m fine.',
      'Please tell me Gran didn’t send the whole township looking for me.'
     ],
     again:[
      'I just wanted to earn real cash wages on the east rail spur instead of pulling turnips till I’m forty!',
      'Drovers have been decent to me, though Gideon won’t stop joking about my fence-jumping.'
     ],
     evening:['Ankle throbs twice as hard once the cold night air settles in. Gran’s willow-bark soak sounds pretty good right now.'],
     rain:['Sitting under a leaky tack tarp with a sprained foot wasn’t quite the grand adventure I pictured at dawn.'],
     winter:['Maybe I’ll wait till spring to try the railway again. After I learn how to open a gate instead of vaulting it.'],
     known:['Still checking on me? Tell Gran I’m sorry about leaving the barn door unlatched.'],
     trouble:[
      'Hey! I can’t even stand on two feet, pick on somebody who isn’t lame!',
      'Roderick! Help!'
     ],
     about:[
      'Gran Morag acts tough as hickory, yet she’s kept our whole homestead standing since Grandpa passed.',
      'Gideon’s a good rider, even if he wouldn’t lend me his packhorse.'
     ]
    }
   }
  ],
  finds:[
   {id:'drover-pack',x:4,z:-2,label:'Check the spare tack box',text:'Beside the coiled halter ropes sit two twists of trail pemmican and a folded square of harness leather.',give:{pemmican:2,leather:1}}
  ]
 }
]

const stops=[
 {
  id:'stop-baron-signpost',size:'stop',kind:'Paymaster’s milepost',on:'road',
  name:'The Baron’s Milepost',x:20775,z:8575,yaw:2.55,r:15,
  text:'A leaning cedar milepost left by Baron Bramwell’s fleeing paymaster in 1883, its hollow tin cap rattled loose by autumn wind.',
  props:[
   {type:'sign',x:0,z:0,a:.1},
   {type:'stones',x:-2,z:1,a:.4},
   {type:'stump',x:3,z:-1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'baron-clue-1',x:0,z:1,label:'Lift the hollow milepost cap',text:'Tucked inside the tin cap sits a waxed paymaster’s note: "Two and a half miles straight west from this post to the twin-blazed hemlock ridge past the mica prospectors’ camp; look for my red survey rag on a pole beside the mossy boulder." Beside it rattle three silver coins and an ink vial.',give:{gold:3,ink:1}}
  ]
 },
 {
  id:'stop-blazed-hemlock',size:'stop',kind:'Blazed bush clue',on:'bush',
  name:'Twin-Blazed Hemlock',x:16825,z:8685,yaw:-2.54,r:15,
  text:'Two deep axe-blazes shaped like ledger brackets scar a weathered hemlock stump beside a mossy granite boulder and a rusted tin box.',
  props:[
   {type:'stump',x:0,z:0,a:.2},
   {type:'stones',x:-3,z:2,a:.6},
   {type:'crates',x:2,z:1,a:-.3},
   {type:'flag',x:-2,z:-1,a:0}
  ],
  paths:[[0,0,0,6,1.3]],
  finds:[
   {id:'baron-clue-2',x:2,z:1,label:'Open the rusted ledger tin',text:'Inside lies a pencil scrap from the Baron’s clerk: "Too many timber cruisers on this ridge. Carried the heavy iron box two and three-quarter miles north-northwest down to the grey ballast cairn on the south shore, just east of the piled buoys, where I stuck a pole rag in the stones." An iron wedge and four coins lie beneath.',give:{gold:4,wedge:1}}
  ]
 },
 {
  id:'stop-ballast-cairn',size:'stop',kind:'Shoreline ballast cairn',on:'shore',
  name:'Paymaster’s Ballast Cairn',x:15940,z:4350,yaw:2.88,r:15,
  text:'A neat pyramid of lake-worn ballast stones piled beside two rotted cedar boat-rollers just above the lapping shingle.',
  props:[
   {type:'stones',x:0,z:0,a:0},
   {type:'woodpile',x:-3,z:2,a:.4},
   {type:'barrels',x:3,z:-1,a:.1},
   {type:'flag',x:0,z:-2,a:0}
  ],
  paths:[[0,-4,0,6,1.3]],
  finds:[
   {id:'baron-clue-3',x:0,z:1,label:'Shift the cairn capstone',text:'Under the flat capstone sits an oilcloth dispatch: "Steamer spotted my smoke! Rowed four miles north-northwest across the narrows to the low cedar shore on the west end of Goose Island, a mile west of Duncan’s wharf. Hid the payroll box under flat slabs beside a red cedar canoe." A flask of oil and rye remain.',give:{oil:1,spirit:1}}
  ]
 },
 {
  id:'stop-goose-strongbox',size:'stop',kind:'Hidden payroll cache',on:'island',
  name:'Goose Island Strongbox',x:13860,z:-1900,yaw:0,r:15,
  text:'Half-buried beneath low cedar roots between two flat granite slabs rests an iron-banded paymaster’s strongbox, its brass lock rusted clean off.',
  props:[
   {type:'crates',x:0,z:0,a:.2},
   {type:'stones',x:-2,z:-1,a:.5},
   {type:'canoe',x:3,z:3,a:-.4}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'baron-payroll',x:0,z:1,label:'Pry open the iron strongbox',text:'Inside the Baron’s lost strongbox gleam thirty-eight silver coins, two sealed bottles of cordial, an iron bar, and a crisp receipt proving Claybank’s hay debt was paid twice over!',give:{gold:38,cordial:2,bar:1}}
  ]
 },
 {
  id:'stop-north-benchmark',size:'stop',kind:'Crown survey benchmark',on:'bush',
  name:'Crown North Benchmark',x:23500,z:-16190,yaw:-3.12,r:15,
  text:'A copper Crown survey bolt hammered flush into a high granite whaleback, ringed by three witness cairns and a weathered signal flag.',
  props:[
   {type:'stones',x:0,z:0,a:0},
   {type:'flag',x:2,z:-2,a:0},
   {type:'crates',x:-2,z:2,a:.3}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'survey-clue-1',x:0,z:1,label:'Unscrew the copper message tube',text:'A damp parchment reads: "Meridian Station 14. Left the brass transit box four and a half miles west-southwest along the north road at the tall cedar witness post, just over a mile east of Claybank, during the September squall." Two brass tally-pins and charcoal sit inside.',give:{peg:2,charcoal:1}}
  ]
 },
 {
  id:'stop-clay-witness-post',size:'stop',kind:'Survey witness post',on:'road',
  name:'Clay Witness Post',x:25540,z:-15560,yaw:3.09,r:15,
  text:'A whitewashed cedar witness post deeply carved with Roman numeral XIV beside a sunken roadside boulder cairn.',
  props:[
   {type:'sign',x:0,z:0,a:-.1},
   {type:'stones',x:2,z:1,a:.3},
   {type:'stump',x:-3,z:1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'survey-clue-2',x:0,z:1,label:'Read the wired copper tag',text:'Scratched on a copper tag behind the post: "Creek washed over the road. Stashed the transit case two and a half miles west-northwest under a mossy boulder ledge overlooking the tamarack bog north of Claybank, marked by a red survey flag and a lantern post." Spare tools and ink lie tucked at the base.',give:{tools:1,ink:1}}
  ]
 },
 {
  id:'stop-bog-transit-case',size:'stop',kind:'Lost survey cache',on:'bush',
  name:'Lost Transit Case',x:13000,z:-16525,yaw:2.59,r:15,
  text:'A leather-strapped mahogany instrument crate wedged bone-dry beneath a mossy boulder ledge overlooking the tamarack bog.',
  props:[
   {type:'crates',x:0,z:2,a:.15},
   {type:'telescope',x:2,z:3,a:-.4},
   {type:'stones',x:-2,z:0,a:.2},
   {type:'flag',x:-2,z:3,a:0},
   {type:'lantern',x:1,z:4,a:0}
  ],
  paths:[[0,-3,0,8,1.6]],
  finds:[
   {id:'survey-cache',x:0,z:2,label:'Unbuckle the mahogany transit case',text:'Inside the velvet-lined case rest fine steel tools, a billet of nickel-steel, two brass survey pins, and a crisp Crown bounty voucher worth twenty-eight silver coins.',give:{gold:28,tools:1,nsteel:1,peg:2}}
  ]
 },
 {
  id:'stop-jam-pole-rack',size:'stop',kind:'River-drivers’ pole rack',on:'road',
  name:'Red-Notch Pole Rack',x:25400,z:12720,yaw:2.47,r:15,
  text:'A weathered cedar rack of snapped peavey handles and iron-shod jam-poles beside the river tote road, bearing a carved birch wager paddle.',
  props:[
   {type:'woodpile',x:0,z:0,a:.2},
   {type:'sawhorse',x:3,z:1,a:-.2},
   {type:'sign',x:-2,z:2,a:.1}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'wager-clue-1',x:-2,z:2,label:'Read the carved wager paddle',text:'Benoit’s 1884 spring drive challenge reads: "No man dares cache a keg where the chute boils. Follow the shore a mile northwest to Whirlpool Point, just over half a mile north of Boomhead, and haul the tarred keg chained below my red jam-flag." Good billets and a wedge sit below.',give:{wood:3,wedge:1}}
  ]
 },
 {
  id: "stop-whirlpool-keg",
  size: "stop",
  kind: "River-drivers’ marker keg",
  on: "shore",
  name: "Whirlpool Marker Keg",
  x: 24614,
  z: 11508,
  yaw: 2.36,
  r: 15,
  text: "A cedar log raft and a tarred oak keg chained to a bleached pine root sit right above the eddy where the South River meets the bay.",
  sight: [
   [
    0,
    22,
    14
   ],
   [
    0,
    -18,
    12
   ]
  ],
  props: [
   {
    id: "raft",
    type: "raft",
    x: 0.6,
    z: 2.2,
    a: 1.35
   },
   {
    id: "keg",
    type: "barrels",
    custom: "whirlpool-keg",
    x: 0,
    z: 0,
    a: 0
   },
   {
    id: "stump",
    type: "stump",
    x: -3.2,
    z: -1.4,
    a: 0
   }
  ],
  paths: [
   [
    0,
    -4,
    0,
    6,
    1.2
   ]
  ],
  doings: [
   {
    id: "pull-chain",
    do: "turn",
    x: 0,
    z: 1.9,
    y: 0.7,
    sound: "chain-fly",
    shared: true,
    label: "Haul the iron chain slack on the marker keg",
    flag: "hauled-keg",
    lines: [
     "The rusted links rattle tight over the root; {all} river hands have tested this anchor before you.",
     "The tarred barrel rocks once and settles heavy against the shore gravel."
    ]
   },
   {
    id: "toss-chip",
    do: "throw",
    x: 0.6,
    z: 3,
    label: "Toss a peeled cedar chip into the eddy",
    needs: "hauled-keg",
    shut: "Check the marker keg chain first before testing the current.",
    lines: [
     "The white chip wheels three full turns in the dark back-water before the river spits it out toward the lake.",
     "Small bubbles rise where the cold river water dives under the warmer bay."
    ]
   }
  ],
  finds: [
   {
    id: "wager-clue-2",
    x: -2.4,
    z: -0.6,
    label: "Pull the waxed bung from the keg",
    text: "Inside the dry float sits a note wrapped in oiled canvas: \"Too easy! Hauled the real pot two and three-quarter miles west-southwest inland from Whirlpool Point up the birch crest to the double-notched wager stump, flying my red driver’s sash on a pole. First man up takes the silver!\" Two jugs of spruce beer and tallow remain.",
    give: {
     sprucebeer: 2,
     cloth: 1,
     grease: 1
    }
   }
  ]
 },
 {
  id:'stop-wager-stump',size:'stop',kind:'River-drivers’ prize cache',on:'bush',
  name:'The Wager Stump',x:20235,z:12485,yaw:-2.88,r:15,
  text:'A colossal hollow white-pine stump cut with two deep vermilion axe-notches on a windy birch crest overlooking the river valley.',
  props:[
   {type:'stump',x:0,z:0,a:0},
   {type:'barrels',x:2,z:2,a:.3},
   {type:'crates',x:-2,z:1,a:-.2},
   {type:'flag',x:0,z:-2,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'wager-pot',x:0,z:1,label:'Reach inside the hollow stump',text:'Wrapped in a river-driver’s red sash lie thirty-two silver coins from the untouched 1884 bet, two flasks of aged rye spirit, and a balanced throwing knife.',give:{gold:32,spirit:2,throwknife:1}}
  ]
 },
 {
  id: "stop-easel-rocks",
  size: "stop",
  kind: "Painter’s shore rocks",
  on: "shore",
  name: "Vermilion Sketch Rocks",
  x: 18687,
  z: 5931,
  yaw: 2.62,
  r: 15,
  text: "A painter’s oak easel stands braced on flat shore granite looking straight across the bay, its canvas still wet with cobalt water.",
  sight: [
   [
    0,
    22,
    14
   ],
   [
    0,
    -18,
    12
   ]
  ],
  props: [
   {
    id: "easel",
    type: "easel",
    x: 0,
    z: 0.6,
    a: -0.45
   },
   {
    id: "stones",
    type: "stones",
    x: -2.6,
    z: -0.6,
    a: 0.4
   },
   {
    id: "bench",
    type: "bench",
    x: 2.6,
    z: -0.4,
    a: -0.3
   }
  ],
  paths: [
   [
    0,
    -4,
    0,
    6,
    1.1
   ]
  ],
  doings: [
   {
    id: "sit-sketch",
    do: "sit",
    x: 2.6,
    z: -0.4,
    a: 0.3,
    y: 0.48,
    label: "Sit on the sketch bench and watch the bay",
    flag: "sat-easel-rocks",
    lines: [
     "Red rock, bright water, and long spruce shadows line up cleanly across the eastern horizon.",
     "A faint smudge of cobalt blue still clings to the corner of the cedar plank."
    ]
   },
   {
    id: "wave-boats",
    do: "wave",
    x: 0,
    z: 1.2,
    label: "Wave to a skiff crossing the bay",
    needs: "sat-easel-rocks",
    shut: "Sit on the painter’s bench first so you see the exact line of the islands.",
    lines: [
     "Far out past the shoal, an oar lifts briefly in answer before dipping back into the glare.",
     "Percy holds up his thumb to measure the skiff against the horizon line."
    ]
   }
  ],
  finds: [
   {
    id: "painter-clue-1",
    x: 0,
    z: 1,
    label: "Lift the weighted sketchbook page",
    text: "A torn page reads: \"Curse that one-eyed crow! Watched him fly seven and a half miles northeast across the open water toward the driftwood stack and red canoe on the western shore of Great Manitou Island with my silver palette knife!\" Ink and linseed oil remain.",
    give: {
     ink: 1,
     oil: 1
    }
   }
  ],
  people: [
   {
    id: "blenkhorn",
    name: "Percy Blenkhorn",
    sex: "m",
    age: 52,
    craft: "landscape painter",
    looks: "smock spotted with ochre, charcoal tucked behind one ear, squinting at clouds",
    temper: "rambling",
    day: [
     [
      6,
      "stones",
      "mixes pigment"
     ],
     [
      11,
      "easel",
      "sketches bay"
     ],
     [
      16,
      "easel",
      "cleans brushes"
     ],
     [
      19,
      "bench",
      "watches sunset"
     ]
    ],
    lines: {
     hello: [
      "Hold still a second! That grey cloud above the far point has the exact violet edge I tried to mix in Kingston in eighty-six, except the druggist sold me Prussian blue instead of cobalt and the whole canal came out looking like boiled cabbage, which reminds me, have you seen a silver knife?",
      "Warm granite reflects right up under the spruce boughs after two o’clock."
     ],
     again: [
      "Oh, back on the ledges! I was just telling myself the water goes pewter right before a breeze, same as Lake Ontario when my aunt dropped her parasol off the pier at Cobourg, though hers had green fringe.",
      "Do sit on the bench if you like; you improve the foreground."
     ],
     evening: [
      "Ten minutes before dark the whole eastern shore turns copper, and my brushes are never clean in time."
     ],
     rain: [
      "Rain washes the dust off the granite and brings the pink veins straight up. Best weather for watercolours if your paper stays under your hat."
     ],
     winter: [
      "Winter shadows on snow are pure ultramarine, never grey. Took me three winters and frostbitten thumbs to learn that."
     ],
     known: [
      "Nice wave to that boatman. Gave the bay a bit of scale."
     ],
     trouble: [
      "Steady on! One jolt and my linseed bottle goes straight into the cracks."
     ],
     about: [
      "Everybody paints the big cliffs, and they miss how clean a single flat red rock looks when the lake lies still."
     ]
    }
   }
  ]
 },
 {
  id:'stop-driftwood-frame',size:'stop',kind:'Driftwood stretcher islet',on:'island',
  name:'Driftwood Stretcher Frame',x:25690,z:-4080,yaw:1.83,r:15,
  text:'A bleached cedar canvas-stretcher washed high on the outer Manitou shingle beside a neat circle of bright pebbles and a chewed vermilion paint cap.',
  props:[
   {type:'woodpile',x:0,z:0,a:.4},
   {type:'stones',x:2,z:2,a:0},
   {type:'canoe',x:-3,z:2,a:-.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'painter-clue-2',x:1,z:1,label:'Examine the chewed paint cap',text:'A bright trail of red vermilion smudges points off the driftwood nearly eight miles south-southwest across the water, straight back to the rocky cedar point half a mile east of Durrell Point Easel, where a lone lantern post marks a hollow stump! Clean primed canvas and a garnet pebble sit beside it.',give:{cloth:2,garnet:1}}
  ]
 },
 {
  id:'stop-crows-hoard',size:'stop',kind:'Crow’s shiny hoard',on:'shore',
  name:'The Crow’s Hoard',x:20020,z:7095,yaw:0.79,r:15,
  text:'A storm-split hollow cedar stub glittering with brass buttons, tin bottle caps, and every shiny trifle pilfered from the eastern shore camps.',
  props:[
   {type:'stump',x:0,z:0,a:.1},
   {type:'stones',x:-2,z:2,a:.3},
   {type:'lantern',x:2,z:1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'crows-stash',x:0,z:1,label:'Empty the crow’s glittering hollow',text:'Tangled in cedar bark and black feathers sit twenty-six pilfered coins, two stoppered vials of pigment ink, fresh linseed oil, and an unopened tonic bottle.',give:{gold:26,ink:2,oil:2,tonic:1}}
  ]
 },
 {
  id:'stop-steamer-boiler',size:'stop',kind:'Shoreline boiler hulk',on:'shore',
  name:'Beached Steamer Boiler',x:10595,z:5180,yaw:3.67,r:15,
  text:'The riveted iron drum of the old tug Nipissing Queen, dragged onto the granite shelf after blowing a flue in 1881 and now used by passing boatmen as a windproof fire-box.',
  props:[
   {type:'kettle',x:0,z:0,a:0},
   {type:'fire',x:1,z:2,a:0},
   {type:'woodpile',x:-3,z:1,a:.3}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'boiler-iron',x:0,z:1,label:'Salvage iron flue bars',text:'Stacked inside the dry ash-box sit two straight wrought-iron grate bars and two sacks of clean charcoal left by passing boatmen.',give:{bar:2,charcoal:2}}
  ]
 },
 {
  id:'stop-capstan-point',size:'stop',kind:'Timber warping capstan',on:'shore',
  name:'Warping Capstan Point',x:22620,z:9555,yaw:4.19,r:15,
  text:'A heavy oak capstan bolted straight into lakeshore granite where log-raft crews once walked horse teams in circles to haul stranded booms off the lee reef.',
  props:[
   {type:'stump',x:0,z:0,a:0},
   {type:'woodpile',x:-3,z:-1,a:.2},
   {type:'barrels',x:3,z:2,a:-.3}
  ],
  paths:[[0,0,0,6,1.1]],
  finds:[
   {id:'capstan-grease',x:2,z:2,label:'Check the capstan grease bucket',text:'Beside four dry seasoned oak capstan bars sits a lidded bucket of axle grease used on the iron spindle.',give:{wood:4,grease:1}}
  ]
 },
 {
  id: "stop-smoked-bell",
  size: "stop",
  kind: "Reef fog-bell post",
  on: "island",
  name: "The Fog-Bell Rock",
  x: 8240,
  z: 2602,
  yaw: 1.83,
  r: 15,
  text: "A soot-blackened fog-bell post and reef lantern stand bare on the granite point right above the chop off Frank’s Bay.",
  sight: [
   [
    0,
    20,
    8
   ],
   [
    0,
    -18,
    8
   ]
  ],
  props: [
   {
    id: "bell",
    type: "sign",
    custom: "reef-bell",
    x: 0,
    z: 0,
    a: 0
   },
   {
    id: "stones",
    type: "stones",
    x: -2.2,
    z: -0.4,
    a: 0.3
   }
  ],
  paths: [
   [
    0,
    -4,
    0,
    6,
    0.8
   ]
  ],
  doings: [
   {
    id: "ring-reef",
    do: "ring",
    x: 0,
    z: 1.3,
    y: 1.1,
    shared: true,
    label: "Strike the fog-warning iron on the post",
    flag: "rang-fog-rock",
    lines: [
     "A clear iron toll carries out across the chop off Frank’s Bay. Sounded {all} times by passing skiffs.",
     "The ringing fades into the lap of water along the wet granite ledges."
    ],
    night: "The iron bell answers the dark water cleanly while the lantern throws a gold path west."
   },
   {
    id: "trim-wick",
    do: "light",
    x: 0.6,
    z: 1.1,
    y: 1.2,
    label: "Trim the reef lantern wick and top the oil",
    needs: "rang-fog-rock",
    shut: "Sound the warning iron first before tending the reef lamp.",
    lines: [
     "The fresh brass flame catches steady behind clean glass, throwing warm light onto the wet reef stone.",
     "You latch the lantern door against the spray off Frank’s Bay."
    ]
   }
  ],
  finds: [
   {
    id: "fog-oil",
    x: -1.6,
    z: 0.6,
    label: "Open the waterproof lamp chest",
    text: "Kept dry beneath a cedar shingle lid are two tins of clean lamp oil and two bags of dry signal charcoal.",
    give: {
     oil: 2,
     charcoal: 2
    }
   }
  ]
 },
 {
  id:'stop-ballast-beach',size:'stop',kind:'Jettisoned limestone spit',on:'island',
  name:'Limestone Ballast Spit',x:13205,z:-5555,yaw:1.31,r:15,
  text:'A crescent island shingle paved bright white with squared limestone blocks jettisoned by a listing Manitou scow during the October gale of 1883.',
  props:[
   {type:'stones',x:0,z:0,a:.2},
   {type:'stones',x:3,z:2,a:-.4},
   {type:'barrels',x:-3,z:1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'ballast-blocks',x:1,z:1,label:'Gather squared limestone blocks',text:'Four clean hand-sized quarry blocks and two iron deck-pins lie piled high above the spray line.',give:{stone:4,peg:2}}
  ]
 },
 {
  id:'stop-manitou-kiln-rim',size:'stop',kind:'Ruined trial lime-pit',on:'island',
  name:'Collapsed Lime Pit',x:25315,z:-4045,yaw:4.19,r:15,
  text:'The overgrown stone ring of an earlier 1870s trial lime-kiln on Manitou’s eastern shoulder, sweet with wild white clover and old forged iron pokers.',
  props:[
   {type:'stones',x:0,z:0,a:0},
   {type:'woodpile',x:3,z:-1,a:.3},
   {type:'crates',x:-3,z:2,a:.1}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'kiln-poker',x:-2,z:2,label:'Pull iron bar from the ash rim',text:'Wedged between collapsed quarry stones are three dressed limestone slabs and a straight wrought-iron kiln poker.',give:{stone:3,bar:1}}
  ]
 },
 {
  id:'stop-canoe-rollers',size:'stop',kind:'Portage landing rollers',on:'shore',
  name:'Cedar Canoe Rollers',x:17465,z:4675,yaw:2.88,r:15,
  text:'Six bark-peeled cedar logs pegged parallel up a smooth granite landing so freight canoes can be rolled out of the chop without bruising their birchbark.',
  props:[
   {type:'woodpile',x:0,z:0,a:.1},
   {type:'canoe',x:3,z:2,a:-.2},
   {type:'fire',x:-3,z:1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'pitch-pots',x:2,z:1,label:'Collect spare canoe pitch',text:'Left on a flat stone beside the rollers sit two cakes of strained spruce-gum canoe pitch and three dry cedar repair slats.',give:{gum:2,wood:3}}
  ]
 },
 {
  id:'stop-buoy-graveyard',size:'stop',kind:'Storm-washed spar buoys',on:'shore',
  name:'The Buoy Graveyard',x:15595,z:4110,yaw:1.05,r:15,
  text:'A crooked heap of storm-broken cedar channel buoys, faded red marker flags, and rusted anchor links tossed high above the autumn wrack line.',
  props:[
   {type:'flag',x:0,z:0,a:.2},
   {type:'woodpile',x:-3,z:1,a:-.3},
   {type:'barrels',x:3,z:1,a:.4}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'buoy-canvas',x:0,z:1,label:'Salvage canvas flags and iron',text:'Cut free from the broken spars are two sturdy lengths of red signal cloth, an iron counterweight bar, and sound dry cedar.',give:{cloth:2,bar:1,wood:2}},
   {id:'arch-anchor-cache',x:3,z:1,reach:3.2,label:'Unlock the hollow red spar buoy with Brass Key No. 4',needs:'chain-strider-story',shut:'A stout brass padlock stamped ARCH NO. 4 seals the hollow end of this red spar buoy. The key must still be out on the lake along the chain.',take:'chain-strider-key',keep:'chain-strider-deed',flag:'chain-strider-buoy-solved',text:'Brass Key No. 4 clicks clean in the salt-caked padlock. Inside the hollow cedar spar sit Ezra Hobb’s forged shore-anchor shackle, the Provincial Commission’s eleven-year back-pay tin, and a Pre-Signed Commission Delivery Receipt stamped DELIVERED TUESDAY eleven years ago.',give:{gold:24,oil:2,spirit:1}}
  ]
 },
 {
  id:'stop-alligator-winch',size:'stop',kind:'Steam alligator haul-out',on:'shore',
  name:'Alligator Winch Landing',x:25575,z:12650,yaw:2.36,r:15,
  text:'Deep twin wire-cable grooves polished into lakeside granite where a steam alligator boat winched itself overland between timber bays.',
  props:[
   {type:'stump',x:0,z:0,a:0},
   {type:'crates',x:3,z:1,a:-.2},
   {type:'barrels',x:-3,z:1,a:.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'winch-box',x:3,z:1,label:'Open the deckhand’s wrench box',text:'Tucked behind the anchor stump sits a wooden box holding two tins of heavy cable grease and a forged iron wrench set.',give:{grease:2,tools:1}}
  ]
 },
 {
  id:'stop-picnic-island',size:'stop',kind:'Shaded picnic islet',on:'island',
  name:'Sunday Picnic Point',x:13565,z:4270,yaw:0.79,r:15,
  text:'A mossy cedar islet near Callander Bay with a weathered plank table, a blackened tin tea-kettle, and lovers’ initials carved into the bench.',
  props:[
   {type:'table',x:0,z:0,a:.1},
   {type:'bench',x:0,z:2,a:.1},
   {type:'fire',x:-3,z:1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'picnic-basket',x:0,z:1,label:'Peek inside the wicker hamper',text:'Left snug beneath an oilcloth cover on the table are two sweet bannocks, a punnet of wild berries, and a cool bottle of spruce beer.',give:{bannock:2,berries:2,sprucebeer:1}}
  ]
 },
 {
  id: "stop-fish-weigh-beam",
  size: "stop",
  kind: "Lakeshore weigh-beam",
  on: "shore",
  name: "Sturgeon Weigh-Beam",
  x: 11102,
  z: 4720,
  yaw: 1.83,
  r: 15,
  text: "A forked cedar fish-rack and notched stone counterweights stand right above the water where lake buyers weigh sturgeon off the pointer-boats.",
  sight: [
   [
    0,
    22,
    14
   ],
   [
    0,
    -16,
    12
   ]
  ],
  props: [
   {
    id: "rack",
    type: "fishrack",
    x: 0,
    z: 0.2,
    a: 0.1
   },
   {
    id: "barrels",
    type: "barrels",
    x: 2.8,
    z: 0.8,
    a: 0.2
   },
   {
    id: "stones",
    type: "stones",
    x: -2.8,
    z: 0.6,
    a: -0.3
   }
  ],
  paths: [
   [
    0,
    -4,
    0,
    6,
    1.1
   ]
  ],
  doings: [
   {
    id: "weigh-stone",
    do: "measure",
    x: 0,
    z: 1.1,
    y: 1,
    shared: true,
    label: "Hang the forty-pound counterweight stone on the rack",
    flag: "weighed-beam",
    lines: [
     "The cedar cross-pole bows an inch and holds true. Checked by {all} buyers along the south shore.",
     "Drying herring turn slowly in the breeze off the water."
    ]
   },
   {
    id: "chalk-tally",
    do: "vote",
    x: 2.8,
    z: 0.8,
    y: 0.8,
    label: "Chalk a catch weight on the ice-barrel rim",
    needs: "weighed-beam",
    shut: "Test the balance beam with the counterweight first before marking the barrel.",
    lines: [
     "You chalk an honest tally beside six bold claims that grow ten pounds heavier every July.",
     "Rupert squints at your figures and nods once."
    ]
   }
  ],
  finds: [
   {
    id: "weigh-catch",
    x: 2.8,
    z: 1.2,
    label: "Check the cold ice-barrel",
    text: "Packed in damp cedar shavings inside the side barrel lie three firm lake fish and a strip of alder-smoked sturgeon.",
    give: {
     fish: 3,
     spitfish: 1
    }
   }
  ],
  people: [
   {
    id: "gendron",
    name: "Rupert Gendron",
    sex: "m",
    age: 69,
    craft: "retired river-driver",
    looks: "calico shirt, brass watch chain, bright darting eyes",
    temper: "rambling",
    day: [
     [
      6,
      "rack",
      "checks hooks"
     ],
     [
      11,
      "stones",
      "watches water"
     ],
     [
      16,
      "barrels",
      "packs ice"
     ],
     [
      19,
      "stones",
      "packs pipe"
     ]
    ],
    lines: {
     hello: [
      "Mind the stone weights there! In eighty-seven we hauled a hundred-and-twelve-pound sturgeon onto this very cedar pole, though the boat belonged to my brother-in-law who later bought a cheese factory near Verner and lost his hat in the vat, which reminds me, are the boats out past the point?",
      "Good dry cedar holds twice what green pine will."
     ],
     again: [
      "Back down at the weigh-rack! I was just telling a mink about the spring of ninety-one when the ice went out overnight and we lived on smoked whitefish for four days, or maybe it was five.",
      "Give the cross-pole a pull if you want to see it balanced."
     ],
     evening: [
      "Lake goes glassy right at six. You can hear an oarlock half a mile off the point."
     ],
     rain: [
      "Rain never bothered a lake buyer. You were wet to the elbows by seven in the morning anyway."
     ],
     winter: [
      "Ice locks the shoal tight in January. Good spearing out past the drop-off if you carry a spud."
     ],
     known: [
      "Saw you chalking the ice-barrel. Honest weight too, for once."
     ],
     trouble: [
      "Steady now. Put that away before you slip on wet fish scales."
     ],
     about: [
      "Everybody talks about steam tugs, only a pointer-boat still brings the cleanest sturgeon right up to the gravel."
     ]
    }
   }
  ]
 },
 {
  id:'stop-net-barking-kettle',size:'stop',kind:'Net-tanning cauldron',on:'shore',
  name:'Net-Barking Kettle',x:11880,z:4855,yaw:2.09,r:15,
  text:'A massive cast-iron cauldron set on fieldstones, stained deep mahogany from boiling hemlock-bark tan-liquor to keep cotton gill-nets from rotting.',
  props:[
   {type:'kettle',x:0,z:0,a:0},
   {type:'nets',x:3,z:2,a:-.3},
   {type:'woodpile',x:-3,z:1,a:.2}
  ],
  paths:[[0,0,0,6,1.1]],
  finds:[
   {id:'tan-bark',x:-2,z:1,label:'Gather peeled hemlock bark',text:'Neatly bundled beside the cold cauldron are two dry stacks of hemlock bark and two rolls of sturdy cotton mending twine.',give:{hemlock:2,cloth:2}}
  ]
 },
 {
  id:'stop-skiff-ribs',size:'stop',kind:'Half-built skiff stocks',on:'island',
  name:'Cedar Skiff Ribs',x:9180,z:4820,yaw:3.4,r:15,
  text:'The graceful white-cedar skeleton of an unfinished eighteen-foot skiff perched high on wooden stocks atop a breezy island knoll, smelling faintly of resin.',
  props:[
   {type:'rowboat',x:0,z:0,a:.2},
   {type:'sawhorse',x:-3,z:2,a:.4},
   {type:'woodpile',x:3,z:-1,a:-.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'skiff-pegs',x:-2,z:2,label:'Collect boatbuilder’s trimmings',text:'Left in a canvas apron over the sawhorse are two cakes of spruce gum, two copper-tipped cedar pegs, and three straight planking strips.',give:{wood:3,gum:2,peg:2}}
  ]
 },
 {
  id:'stop-clay-drain-tile',size:'stop',kind:'Ditcher’s tile stack',on:'bush',
  name:'Stacked Drain Tiles',x:9425,z:-15330,yaw:-1.71,r:15,
  text:'Four neat rows of red Claybank terracotta drain tiles hauled to the edge of a cedar swale and abandoned when the ditcher snapped his spade.',
  props:[
   {type:'crates',x:0,z:0,a:.1},
   {type:'stones',x:3,z:1,a:-.2},
   {type:'cart',x:-3,z:2,a:.3}
  ],
  paths:[[0,0,0,6,1.1]],
  finds:[
   {id:'ditcher-tools',x:-2,z:2,label:'Check the abandoned handcart',text:'Under the burlap cover on the handcart sit three dressed tiles of kiln-fired stone and a serviceable iron ditching tool.',give:{stone:3,tools:1}}
  ]
 },
 {
  id:'stop-bear-clawed-cedar',size:'stop',kind:'Bear-clawed honey tree',on:'bush',
  name:'Bear-Clawed Cedar',x:11660,z:7390,yaw:1.52,r:15,
  text:'A towering hollow red cedar raked eight feet up with fresh black-bear claw marks above a torn wild honey cavity still humming with stray bees.',
  props:[
   {type:'stump',x:0,z:0,a:0},
   {type:'stones',x:2,z:2,a:.4},
   {type:'woodpile',x:-3,z:1,a:-.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'wild-comb',x:0,z:1,label:'Scoop untouched honeycomb',text:'Deep inside the narrow upper crack sit two clean cakes of wild sugar comb, bright bush berries, and a lump of clear cedar gum.',give:{berries:2,sugar:2,gum:1}}
  ]
 },
 {
  id:'stop-sleigh-runners',size:'stop',kind:'Parked timber sleigh',on:'bush',
  name:'Winter Sleigh Runners',x:18965,z:-16025,yaw:2.92,r:15,
  text:'A pair of nine-foot iron-shod winter logging runners propped off the damp moss on birch skids, oiled and waiting patiently for December snow.',
  props:[
   {type:'sledge',x:0,z:0,a:.1},
   {type:'woodpile',x:3,z:2,a:-.2},
   {type:'barrels',x:-3,z:1,a:.3}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'sleigh-shoe',x:-2,z:1,label:'Inspect the runner grease tub',text:'Beside the propped sledge sit a spare iron shoe bar, a pot of runner grease, and three seasoned ash cross-bars.',give:{wood:3,bar:1,grease:1}}
  ]
 },
 {
  id: "stop-charcoal-stack",
  size: "stop",
  kind: "Hardwood charcoal pit",
  on: "bush",
  name: "Smouldering Charcoal Pit",
  x: 15640,
  z: 11615,
  yaw: -1.73,
  r: 15,
  text: "A turf-capped hardwood charcoal mound breathes thin blue wisps of sweet maple smoke into the clearing.",
  sight: [
   [
    0,
    22,
    14
   ]
  ],
  props: [
   {
    id: "mound",
    type: "fire",
    x: 0,
    z: 0,
    a: 0,
    scale: 1.3
   },
   {
    id: "wood",
    type: "woodpile",
    x: -3,
    z: -0.8,
    a: 0.25
   },
   {
    id: "barrels",
    type: "barrels",
    x: 3,
    z: -0.8,
    a: -0.15
   }
  ],
  paths: [
   [
    0,
    -2,
    0,
    10,
    1.2
   ]
  ],
  doings: [
   {
    id: "hear-coal",
    do: "listen",
    x: 0,
    z: 1.2,
    y: 0.6,
    label: "Listen for maple snapping under the turf cap",
    flag: "heard-charcoal",
    lines: [
     "A soft steady tick-tick rises through the warm sod. Slow, even heat without a single open flame.",
     "Sweet blue maple smoke curls past your sleeve and smells like an autumn bakehouse."
    ]
   },
   {
    id: "turn-plug",
    do: "turn",
    x: -2.2,
    z: 1.6,
    y: 0.6,
    label: "Ease the lower wooden draft plug a finger-width",
    needs: "heard-charcoal",
    shut: "Listen to the mound first; Ephraim never touches a vent blind.",
    lines: [
     "The thin blue plume steadies straight up through the birch. Ephraim lets out a long breath.",
     "Warm ash settles inside the vent with a dry hiss."
    ]
   }
  ],
  finds: [
   {
    id: "charcoal-sacks",
    x: 3,
    z: 0,
    label: "Take cooled charcoal sacks",
    text: "Stacked downwind on dry birch skids sit four tight burlap sacks of crisp blacksmith’s charcoal and two dry billets.",
    give: {
     charcoal: 4,
     wood: 2
    }
   }
  ],
  people: [
   {
    id: "keddy",
    name: "Ephraim Keddy",
    sex: "m",
    age: 58,
    craft: "charcoal burner",
    looks: "soot-streaked cheekbones, scorched wool vest, anxious eyes on the smoke",
    temper: "worried",
    day: [
     [
      6,
      "mound",
      "checks vents"
     ],
     [
      11,
      "wood",
      "stacks maple"
     ],
     [
      16,
      "mound",
      "pats turf"
     ],
     [
      19,
      "barrels",
      "tests sacks"
     ]
    ],
    lines: {
     hello: [
      "Watch your step near the skirt! One hole in the sod lets in a gust of west air, and six cords of good hard maple turn to white ash before supper.",
      "Blue smoke means sweet coal. Yellow smoke means trouble. Right now it looks a hair too pale to me."
     ],
     again: [
      "Oh, thank heavens, only a traveller. I thought the wind had shifted round south and opened the lower draft.",
      "Four days into a seven-day burn and I have not slept two straight hours since Monday."
     ],
     evening: [
      "Night air cools the crust and makes cracks show up by firelight. Hardest watch of all."
     ],
     rain: [
      "A gentle drizzle helps seal the turf, though a cloudburst washes my clay patches right off."
     ],
     winter: [
      "Winter burns run cleaner in still frost, only my feet freeze waiting on the vents."
     ],
     known: [
      "You have a gentle hand with that draft plug. Smoke went straight back to clean blue."
     ],
     trouble: [
      "Keep that back from the mound! Last thing I need is a kicked clod."
     ],
     about: [
      "Blacksmiths in Callander complain if one billet comes out half-charred, yet none of them will sit up four nights watching sod."
     ]
    }
   }
  ]
 },
 {
  id:'stop-abandoned-bee-yard',size:'stop',kind:'Woodland apiary',on:'bush',
  name:'Cedar Bee-Yard',x:11790,z:-15395,yaw:-0.25,r:15,
  text:'Three weathered whitewashed beehives set in a sunny raspberry clearing where wild clover blooms knee-high beside an old cedar windbreak.',
  props:[
   {type:'beehives',x:0,z:2,a:0},
   {type:'beehives',x:-2,z:1,a:.15},
   {type:'fence',x:0,z:-2,a:.05},
   {type:'bench',x:3,z:1,a:-.4},
   {type:'barrels',x:2,z:3,a:.2},
   {type:'lantern',x:-1,z:4,a:0}
  ],
  paths:[[0,-3,0,8,1.6]],
  finds:[
   {id:'apiary-wax',x:0,z:2,label:'Lift the spare honey super',text:'Inside the clean top super sit three jars of golden clover honey-sugar and a tin of beeswax healing salve.',give:{sugar:3,salve:1}}
  ]
 },
 {
  id:'stop-wolf-snare-post',size:'stop',kind:'Bounty trapper’s post',on:'bush',
  name:'Bounty Snare Post',x:11765,z:11190,yaw:-1.43,r:15,
  text:'A notched tamarack trail post hung with coiled wire snares and a rain-faded tin notice advertising the five-dollar Ontario wolf bounty.',
  props:[
   {type:'sign',x:0,z:0,a:0},
   {type:'trap',x:2,z:2,a:.4},
   {type:'hides',x:-3,z:1,a:-.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'bounty-snares',x:2,z:1,label:'Untie spare snare coils',text:'Hanging dry beneath the bounty notice are two coiled steel wire snares and a cured brush-wolf pelt.',give:{snare:2,pelt:1}}
  ]
 },
 {
  id:'stop-corduroy-sink',size:'stop',kind:'Sunken muskeg corduroy',on:'bush',
  name:'Sunken Corduroy Causeway',x:15200,z:14910,yaw:2.16,r:15,
  text:'An old logging-road corduroy of peeled cedar poles half-swallowed by black tamarack bog, with a lashed supply box resting high on a dry stump.',
  props:[
   {type:'woodpile',x:0,z:0,a:.1},
   {type:'stump',x:3,z:1,a:0},
   {type:'crates',x:3,z:2,a:-.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'bog-supply',x:3,z:2,label:'Unlash the stump supply box',text:'Kept well clear of the muskeg sit two waxed twists of beef pemmican, a tin of lamp oil, and a hardwood wedge.',give:{pemmican:2,oil:1,wedge:1}}
  ]
 },
 {
  id:'stop-sawyers-lunch-rock',size:'stop',kind:'Loggers’ noon rock',on:'bush',
  name:'Sawyers’ Tea Rock',x:15200,z:-16825,yaw:-2.45,r:15,
  text:'A flat sun-warmed granite boulder ringed by three sawn pine stools and a soot-blackened tin tea-pail hung from an iron branch hook.',
  props:[
   {type:'stones',x:0,z:0,a:0},
   {type:'fire',x:2,z:2,a:0},
   {type:'kettle',x:2,z:1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'lunch-tin',x:0,z:1,label:'Check the tin lunch-box',text:'Weighted down with a pebble against camp-robber jays are two fresh bannocks, two bundles of willow tea, and an oatcake.',give:{bannock:2,willowtea:2,oatcakes:1}}
  ]
 },
 {
  id:'stop-split-rail-corner',size:'stop',kind:'Old claim fence corner',on:'bush',
  name:'Boundary Rail Corner',x:24415,z:-11700,yaw:3.09,r:15,
  text:'A lonely zig-zag corner of hand-split cedar rails marking a forgotten 1879 homestead claim, now waist-high in chokecherry and blooming yarrow.',
  props:[
   {type:'fence',x:0,z:0,a:.2},
   {type:'fence',x:2,z:2,a:1.7},
   {type:'stump',x:-3,z:1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'fence-herbs',x:0,z:1,label:'Gather berries and yarrow',text:'Growing thick in the sunny fence angle are ripe wild berries, two bunches of flowering yarrow, and sound cedar rails.',give:{berries:2,yarrow:2,wood:2}}
  ]
 },
 {
  id:'stop-herbalist-rack',size:'stop',kind:'Wild herb drying frame',on:'bush',
  name:'Root-Digger’s Drying Rack',x:9845,z:13025,yaw:3.02,r:15,
  text:'A tidy lashed spruce frame tucked in a dry pine draw, hung with fragrant bunches of wild yarrow, juniper tips, and stripped willow bark.',
  props:[
   {type:'fishrack',x:0,z:0,a:0},
   {type:'crates',x:-3,z:1,a:.3},
   {type:'fire',x:3,z:2,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'dried-herbs',x:0,z:1,label:'Take cured herb bundles',text:'Tied neatly with cedar bast are two bundles each of dried yarrow, bitter willow bark, and crushed juniper berries.',give:{yarrow:2,willow:2,juniper:2}}
  ]
 },
 {
  id:'stop-deadfall-trigger',size:'stop',kind:'Unset marten deadfall',on:'bush',
  name:'Old Marten Deadfall',x:13225,z:13520,yaw:-0.21,r:15,
  text:'A clever figure-four cedar-log deadfall trap propped safely under a low spruce bough, left unbaited for the summer with spare snare twine.',
  props:[
   {type:'trap',x:0,z:0,a:.2},
   {type:'woodpile',x:-3,z:1,a:.4},
   {type:'stump',x:3,z:-1,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'trap-kit',x:0,z:1,label:'Collect spare trap triggers',text:'Carved and waxed in a bark pouch beside the log are a ready deadfall trigger set, a snare wire, and dried venison bait.',give:{deadfall:1,snare:1,meat:1}}
  ]
 },
 {
  id:'stop-granite-lookout',household:{size:'curio',why:'nobody is up there until the blueberries ripen'},size:'stop',kind:'Fire-rangers’ summit knob',on:'bush',
  name:'Fire-Rangers’ Granite Knob',x:24060,z:-15190,yaw:1.52,r:15,
  text:'A bare granite summit ninety metres above Lake Nipissing with a bolted sighting tripod, a weathered spyglass stand, and a tin fire-log box.',
  props:[
   {type:'telescope',x:0,z:0,a:.3},
   {type:'stones',x:-2,z:2,a:0},
   {type:'flag',x:3,z:-1,a:0},
   {id:'berry-board',type:'sign',x:2.6,z:2.8,a:-.3,text:'SUMMIT BERRY TALLY\nAUGUST PICNIC'},
   {id:'berry-picnic',type:'crates',custom:'berry-picnic',x:0,z:0,a:0,days:[85,92]},
   {id:'picnic-fire',type:'fire',x:-2.4,z:-2.6,a:0,days:[85,92]},
   {id:'picnic-bench',type:'bench',x:3.4,z:1.2,a:-.7,days:[85,92]}
  ],
  paths:[[0,-7,0,7,1.2],[-7,0,7,0,1.2]],
  doings:[
   {id:'berry-board',do:'ledger',book:'berry',x:2.6,z:2.8,label:'Read the Summit Berry Tally'},
   {id:'pick-north',do:'berry',patch:0,x:0,z:-6.5,days:[85,92],label:'Pick the North Ledge blueberries'},
   {id:'pick-east',do:'berry',patch:1,x:6.8,z:-.5,days:[85,92],label:'Pick the East Crack blueberries'},
   {id:'pick-south',do:'berry',patch:2,x:-.8,z:6.2,days:[85,92],label:'Pick the South Moss-Shelf blueberries'},
   {id:'pick-west',do:'berry',patch:3,x:-6.8,z:.5,days:[85,92],label:'Pick the West Cairn blueberries'},
   {id:'weigh-pail',do:'weigh',x:1.4,z:-2.4,days:[85,92],label:'Weigh your lard pail on the brass steelyard'}
  ],
  finds:[
   {id:'ranger-box',x:-2,z:2,label:'Open the rangers’ tin box',text:'Kept dry under the cairn sit two bags of signal charcoal, a clean herbal poultice, and a strip of trail pemmican.',give:{charcoal:2,poultice:1,pemmican:1}}
  ],
  people:[
   {id:'lorenzo',name:'Aldo Marchetti',sex:'m',age:26,trade:'picnic accordionist',days:[85,92],
    looks:'purple berry stains on his thumbs, button accordion strapped across his chest, wide August grin',temper:'warm',
    day:[[7,'picnic-bench','plays summit tunes'],[12,'picnic-fire','stirs berry kettle'],[16,'picnic-bench','plays tarantella'],[20,'picnic-fire','rests by embers']],
    lines:{
     hello:['Climb up off the gravel grade and smell that copper kettle! Watch the four granite ledges: whichever bush hangs fat and indigo gives you two quarts in one sweep.','Brought my accordion up from the railway camp for the August picnic. Even the fire-rangers tap their boots!'],
     again:['Do not waste a pick on pale green twigs. Walk the dome until you spot a ledge loaded bright dusty blue, fill four picks, and hang your pail on Cyril’s steelyard.'],
     evening:['Whole blue lake spread out ninety metres below while the blueberry compote bubbles over pine coals. Worth every blister from the grade.'],
     rain:['Quick August shower washes the berries sweet and sends us under the tartan blanket.'],
     winter:['Come winter nobody climbs this wind-scoured knob except crows.'],
     known:['Bravissimo! That last pail made the brass steelyard sing!'],
     trouble:['Easy up here on the granite, friend! Mind the jam kettle!'],
     about:['My brother Bruno stayed down at the rock cut guarding the powder kegs, so I promised him two jars of summit jam.']
    }},
   {id:'cyril',name:'Cyril Hawkes',sex:'m',age:22,trade:'survey rodman & weighmaster',days:[85,92],
    looks:'sunburned cheeks, survey notebook tucked in his belt, tin lard pail hanging from his wrist',temper:'earnest',
    day:[[7,'berry-board','checks steelyard'],[11,[0,-6.5],'scouts north ledge'],[15,'berry-board','tallies pails'],[19,'picnic-fire','tastes compote']],
    lines:{
     hello:['Calibrated the brass steelyard to the tenth of a quart! Four picks fill a lard pail, then tip it right into the picnic kettle.','Hiked over from Granite Baseline Camp with spare tin pails. Fergal said somebody had to keep an honest weight.'],
     again:['Each of the four ledges flushes ripe on its own sun-warmed turn. Keep moving round the knob and you can top seven quarts easily.'],
     evening:['From this summit you can count three bays and six islands before the stars come out.'],
     rain:['Kept my tally notebook dry inside a lard pail while the squall passed.'],
     winter:['In January snowdrifts bury every blueberry twig on the ridge.'],
     known:['Fine heavy pail! Chalked straight onto the Summit Berry Tally.'],
     trouble:['Mind the sighting tripod! Chief Alistair would have my hide if it got knocked out of plumb.'],
     about:['Ottawa never had blueberries this sweet or a view ninety metres straight over an inland sea.']
    }}
  ]
 },
 {
  id:'stop-cordwood-tally',size:'stop',kind:'Roadside cordwood stack',on:'road',
  name:'Cordwood Tally Post',x:21940,z:-15800,yaw:0,r:15,
  text:'Two squared four-foot cordwood stacks beside the Salt-Rook bush road, chalked with a homesteader’s tally marks and an honest-man’s tin box.',
  props:[
   {type:'woodpile',x:-2,z:0,a:0},
   {type:'woodpile',x:2,z:0,a:0},
   {type:'sign',x:0,z:2,a:0}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'cordwood-box',x:0,z:2,label:'Check the tally post box',text:'Beside four split seasoned hardwood billets sit four stray silver coins left by an honest teamster for extra kindling.',give:{wood:4,gold:4}}
  ]
 },
 {
  id:'stop-cheese-box-stack',size:'stop',kind:'Creamery roadside stand',on:'road',
  name:'Cheese-Box Drop',x:21940,z:-12680,yaw:0,r:15,
  text:'A roadside staging platform of empty bent-elm cheese boxes waiting for the Claybank creamery dray, smelling warmly of cheddar and clean oat straw.',
  props:[
   {type:'crates',x:0,z:0,a:.1},
   {type:'barrels',x:3,z:1,a:-.2},
   {type:'bench',x:-3,z:1,a:.1}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'dray-parcel',x:0,z:1,label:'Inspect the wrapped dray parcel',text:'Tucked inside a spare cheese hoop are two crisp oatcakes, a small bannock, and a clean yard of unbleached cheesecloth.',give:{oatcakes:2,bannock:1,cloth:1}}
  ]
 },
 {
  id:'stop-mileage-stone',size:'stop',kind:'Chiseled granite milepost',on:'road',
  name:'Callander Road Milepost',x:22500,z:10200,yaw:-0.66,r:15,
  text:'A chiseled grey granite milepost reading BOOMHEAD 4 M / CALLANDER 9 M, paired with a cedar bench where winter mail-carriers unstrap their packs.',
  props:[
   {type:'stones',x:0,z:0,a:0},
   {type:'bench',x:3,z:1,a:-.2},
   {type:'sign',x:-2,z:1,a:.1}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'carrier-pouch',x:3,z:1,label:'Check beneath the cedar bench',text:'Left behind by a hurried mail courier sit a packet of willow tea, a stick of trail pemmican, and a half-bottle of lantern oil.',give:{willowtea:1,pemmican:1,oil:1}}
  ]
 },
 {
  id: "stop-cedar-salt-lick",
  size: "stop",
  kind: "Roadside ox salt-lick",
  on: "road",
  name: "Cedar Salt-Lick Box",
  x: 14750,
  z: 5256,
  yaw: 0,
  r: 15,
  text: "A shingled cedar salt-box sits licked smooth as marble between two birches, guarded by a bold white goat.",
  sight: [
   [
    0,
    20,
    12
   ]
  ],
  props: [
   {
    id: "box",
    type: "trough",
    x: 0,
    z: 0,
    a: 0.15
   },
   {
    id: "hitch",
    type: "hitch",
    x: -2.8,
    z: -0.8,
    a: 0.15
   },
   {
    id: "stones",
    type: "stones",
    x: 2.8,
    z: -0.8,
    a: 0.3
   }
  ],
  beasts: [
   {
    kind: "goat",
    x: 2.4,
    z: 0.9,
    a: -1.1,
    r: 0.7,
    n: 1,
    coat: "cream",
    size: 1.2
   }
  ],
  paths: [
   [
    0,
    -1,
    0,
    12,
    0.8
   ]
  ],
  doings: [
   {
    id: "scatter-salt",
    do: "feed",
    x: 0,
    z: 0.9,
    y: 0.6,
    label: "Brush loose salt into the cedar trough",
    flag: "fed-salt-lick",
    lines: [
     "The white goat trots straight over, sniffs your knuckles, and licks the corner dry in three swipes.",
     "Coarse grey salt crystals crunch under the goat’s chin while birch leaves rustle overhead."
    ]
   },
   {
    id: "listen-birch",
    do: "listen",
    x: -2.5,
    z: 1.2,
    label: "Stand still and listen to the birch edge",
    needs: "fed-salt-lick",
    shut: "Refresh the salt trough first before waiting for the bush to settle.",
    lines: [
     "Soft hooves pause just behind the second alder screen, waiting for you to walk on.",
     "Only wind in the white bark and the goat contentedly chewing a wild aster."
    ]
   }
  ],
  finds: [
   {
    id: "lick-bundle",
    x: -2.4,
    z: -0.4,
    label: "Check the teamster’s hitch-bag",
    text: "Hanging from the hitch-post peg is a dry canvas nosebag holding salted game meat, a folded deer hide, and a soothing poultice.",
    give: {
     meat: 1,
     hide: 1,
     poultice: 1
    }
   }
  ]
 },
 {
  id:'stop-mail-box-tree',size:'stop',kind:'Roadside post-box pine',on:'road',
  name:'The Mail-Box Pine',x:25050,z:-13425,yaw:-0.5,r:15,
  text:'A weathered tin post-box bolted five feet up a towering roadside red pine where north-shore trappers drop stamped letters for the passing rail courier.',
  props:[
   {type:'sign',x:0,z:0,a:.1},
   {type:'stump',x:2,z:2,a:0},
   {type:'crates',x:-2,z:1,a:-.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'post-box',x:0,z:1,label:'Open the tin mail-box',text:'Inside sits a small inkwell for trappers without pens, a clean cloth envelope wrap, and five coins left to cover postage east.',give:{ink:1,cloth:1,gold:5}}
  ]
 },
 {
  id:'stop-broken-hayrake',size:'stop',kind:'Abandoned roadside hayrake',on:'road',
  name:'Broken Wooden Hayrake',x:25780,z:-10760,yaw:2.85,r:15,
  text:'An upturned horse-drawn dump-rake resting on the grassy verge after snapping three iron teeth, its wooden seat box still latched tight.',
  props:[
   {type:'cart',x:0,z:0,a:.3},
   {type:'woodpile',x:3,z:1,a:-.2},
   {type:'fence',x:-3,z:1,a:.1}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'rake-seat',x:0,z:1,label:'Open the hayrake seat box',text:'Inside the seat box sit two tins of harness grease, a spare wrought-iron tine bar, and a roll of tough harness leather.',give:{bar:1,grease:2,leather:1}}
  ]
 },
 {
  id:'stop-log-scale-stump',size:'stop',kind:'Timber scaler’s test stump',on:'road',
  name:'The Scaler’s Stump',x:19300,z:7425,yaw:-0.59,r:15,
  text:'A broad flat white-pine stump painted with concentric board-foot rings where timber scalers check their brass measuring rules before walking into the bush.',
  props:[
   {type:'stump',x:0,z:0,a:0},
   {type:'sawhorse',x:3,z:1,a:-.3},
   {type:'woodpile',x:-3,z:1,a:.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'scaler-pegs',x:0,z:1,label:'Gather brass tally pegs',text:'Driven loosely into the sapwood ring are two brass tally pegs alongside a seasoned ironwood wedge and dry pine blocks.',give:{wood:2,peg:2,wedge:1}}
  ]
 },
 {
  id:'stop-ferry-bell-post',size:'stop',kind:'Shore-turnoff signal bell',on:'road',
  name:'Goose-Bay Bell Post',x:17120,z:5375,yaw:-1.1,r:15,
  text:'A white-painted cedar post at the lake turnoff hung with an iron triangle and striker, rung by travellers wanting a skiff rowed over from the cove camps.',
  props:[
   {type:'sign',x:0,z:0,a:0},
   {type:'lantern',x:2,z:1,a:0},
   {type:'bench',x:-2,z:1,a:.2}
  ],
  paths:[[0,-4,0,6,1.1]],
  finds:[
   {id:'bell-post-tin',x:2,z:1,label:'Check the signal lantern tin',text:'Tucked beneath the signal lantern sit a spare oil flask, a pocket dram of warming spirit, and three coins left for the boatman.',give:{oil:1,spirit:1,gold:3}}
  ]
 }
]

export default [...villages,...clusters,...camps,...stops]
