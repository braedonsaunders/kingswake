// Region A (far west, x < -24000): granite narrows, timber drives, voyageur portages, few farms.
// Keep clear of French River 13 and Dokis 9 reserves.

const boomNarrows={
 id:'boom-narrows',size:'village',kind:'Timber-drive village',on:'shore',
 name:'Boom Narrows',x:-35470,z:1310,yaw:0,r:54,
 text:'Pine booms bottleneck in the granite pinch here, and the alligator tug Crawling Pike sits half up on greased skids with steam still curling from her stack.',
 buildings:[
  {id:'store',type:'store',x:-12,z:-10,a:.2,name:'Ouellet & Sons',paint:0x6e4a35,seed:11,open:true},
  {id:'cookhouse',type:'cookhouse',x:4,z:-14,a:0,name:'The Bean Kettle',paint:0x7c593c,seed:12,open:true},
  {id:'smithy',type:'smithy',x:20,z:-8,a:-.45,name:'Boom Forge',paint:0x4b443e,seed:13,open:true},
  {id:'bunk1',type:'bunkhouse',x:-22,z:-22,a:.25,name:'North Bunk',paint:0x64513d,seed:14,open:true},
  {id:'bunk2',type:'bunkhouse',x:-6,z:-26,a:0,name:'Drive Bunk',paint:0x594838,seed:15},
  {id:'boathouse',type:'boathouse',x:-16,z:8,a:.1,name:'Tug Shed',paint:0x5c4a38,seed:16},
  {id:'icehouse',type:'icehouse',x:26,z:-22,a:-.3,paint:0x746b5e,seed:17},
  {id:'cab1',type:'cabin',x:-28,z:-6,a:.5,paint:0x6a5540,seed:18},
  {id:'cab2',type:'cabin',x:14,z:-26,a:-.15,paint:0x735942,seed:19},
  {id:'privy',type:'privy',x:-32,z:-18,a:.8,paint:0x5e5346,seed:20}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:16,to:[0,36]},
  {id:'slip',type:'raft',x:14,z:12,a:.15},
  {id:'gantry',type:'sign',x:-3,z:14,a:0},
  {type:'canoe',x:-8,z:14,a:.4},
  {type:'rowboat',x:6,z:15,a:-.3},
  {type:'woodpile',x:14,z:-16,a:.2},
  {type:'woodpile',x:-18,z:-14,a:1.4},
  {type:'sawhorse',x:24,z:-14,a:.7},
  {type:'grindstone',x:17,z:-3,a:.3},
  {type:'barrels',x:-8,z:-6,a:.1},
  {type:'crates',x:-16,z:-6,a:.5},
  {type:'fire',x:4,z:-2,a:0},
  {type:'bench',x:-6,z:-2,a:0},
  {type:'table',x:10,z:-8,a:.1},
  {type:'washing',x:-24,z:-14,a:.9},
  {type:'lantern',x:-2,z:14,a:0},
  {type:'lantern',x:-10,z:-5,a:0},
  {type:'lantern',x:18,z:-4,a:0},
  {type:'hitch',x:-22,z:0,a:1.2},
  {type:'pump',x:0,z:-8,a:0},
  {type:'flag',x:-5,z:6,a:0},
  {type:'stump',x:22,z:2,a:0}
 ],
 paths:[
  [0,-22,0,18,1.8],[-14,-6,20,-4,1.4],[-12,-10,-12,-4,1.2],[4,-14,4,-2,1.2],
  [20,-8,14,12,1.2],[-22,-22,-12,-10,1.2],[-16,8,0,12,1.2],[-28,-6,-14,-6,1.1]
 ],
 beasts:[
  {kind:'dog',x:-4,z:4,n:2},
  {kind:'hen',x:10,z:-18,n:5},
  {kind:'horse',x:-24,z:2,n:1}
 ],
 finds:[
  {id:'brass-rule',x:-15,z:12,y:.7,label:'Check the scaler’s bucket',text:'Under three damp tally books lies a folding brass rule and a forgotten wedge.',give:{wedge:1,gold:3}},
  {id:'grease-tin',x:18,z:9,y:.6,label:'Look under the alligator skid',text:'Somebody wedged a tin of bear grease and two wooden pins beneath the grease-plank.',give:{grease:1,peg:2}},
  {id:'bean-crock',x:8,z:-11,y:.8,label:'Lift the back-porch lid',text:'Brigid hid a jar of spruce beer in the shade where the drivers would not look.',give:{sprucebeer:2}}
 ],
 people:[
  {id:'angus',name:'Angus MacRae',sex:'m',age:54,trade:'tug engineer',looks:'soot on his cheekbone, brass pressure gauge on his belt, one sleeve rolled short',temper:'wry',
   day:[[6,'slip','greases skids'],[9,'slip','tends boiler'],[13,'cookhouse','eats'],[15,'smithy','files brass'],[19,'slip','banks fire'],[22,'cab2']],
   home:'cab2',
   lines:{
    hello:['Mind the cable. She crawls overland when the winch takes hold, and she does not brake for boots.','You hear that hiss? That is forty pounds of steam arguing with a cracked band.','Stand clear of the skids. Grease goes on the timber, not on company guests.'],
    again:['Still sniffing round the Crawling Pike? Touch the whistle cord and I will throw a spanner.','Boiler holds pressure fine. It is the brake shoe that wants a quiet word with a smith.'],
    evening:['I bank her at dusk. A tug left hot in the dark draws every raccoon between here and Veilwater.'],
    rain:['Rain washes the tallow off my skids. Half the drive crew thinks that is funny.'],
    winter:['In January we pull her twenty yards further up the rock and let her sleep under canvas.'],
    known:['You are handier with a wrench than half my deckhands. Do not tell Mikko I said that.'],
    trouble:['Rémi blew my brass whistle at a loon yesterday. The loon answered back in better pitch.','Somebody greased the boom-pin with a file last week. Simone has been chewing nails since.'],
    about:['An alligator tug hauls herself out of one lake and into the next on her own wire rope. Best ugly thing ever bolted together.','Mikko shapes clean steel at the forge, and Simone keeps the books straighter than the head office likes.']
   }},
  {id:'simone',name:'Simone Ouellet',sex:'f',age:47,trade:'storekeeper',looks:'neat dark bun, spectacles on a black cord, red ledger under her left elbow',temper:'sharp',
   day:[[6,'jetty','counts logs'],[8,'store','keeps'],[18,'store','tallies'],[21,'store','closes'],[22,'store']],
   home:'store',
   trade:{sells:{food:3,grain:4,cloth:2,oil:2,peg:6,sugar:2,bannock:3,sprucebeer:2},buys:{furs:5,whitefish:4,maple:4,wood:6}},
   lines:{
    hello:['Wipe your soles before you step on my pine floor. I swept out three pounds of bark at seven.','If you are buying, put coin on the counter. If you are looking for credit, the creek is behind you.','Ouellet and Sons. My sons went to Sudbury, so now it is Ouellet and a very sharp pencil.'],
    again:['Back already? Tell me you brought dry matches or better news.','Do not lean on the molasses cask. The bung has a temper today.'],
    evening:['I close the shutters at nine. Anyone wanting tobacco after that can knock on the cookhouse.'],
    rain:['Rain swells every barrel lid in the store and brings six wet men who buy one tin of snuff between them.'],
    winter:['When the channel freezes hard, sledges bring salt pork from Veilwater and carry out my patience.'],
    known:['You do what you say you will do. Rare enough up the West Arm to put in ink.'],
    trouble:['Forty white-pine logs drifted off in the fog because somebody took a file to our boom pin.','Gérard at Amateewakea keeps shipping flour sacks two pounds light and blaming the mice.'],
    about:['Hector at Kestrel Ferry hears every boat that passes the narrows after dark. Ask him if you want the truth.','My niece Céleste spends more time sketching Angus’s gears than weighing beans.']
   }},
  {id:'remi',name:'Rémi Tanguay',sex:'m',age:23,trade:'mail boatman',looks:'red wool sash, crooked grin, calloused palms from a cedar paddle',temper:'cocky',
   day:[[6,'jetty','checks skiff'],[9,'jetty','loads mail'],[13,'cookhouse','eats'],[15,'jetty','varnishes'],[19,'gantry','chats'],[22,'bunk1']],
   home:'bunk1',
   lines:{
    hello:['That cedar skiff? Built by Aldéric down at Chanter Reach. She turns inside her own shadow.','You look like somebody who thinks a big sail beats a narrow hull in a granite channel.','Keep your wake low past the pier. Fresh varnish does not like lake slop.'],
    again:['Still eyeing my oarlocks? Angus hid my spare pair because he cannot take a joke about his whistle.','Name a stake and a boat. I will give you thirty yards to the first bend.'],
    evening:['Water goes flat as tin after sunset. That is when a skiff flies.'],
    rain:['I bail faster than the sky pours. Mostly.'],
    winter:['Come freeze-up I put runners on my mail sack and race the dogs instead.'],
    known:['Alright, you can steer. I will not tell the boys down at Chanter Reach you made me sweat.'],
    trouble:['Angus guards that tug whistle like it belongs to the Queen. One little toot and he turns purple.','Ovide Lavoie says the Cut is getting shallow on the east ledge. Means tighter steering for me.'],
    about:['Chanter Reach is south through the narrow water. Once you clear the rock pinch you smell alder smoke half a mile off.','Aldéric Pilon built my boat when I was nineteen. Still has not asked for the last three dollars.']
   }},
  {id:'mikko',name:'Mikko Koskinen',sex:'m',age:31,trade:'blacksmith',looks:'wide shoulders, scorched leather apron, quiet grey eyes',temper:'quiet',
   day:[[6,'smithy','lights coal'],[8,'smithy','forges'],[13,'cookhouse','eats'],[14,'smithy','tempers'],[19,'smithy','cleans'],[22,'cab1']],
   home:'cab1',
   trade:{sells:{bar:3,wedge:3,tools:2,peg:4},buys:{ore:6,nickel:2,wood:5}},
   lines:{
    hello:['Step back from the slack tub. Hot iron spits when it hits cold water.','Good steel rings clear. Bad iron sulks and snaps on the first frost.','Leave broken pikepoles by the door. I fix them in order of who shouts least.'],
    again:['Fire is hot. What broke?','Bring real iron next time. Half the scrap from the east bends like lead.'],
    evening:['Coal dies slow. Good time to draw out chain links without rushing.'],
    rain:['Roof drips right behind the anvil. Keeps the floor from catching.'],
    winter:['Best shop in the village come January. Everybody wants to stand by my hearth and talk about nothing.'],
    known:['Good work on that winch. Angus stopped swearing for ten whole minutes.'],
    trouble:['Company sent me six bars of brittle pig-iron for boom hooks. One good tug and the whole log jam goes free.','Men leave my files in the dew and wonder why they go orange overnight.'],
    about:['My cousin Pekka assays rock out on Red-Rock Island. Claims there is nickel west of the bay if the claim jumpers let him breathe.','Eetu files the saws by ear. Better ear than half the fiddlers on the lake.']
   }},
  {id:'brigid',name:'Brigid Kerr',sex:'f',age:51,trade:'camp cook',looks:'flour on her forearms, iron ladle held like a sceptre, red kerchief',temper:'brisk',
   day:[[5,'cookhouse','bakes'],[8,'cookhouse','serves'],[12,'cookhouse','boils soup'],[17,'cookhouse','serves'],[20,'cookhouse','scrubs'],[22,'cookhouse']],
   home:'cookhouse',
   trade:{sells:{peasoup:4,bannock:5,stew:3,whitefish:3,sprucebeer:2},buys:{meat:5,fish:6,berries:5,grain:4}},
   lines:{
    hello:['No talking at the table, no wet mittens on the bench, and scrape your own tin.','Pea soup is thick enough to stand a spoon in. If you want thin broth, drink the lake.','Sit where there is room and do not ask what cut of meat went in the kettle.'],
    again:['Back for seconds? Bring berries or fish and we will talk like civilised folk.','Tobias tried to take my clean dish-cloth for his ice saws. He left faster than he came.'],
    evening:['Supper is over when the tin pan bangs twice. Late men get cold bannock and my opinion of them.'],
    rain:['Mud on my boards means somebody scrubs on their knees before breakfast.'],
    winter:['Forty appetites in February and every last one expects pie on Sunday.'],
    known:['Here, take the corner piece of bannock. It has the good crust.'],
    trouble:['Tobias keeps stealing my dry straw for the icehouse. My hens are laying on bare spruce out of spite.','If the flour barge sits another day at Amateewakea, this camp eats turnips till Thursday.'],
    about:['Martha Doyle cooks up at Vermilion Creek Mill. She puts clove in her stew; I told her that is putting on airs.','Simone runs a fair counter, even if she weighs a dried plum twice.']
   }},
  {id:'hormidas',name:'Hormidas Gagnon',sex:'m',age:42,trade:'log scaler',looks:'waxed moustache, pencil tucked behind his ear, boots spiked with steel calks',temper:'fussy',
   day:[[6,'jetty','scales logs'],[10,'gantry','tallies'],[13,'cookhouse','eats'],[14,'jetty','marks pine'],[19,'store','checks books'],[22,'bunk2']],
   home:'bunk2',
   lines:{
    hello:['Stand off that butt-end. I am measuring sixteen-foot white pine, not your boots.','Three knots in four feet and they still want full board measure. The nerve of bush cutters.','Every stick gets stamped on both ends. If it floats without my mark, it is somebody else’s headache.'],
    again:['Do not jog my elbow while I write. A crooked four looks like a nine to the head clerk.','Half the logs from Stump-Road came down with bark still on them. Sloppy winter.'],
    evening:['My eyes see timber rings when I blink. Sixteen inches, heart-rot, cull.'],
    rain:['Wet chalk smears. I have to carve my tallies into cedar splints like a beaver.'],
    winter:['Best time to scale is on the skidway before the river beats the ends to splinters.'],
    known:['You have a straight eye. Better than half the boys holding the tape.'],
    trouble:['Forty prime sticks vanished when that boom pin gave way. Head office blames my pencil before they blame a thief.','Somebody moved my tally slate onto the sawhorse and sawed half a column off.'],
    about:['The Stump-Road cutters north of West Reach cut straight timber when they are sober, which is mostly Tuesdays.','Paddy sits out on the pier all night. Nothing floats past without Paddy knowing its mother’s name.']
   }},
  {id:'callum',name:'Callum Reid',sex:'m',age:28,trade:'river driver',looks:'rolled woollen trousers, sharp calked boots, bright grin missing one tooth',temper:'cheerful',
   day:[[6,'jetty','poles logs'],[11,'slip','hauls rope'],[13,'cookhouse','eats'],[15,'jetty','clears jam'],[19,'cookhouse','sings'],[22,'bunk1']],
   home:'bunk1',
   lines:{
    hello:['Step light on wet pine! She spins faster than a fiddle reel if you put your heel down.','Lost a tooth to a flying peavey handle at French River in ninety-two. Made whistling easier.','Cold water wakes a man faster than Brigid’s coffee, and hurts less going down.'],
    again:['Want to try riding a sixteen-footer across the narrows? I will hold your hat.','New heel-calks are chewing my soles raw. Still beats swinging a pick in a quarry.'],
    evening:['Dry socks by the stove and ten minutes before Brigid yells lights out. That is heaven.'],
    rain:['Already soaked to the ribs by eight o’clock. Rain just saves me falling in.'],
    winter:['Winter is chopping, spring is riding, summer is fixing what spring broke.'],
    known:['You move quick on wet planks. Ever thought of carrying a peavey?'],
    trouble:['My boots are biting my left heel bloody. Mikko says I walk crooked; I say the leather is spiteful.','A jam in the upper narrows can pile twenty feet high in ten minutes if the key log sticks.'],
    about:['My brother works stone over at Granite Bench. Says rock never floats away on you. I told him rock never takes you anywhere either.','Angus looks sour, but he fished me out of the millrace two springs back without losing his pipe.']
   }},
  {id:'henri',name:'Henriette Bélanger',sex:'f',age:36,trade:'timekeeper',looks:'oilcloth satchel strapped across her chest, ink-stained thumb, brisk stride',temper:'dry',
   day:[[7,'store','checks rolls'],[10,'bunk1','lists crew'],[13,'cookhouse','eats'],[15,'gantry','checks hours'],[19,'store','writes'],[22,'cab1']],
   home:'cab1',
   lines:{
    hello:['Name, trade, and whether you own your own axe. No? Then you are not on my sheet.','Three men signed their pay vouchers with an X this morning, and two of them drew it differently than last Friday.','I count days, not excuses. Excuses do not balance at Ottawa.'],
    again:['If you are looking for lost wages, check the bottom of the card table in North Bunk.','Simone and I agree on one thing: men lose pencils faster than they lose mittens.'],
    evening:['Lamp oil burns fast when you have forty columns of cents to add twice.'],
    rain:['Oilcloth keeps the payroll dry. Nothing keeps the ink from running when a driver sneezes on it.'],
    winter:['Winter payroll is simple. Nobody can leave camp to spend it till April.'],
    known:['If you ever want steady clerk’s work, I know three depots that cannot add past twelve.'],
    trouble:['The mail tug from Veilwater is two days late with the silver coin. Men get noisy when paid in chits.','Simone has been glaring at every stranger since the boom parted.'],
    about:['Half this crew owes money to Ouellet and Sons before the snow melts.','Down at Amateewakea Boom-Head they have a clerk who files everything alphabetically by the men’s nicknames.']
   }},
  {id:'eetu',name:'Eetu Virtanen',sex:'m',age:39,trade:'saw-filer',looks:'magnifying loupe around his neck, neat blond beard, sawdust in his eyebrows',temper:'steady',
   day:[[7,'smithy','sets teeth'],[10,'bunk2','files saws'],[13,'cookhouse','eats'],[14,'smithy','sharpens'],[19,'bunk2','carves'],[22,'bunk2']],
   home:'bunk2',
   lines:{
    hello:['Listen to the blade. A dull raker tooth sings flat, like a crow with a cold.','Do not lay a crosscut on gravel. One grain of granite undoes an hour of my wrist.','A good saw drops through white pine by its own weight. If you have to push, you are doing it wrong.'],
    again:['Bring me a bent blade and I will hammer it flat. Bring me a burnt one and buy a new saw.','Men hit a hemlock knot and blame the filer. Every camp, every year.'],
    evening:['My wrists ache at dusk, so I whittle spoons till my fingers forget the file.'],
    rain:['Wet iron rusts before breakfast. Wipe your blades with bacon rind.'],
    winter:['Cold steel snaps if you start cutting hard without warming the teeth first.'],
    known:['You respect good tools. I can tell by how you carry yourself.'],
    trouble:['Cutters keep leaving wedges in the kerf and hitting them full swing. Breaks my heart and my files.','Someone borrowed my setting-hammer and hammered nails into a crate with it.'],
    about:['My cousins built a stone choir stage out in the northwest bush so they could sing hymns without bothering the camp boss.','Paavo Laine over at Granite Bench knows every joint in Finnish timber framing.']
   }},
  {id:'paddy',name:'Paddy Nolan',sex:'m',age:61,trade:'boom watchman',looks:'heavy grey frieze coat, tin lantern hooked to his wrist, silver stubble',temper:'gruff',
   day:[[6,'jetty','off watch'],[8,'cab2','sleeps'],[15,'cookhouse','eats'],[18,'jetty','lights lamp'],[22,'jetty','watches']],
   home:'cab2',
   lines:{
    hello:['Keep your lantern low near the water or you will blind every boat coming through the pinch.','Forty years on the rivers and my left knee tells the weather better than the glass in Simone’s shop.','Who goes there? Speak plain; my ears are full of cataract water from seventy-nine.'],
    again:['Still awake at this hour? Good. Somebody ought to watch the timbers besides me and the mink.','The water drops two inches when the wind backs east. Watch your keel off the far rock.'],
    evening:['Night is when the narrows come alive. Owls, muskrats, and men who do not want their names known.'],
    rain:['My knee warned me at noon. Nobody listens to an old man’s knee until their roof leaks.'],
    winter:['When the ice locks in, I watch for wolves crossing the boom-sticks after Brigid’s chickens.'],
    known:['You walked right into the fog and sorted that mess out. Sit by my brazier anytime.'],
    trouble:['The night the boom went loose, I heard steel scraping steel out on the chain-ring. Thought it was ice grinding till the logs started moving.','A dark skiff slipped south toward Kestrel Ferry ten minutes after. Never showed a lamp.'],
    about:['Hector Roy at Kestrel Ferry keeps his cable oiled so quiet you could float a ghost past him.','In ninety-one we caught a forty-pound pike right off this pier. Hormidas still insists it was thirty-nine.']
   }},
  {id:'celeste',name:'Céleste Ouellet',sex:'f',age:19,trade:'store clerk',looks:'charcoal smudge on her nose, apron pockets full of pencils, quick dark eyes',temper:'curious',
   day:[[7,'store','sweeps'],[10,'slip','sketches'],[13,'store','weighs goods'],[17,'jetty','watches boats'],[20,'store','reads'],[22,'store']],
   home:'store',
   lines:{
    hello:['Aunt Simone says I am supposed to be weighing salt, so if she looks out, pretend you are buying ten pounds.','Look at the bevel gear on that alligator winch. Whoever cast it put the pawls backward and somehow it works better.','Have you come from the east? Do the big steamers really have brass railings on the upper deck?'],
    again:['I drew the Crawling Pike’s paddlewheel while Angus was at dinner. Do not tell him; he thinks drawings steal luck.','Two cents for a stick of licorice, or free if you tell me what is past the Big Cut.'],
    evening:['When the store shuts I practice perspective by candle. Mostly crooked chimneys so far.'],
    rain:['Rain ruins charcoal paper. Today I am stuck sorting shingle nails by size.'],
    winter:['In winter I sketch the frost ferns on the store glass before the stove melts them.'],
    known:['Wait till you see the sketch I did of the hanging bell at Granite Bench. Well, from Callum’s description anyway.'],
    trouble:['Aunt Simone hid my sketchbook behind the flour bins. Found it in three minutes because she left a thumbprint in the meal.','I want to row out to Ochre Ledge and ask that Toronto painter how he mixes pine-green without turning it muddy.'],
    about:['There is a real painter camped out on Ochre Ledge island! Rémi says his guide is losing his mind waiting for the clouds to match.','My cousin went to North Bay and wrote back that they have electric lamps on Main Street. I do not believe half of it.']
   }},
  {id:'tobias',name:'Tobias Marsh',sex:'m',age:45,trade:'ice-man',looks:'sawdust in his cuffs, canvas vest, unhurried blink',temper:'slow',
   day:[[7,'icehouse','packs sawdust'],[11,'jetty','checks fish'],[13,'cookhouse','eats'],[15,'icehouse','turns blocks'],[19,'bunk2','rests'],[22,'bunk2']],
   home:'bunk2',
   lines:{
    hello:['Shut the icehouse door quick. Summer air costs me two inches of good February lake.','Sawdust is a fine blanket if you keep it dry. Wet sawdust rots the block in a week.','Take your time. Ice melts slower when nobody hurries around it.'],
    again:['Brigid shouted at me over half an armful of straw. Hens do not keep trout fresh, do they?','Nice cool shade behind the north wall if the sun gets too loud for you.'],
    evening:['Cool air settles in the hollow at dusk. Best hour of the day for my ice.'],
    rain:['Warm rain is the enemy. Sneaks under the sill and eats the bottom tier.'],
    winter:['Come February we cut blocks two feet thick out past the point. Hard work, clean pay.'],
    known:['If you ever need fresh whitefish packed for the road east, I will slip you a chunk of clear ice.'],
    trouble:['Brigid locked her straw loft with a padlock bigger than my fist. Over one armful!','A mink dug under the icehouse sill and ate the eyes off six lake trout.'],
    about:['The two fellows over at Ice-Cutters’ Shanty on West Bay make the straightest ice-saws on Nipissing.','Most folks forget winter by July. I spend July inside February.']
   }},
  {id:'baptiste',name:'Baptiste Leduc',sex:'m',age:34,trade:'teamster',looks:'braided leather whip coiled at his waist, dusty felt hat, calm brown eyes',temper:'dry',
   day:[[6,'cab1','feeds horse'],[9,'gantry','loads sledge'],[13,'cookhouse','eats'],[15,'store','hauls crates'],[19,'cookhouse','plays cards'],[22,'bunk1']],
   home:'bunk1',
   lines:{
    hello:['My mare does not bite unless you smell of peppermint or company clerks.','Mud up to the hubs on the north trail. You are better off in a boat till the granite dries.','Load heavy low, load light high, and tie the flour where the branches cannot tear the sack.'],
    again:['Still got both boots? The bush behind Veilwater eats one boot a week.','Give the mare a scratch behind the left ear. Never the right; a horsefly bit her there in ninety-four.'],
    evening:['Rub down the horse before I wash my own face. She pulls harder than I do.'],
    rain:['Leather harness stretches in the wet and shrinks like a miser when it dries.'],
    winter:['Give me three feet of packed snow and iced ruts. One horse can haul four tons on runners.'],
    known:['You know your way through the granite bush. Most city men walk in circles around the same spruce.'],
    trouble:['Blackflies hatched early in the cedar swamp. Even the mare wants to sleep inside the bunkhouse.','Lost an iron clevis pin somewhere on the corduroy track east of Thornweir.'],
    about:['The Bouchards down on the Thornweir road raise the stoutest oxen in the west end. Old Jean-Louis still ploughs around boulders bigger than my wagon.','Eino Mäkinen over at Granite Bench can back a stone-boat through a gate with two inches to spare.']
   }}
 ],
 jobs:[
  {id:'boom-narrows.loose-boom',giver:'simone',title:'The Filed Boom Pin',kind:'mystery',
   offer:'Forty white-pine logs drifted out in Tuesday’s fog. Paddy swears he heard a file on the chain-ring before a dark skiff slipped south. Look at the slip, ask Hector at Kestrel Ferry who passed, and check with Gérard at Amateewakea.',
   ask:'Look into the cut boom',
   steps:[
    {do:'find',at:'boom-narrows',x:14,z:12,label:'Inspect the filed boom pin',text:'The iron shackle pin has bright fresh file marks on one cheek and a smear of pine tar on the collar.',log:'Fresh file marks on the boom shackle pin, with pine tar from a patched skiff.'},
    {do:'ask',who:'kestrel-ferry.hector',text:'Hector wipes his palms on his trousers. “Aye, a patched cedar skiff slid under my cable after midnight, heading west toward Amateewakea. No lamp, rowing with wrapped oars. Looked like young Gilles, the fellow Gérard docked three weeks’ wages.”',log:'Hector saw a tar-patched skiff heading west toward Amateewakea after midnight.'},
    {do:'ask',who:'amateewakea-depot.gerard',text:'Gérard blinks over his ledger. “Gilles? He swore I owed him forty dollars and vanished before dawn with a fresh coil of rope. If you caught him cutting Simone’s boom, say the word and I will have the sheriff’s bailiff on him at Veilwater.”',log:'Gérard’s docked riverman Gilles fled after cutting the boom out of spite.'},
    {do:'choose',text:'You know who cut the boom and why. Tell Simone to send the bailiff after Gilles at Veilwater, or keep his name quiet and mend the boom shackle yourself?',
     options:[
      {say:'Give Gilles’s name to Simone for the full reward',end:'gilles-reported',then:[
       {do:'ask',who:'boom-narrows.simone',text:'Simone’s pen scratches down the name without hesitation. “Gilles. I should have guessed. Here is your coin, and tell Gérard I am docking his flour bill until my forty sticks come back.”',log:'Reported Gilles to Simone Ouellet.'}
      ]},
      {say:'Keep Gilles’s name out of it and forge-mend the boom yourself',end:'boom-mended-quietly',then:[
       {do:'mend',good:{wood:3,peg:2},at:'boom-narrows',x:14,z:12,label:'Pin and lash the sorting boom',text:'You drive fresh maple pins and lash the boom timbers tight. Paddy gives you a silent nod from the pier and slips you a wrapped bundle of smoked fish.',log:'Mended the boom quietly; Paddy slipped you extra smoked whitefish.'}
      ]}
     ]}
   ],
   reward:{gold:24,whitefish:3},after:'The boom holds tight again, and the narrows are back to moving timber instead of rumours.',changes:{prop:'boom-pinned'}},
  {id:'boom-narrows.alligator-valve',giver:'angus',title:'Brake Band for the Crawling Pike',kind:'build',
   offer:'The Crawling Pike’s winch brake is cracked clean through. Bring me two steel billets and help me pin the oak skid-frame before the spring water drops, and I will pay well plus a jug of spruce beer.',
   ask:'Fix the alligator winch',
   steps:[
    {do:'bring',good:'bar',n:2,to:'boom-narrows.angus',text:'Angus rings each billet with his knuckle. “Good clear steel. Mikko will not even swear while he bends this.”',log:'Delivered two steel billets to Angus MacRae.'},
    {do:'mend',good:{wood:4,peg:4},at:'boom-narrows',x:14,z:12,label:'Pin the Crawling Pike’s winch frame',text:'You bolt the new oak chocks and drive the maple pins home. Angus cracks the throttle and the Crawling Pike lets out a proud blast of white steam.',log:'Pinned the Crawling Pike’s winch frame and tested the steam brake.'}
   ],
   reward:{gold:22,tools:1,sprucebeer:2},after:'Listen to that winch purr! Next time we haul her over a portage, you can ride up front by the whistle.',changes:{prop:'alligator-steaming'}},
  {id:'boom-narrows.channel-sprint',giver:'remi',title:'The Narrows Mail Clock',kind:'race',
   offer:'Think you can beat the company mail-canoe clock? From our pier south through the channels to Chanter Reach landing in four minutes flat. Fifteen crowns if you touch their wharf before the sand runs out.',
   ask:'Take Rémi’s channel wager',
   steps:[
    {do:'reach',x:-34720,z:5000,r:35,within:240,log:'Touch Chanter Reach landing within four minutes.'}
   ],
   reward:{gold:18,oatcakes:2},after:'Four minutes? Either you found a shortcut through the rocks or Aldéric’s boat is getting old. Fair coin, well won.'}
 ]
}

const graniteBench={
 id:'granite-bench',size:'village',kind:'Quarry village',on:'road',
 name:'Granite Bench',x:-29618,z:1397,yaw:-1.11,r:52,
 text:'A dry granite terrace off the Veilwater to Thornweir road, rung round with cut blocks and cedar shavings. Right in the front yard hangs a four-ton carved keystone with a foundry bell swinging inside it.',
 buildings:[
  {id:'inn',type:'inn',x:-14,z:10,a:.15,name:'The Split Wedge Inn',paint:0x844734,seed:21,open:true},
  {id:'store',type:'store',x:14,z:10,a:-.15,name:'Dunn & Quarry Supply',paint:0x6d5841,seed:22,open:true},
  {id:'smithy',type:'smithy',x:24,z:-4,a:-.8,name:'Bench Forge',paint:0x4c4743,seed:23,open:true},
  {id:'chapel',type:'chapel',x:-24,z:-6,a:.65,name:'St. Jude of the Rock',paint:0xd8d0be,seed:24,open:true},
  {id:'school',type:'school',x:-12,z:-22,a:.1,name:'Bench School',paint:0x8a4236,seed:25},
  {id:'mill',type:'mill',x:12,z:-22,a:-.15,name:'Cedar Shingle Mill',paint:0x685440,seed:26},
  {id:'stable',type:'stable',x:26,z:20,a:-1.3,name:'Freight Barn',paint:0x773e2e,seed:27},
  {id:'cab1',type:'cabin',x:-26,z:-22,a:.4,paint:0x645443,seed:28},
  {id:'cab2',type:'cabin',x:0,z:-28,a:0,paint:0x705d49,seed:29},
  {id:'cab3',type:'cabin',x:-26,z:20,a:1.1,paint:0x5f503f,seed:30}
 ],
 props:[
  {id:'derrick',type:'stones',x:0,z:18,a:0},
  {id:'well',type:'well',x:0,z:0,a:0},
  {type:'trough',x:18,z:22,a:.2},
  {type:'hitch',x:-10,z:18,a:0},
  {type:'cart',x:16,z:28,a:.6},
  {type:'sledge',x:20,z:-16,a:-.4},
  {type:'woodpile',x:-18,z:-14,a:.2},
  {type:'woodpile',x:6,z:-16,a:1.1},
  {type:'sawhorse',x:16,z:-16,a:.3},
  {type:'grindstone',x:20,z:2,a:.2},
  {type:'barrels',x:10,z:14,a:0},
  {type:'crates',x:18,z:14,a:.3},
  {type:'bench',x:-8,z:14,a:0},
  {type:'bench',x:6,z:4,a:1.5},
  {type:'table',x:-10,z:2,a:.1},
  {type:'washing',x:-22,z:12,a:.8},
  {type:'sign',x:4,z:36,a:0},
  {type:'lantern',x:-6,z:24,a:0},
  {type:'lantern',x:8,z:16,a:0},
  {type:'lantern',x:-18,z:0,a:0},
  {type:'fence',x:-20,z:28,a:0},
  {type:'garden',x:-22,z:-14,a:.2},
  {type:'flag',x:-5,z:28,a:0},
  {type:'swing',x:-16,z:-18,a:.3}
 ],
 paths:[
  [0,-26,0,56,2.2],[-22,-4,22,-4,1.6],[-14,10,14,10,1.6],[-24,-6,-14,10,1.3],
  [14,10,24,-4,1.3],[14,10,26,20,1.4],[-12,-22,12,-22,1.3],[0,18,0,56,2.2]
 ],
 beasts:[
  {kind:'horse',x:22,z:26,n:2},
  {kind:'ox',x:30,z:12,n:1},
  {kind:'dog',x:-6,z:12,n:1},
  {kind:'hen',x:-20,z:24,n:4},
  {kind:'cat',x:-12,z:14,n:1}
 ],
 finds:[
  {id:'quarry-wedge',x:6,z:21,y:.5,label:'Check the quarryman’s tool box',text:'Two feathers and a splitting wedge wrapped in oily burlap wait beside the derrick foot.',give:{wedge:1,tools:1}},
  {id:'inn-cookie-tin',x:-16,z:15,y:.8,label:'Peek inside the inn window-box',text:'Lucie set out a warm oatcake for the mail driver who never stopped.',give:{oatcakes:2}},
  {id:'chapel-shingles',x:-20,z:-10,y:.6,label:'Gather the spare cedar pins',text:'Paavo left a neat bundle of hand-riven pins under the chapel eaves.',give:{peg:5}}
 ],
 people:[
  {id:'gordon',name:'Gordon Fraser',sex:'m',age:58,trade:'quarrymaster',looks:'stone dust in his grey brows, brass calipers in his breast pocket, stout boots',temper:'stubborn',
   day:[[6,'derrick','checks chain'],[9,'derrick','marks stone'],[13,'inn','eats'],[15,'smithy','talks drills'],[19,'inn','sits'],[22,'cab2']],
   home:'cab2',
   lines:{
    hello:['Mind where you stand under that arch. Four tons of Nipissing granite does not forgive daydreaming.','We cut the keystone for the church before the parish checked its purse. Best bell-tower on the road, walls or no walls.','Granite splits where the grain says, not where a Toronto contractor draws a pencil line.'],
    again:['That bell sounded dull as a pewter mug this morning. Somebody has been at it with cold iron.','Look at the tooling on that arch. Lorenzo has hands like a watchmaker.'],
    evening:['Stone holds the sun’s heat till nine o’clock. Sit on a dressed block if your back aches.'],
    rain:['Wet granite shows every hairline seam. Best day to inspect blocks, worst day to haul them.'],
    winter:['Frost splits stone cheaper than black powder if you fill the drill holes at dusk and walk away.'],
    known:['You have an eye for straight dealing. If you ever need a foundation laid, ask for Fraser.'],
    trouble:['Somebody knocked my boundary chisel-mark off the ridge boulder and deadened the bell clapper. Rival contractor’s trick, mark me.','My nephew Sam down at Chanter Reach jokes that granite cracks like pie crust. Wait till he pays for his own chimney.'],
    about:['Lorenzo Conti came off the railway tunnels and stayed for the quiet. Best stone-dresser north of Parry Sound.','Paavo has been framing the chapel roof since April. Good man, takes his time like cedar takes rain.']
   }},
  {id:'delphine',name:'Delphine Caron',sex:'f',age:44,trade:'innkeeper',looks:'starched white apron over dark wool, quick warm smile, keys jingling at her hip',temper:'warm',
   day:[[6,'inn','lights range'],[9,'inn','keeps'],[14,'well','draws water'],[16,'inn','cooks'],[20,'inn','serves'],[22,'inn']],
   home:'inn',
   trade:{sells:{tourtiere:3,venison:3,bannock:4,sprucebeer:3,grunt:2},buys:{meat:5,berries:5,grain:4,sugar:3}},
   lines:{
    hello:['Stamp the quarry grit off on the scraper before you cross my threshold. Soup is hot and the stove is drawing.','The Split Wedge Inn. Six beds upstairs, and only one of them slopes toward the wall.','Sit down, catch your breath. You look like you walked all the way from Veilwater against the wind.'],
    again:['More pie? Aristide swears the crust was thinner in eighty-seven, and he still eats two slices.','Leave your wet coat by the pipe. Just do not hang it over Eino’s mittens or you will smell of horse liniment.'],
    evening:['Lantern stays in the front pane till midnight for late teamsters. After that you sleep in the hay with the bay gelding.'],
    rain:['A wet road fills my parlour faster than a fair day. Half the mud on the Veil-Thorn track ends up on my broom.'],
    winter:['In January we stack firewood to the porch ceiling and keep venison stew on the back burner round the clock.'],
    known:['You looked after my uncle like one of our own. Your bowl never goes empty in this house.'],
    trouble:['Uncle Aristide is seventy-four and determined to walk six miles to Bouchard’s farm carrying his fiddle and a grudge. He will fall in a ditch and blame the township.','Teamsters leave granite dust in every teacup. I swear I could build a chimney from my dishwater.'],
    about:['Old Jean-Louis Bouchard down on the Thornweir road has been arguing with Aristide about a fiddle tune since Confederation.','Maeve across the yard sells everything from lamp glass to horse liniment, and remembers what you owed her grandfather.']
   }},
  {id:'aristide',name:'Aristide Caron',sex:'m',age:74,trade:'retired fiddler',looks:'silver hair under a woollen cap, green baize fiddle bag, cane he refuses to lean on',temper:'cranky',
   day:[[7,'inn','drinks tea'],[10,'derrick','sits on bench'],[13,'inn','naps'],[16,'well','chats'],[19,'inn','tunes fiddle'],[22,'inn']],
   home:'inn',
   lines:{
    hello:['Do not offer me your arm. I carried a barrel of pork up the French River when your father was still biting his thumb.','Delphine hides my walking boots every Tuesday. Jokes on her, I keep a second pair behind the flour chest.','You know the old tune for La Bastringue? Jean-Louis Bouchard plays the third bar sharp just to ruin my summer.'],
    again:['Still here? If you are walking east toward Thornweir, say so. I have a fiddle to settle.','My cane is for poking stubborn mules, not propping me up.'],
    evening:['Fiddle wood likes dry evening air. Damp mornings make the E-string whine like a taxman.'],
    rain:['Delphine locks the porch door when it rains. Calls it mercy; I call it mutiny.'],
    winter:['Give me a frozen swamp and snowshoes. Summer bush is all roots and advice from nieces.'],
    known:['We made good time on that road, did we not? Told Delphine I still had legs on me.'],
    trouble:['Nobody in this village will walk me past the wolf ridge to Bouchard’s without trying to put me in a potato cart.','Léopold down at Chanter Reach stole my best rosin cake last autumn and left me pine pitch.'],
    about:['Jean-Louis Bouchard built his first cabin when there were no roads at all, only blazes and mud.','Lucie is a good girl, even if she sides with her mother about my boots.']
   }},
  {id:'eino',name:'Eino Mäkinen',sex:'m',age:37,trade:'freight teamster',looks:'heavy canvas jacket, knitted mittens tucked in his belt, windburned jaw',temper:'blunt',
   day:[[6,'stable','harnesses'],[9,'derrick','loads stone'],[13,'inn','eats'],[15,'stable','mends traces'],[19,'inn','drinks'],[22,'cab1']],
   home:'cab1',
   lines:{
    hello:['Stand clear of the bay mare’s heels. She only kicks men who walk up behind her whistling.','Two tons of dressed curbstone on iron tyres, and the road east still has culverts held together with alder poles.','Talk fast. Horses hate standing in harness while men chew the fat.'],
    again:['Wagon grease costs less than a new axle. Tell that to the boys on the Veilwater road.','Seen any wolf tracks west of the shingle mill? My foal has not stopped shaking since Tuesday.'],
    evening:['Unhitch, water, rub down, oats. After that I think about my own supper.'],
    rain:['Clay ruts suck a wheel down to the spokes. Double-team weather.'],
    winter:['Winter hauling is honest work. Snow fills every hole the township forgot.'],
    known:['Good shooting on that ridge. The mares walked past the mill without laying their ears back once.'],
    trouble:['Two timber wolves came right down to the pasture rail last dusk and chased my yearling foal into the fence.','The corduroy culvert east of Thornweir dropped a plank under my rear wheel yesterday.'],
    about:['Red Shaw at the forge shoes a draft horse faster than any smith between here and Sturgeon Falls.','Baptiste over at Boom Narrows knows how to balance a sledge load, I will give him that.']
   }},
  {id:'lorenzo',name:'Lorenzo Conti',sex:'m',age:35,trade:'stone-dresser',looks:'chalked apron, wooden mallet tucked under one arm, steady brown eyes',temper:'precise',
   day:[[7,'derrick','chips granite'],[11,'derrick','measures'],[13,'inn','eats'],[14,'derrick','carves'],[19,'smithy','tempers chisels'],[22,'cab2']],
   home:'cab2',
   lines:{
    hello:['A wooden mallet on a chisel, never an iron hammer. Iron mushrooms the head and sends splinters into your eye.','Look at the mica flecks in this block. Pink feldspar, black hornblende, hard as a landlord’s heart.','Granite remembers every bad blow. Take three light taps instead of one proud swing.'],
    again:['Tomasz holds the jumper-bar steadier every week. Soon I can trust him with a sill corner.','Find a chisel on the road? Look at the tang; every smith punches his own mark near the collar.'],
    evening:['My hands ring for an hour after I lay the mallet down. Hot tea takes the buzz out.'],
    rain:['I rig a canvas fly over the keystone when it pours. Wet chalk lines vanish in two minutes.'],
    winter:['Too cold to dress fine edges in January; the stone snaps off like glass. We split rough blocks instead.'],
    known:['You brought clarity to a crooked piece of business. Gordon will not say thank you loud, so I will say it for him.'],
    trouble:['Somebody struck Gordon’s bell with a flat cold-chisel and notched the rim. Not a quarryman’s hand, too hasty.','A stranger in a torn company wool coat asked me last week where Gordon kept the boundary survey notes.'],
    about:['My cousin Matteo is laying branch-line ballast up in the northwest bush with the navvies. Sends me news on tobacco paper.','Gordon Fraser is hard as the rock he quarries, but his word weighs exact.']
   }},
  {id:'maeve',name:'Maeve Dunn',sex:'f',age:49,trade:'storekeeper',looks:'plaid shawl pinned with brass, sharp green eyes, tidy shelves behind her',temper:'shrewd',
   day:[[7,'store','opens'],[9,'store','keeps'],[14,'store','sorts freight'],[18,'store','keeps'],[21,'store','locks up'],[22,'store']],
   home:'store',
   trade:{sells:{cloth:3,oil:3,tools:2,peg:6,powder:4,shot:8,food:4,sugar:3,grain:3},buys:{stone:6,wood:5,furs:4,berries:4,maple:3}},
   lines:{
    hello:['Everything on the shelf has a price, and the price on the wall is for cash, not promises.','Need lamp oil, shot, or a stout canvas patch? Step up before the freight wagon takes the last of it.','Do not touch the barrel of mittens. My brother bought twenty dozen left-handed ones at a Montreal auction and I am still trying to move them.'],
    again:['Back again? If you have a left-handed cousin with twelve hands, I can make you a bargain.','Coal oil went up two cents because the barge scraped a shoal off Oakmere.'],
    evening:['I count the till once by daylight and once by lamp. Never trust a copper coin in dusk light.'],
    rain:['Dry boots sell themselves on a wet Tuesday. I keep the oiled leather up front.'],
    winter:['Salt, tea, and woollen socks. Nobody buys lace when the thermometer drops below zero.'],
    known:['For you I will pull from the good bolts under the counter. None of the mildewed yardage.'],
    trouble:['The tin-peddler camped north on the road keeps undercutting my dippers by a penny. Half of his leak at the seam anyway.','Freight from Veilwater is crawling because two planks are missing off the south culvert.'],
    about:['Delphine’s stew keeps half the road drivers sane. I supply her flour and she supplies my gossip.','Vi Sands down at Thornweir Exchange mixes up half the mail sacks between us and Elmwatch.']
   }},
  {id:'clara',name:'Clara MacLeod',sex:'f',age:26,trade:'schoolmistress',looks:'neat navy skirt, chalk dust on her cuffs, bundle of slates',temper:'brisk',
   day:[[7,'cab3','prepares'],[8,'school','teaches'],[12,'well','eats lunch'],[13,'school','teaches'],[17,'chapel','reads'],[22,'cab3']],
   home:'cab3',
   lines:{
    hello:['Fourteen scholars, four readers, and one chimney that smokes whenever the wind blows west.','Mind the step by the school porch. The boys tried to jump five at once and took the riser with them.','If you know long division better than Émile’s saw knows how to keep quiet, step inside.'],
    again:['Spelling went better today. Only three children spelled granite with two n’s.','I found a painted turtle in my desk drawer this morning. Nobody confessed, though everybody grinned.'],
    evening:['I grade slates before supper so the chalk dust does not season my tea.'],
    rain:['On wet days the whole school smells of wet wool and pine-pitch boots.'],
    winter:['Half my class arrives on one toboggan behind Eino’s hay sledge.'],
    known:['The children asked if you were the one who chased the wolves off the ridge. I told them to finish their sums first.'],
    trouble:['Émile fires up the shingle saw right during mental arithmetic. Try asking seven times eight over a screaming cedar bolt.','We are short three ink bottles and two geography maps. Ontario keeps getting bigger on the wall while my paper shrinks.'],
    about:['Have you seen St. Roch’s church on the West Reach road? Big enough for a cathedral, and six people sit in the front pew while hay sits in the back.','Mabel Vance taught me which bog plants cure a winter cough when the doctor cannot reach us.']
   }},
  {id:'emile',name:'Émile Tremblay',sex:'m',age:41,trade:'shingle sawyer',looks:'cedar shavings clinging to his woollen vest, missing the tip of one little finger',temper:'cheerful',
   day:[[6,'mill','oils saw'],[8,'mill','cuts shingles'],[13,'inn','eats'],[14,'mill','bundles'],[19,'mill','sweeps'],[22,'cab1']],
   home:'cab1',
   lines:{
    hello:['Smell that cedar? Keeps moths out of blankets and keeps a roof dry for thirty years.','Keep your fingers clear of the carriage. I left half an inch of my pinky in a bolt back in eighty-nine.','Two hundred and fifty shingles to a bundle, tapered true. No spoons leaving my mill.'],
    again:['Miss MacLeod sent a boy over to ask if I could saw quieter. I told him cedar does not whisper.','Need dry shavings for tinder? Scoop a sack off the south heap before Gordon complains.'],
    evening:['I shut the belt off at six sharp. My ears need an hour to stop humming.'],
    rain:['Rain lays the sawdust down. Only good thing about a drizzle.'],
    winter:['Frozen cedar splits crisp as a biscuit. Best shingles come off a frosty morning.'],
    known:['Good straight timber you brought past earlier. Anytime you need roof bundles, sing out.'],
    trouble:['Gordon will not let me stack green bolts within twenty paces of the chapel. Says the resin stains his stonework.','Belting slips whenever the creek damp rises off the peat bog.'],
    about:['Ernie Sawtell down at The Little Saw makes decent shingles, though he talks twice as fast as his blade turns.','Paavo uses my clear-heart bundles for the chapel eaves.']
   }},
  {id:'hector_s',name:'Hector Shaw',sex:'m',age:52,trade:'blacksmith',looks:'reddish beard streaked white, soot-blackened arms, leather apron',temper:'booming',
   day:[[6,'smithy','fires forge'],[8,'smithy','shoes horses'],[13,'inn','eats'],[14,'smithy','tempers drills'],[19,'smithy','cleans'],[22,'cab3']],
   home:'cab3',
   trade:{sells:{bar:3,wedge:3,tools:2,ore:2},buys:{ore:6,wood:4}},
   lines:{
    hello:['Speak up! Bellows and hammer take the edge off a whisper.','Bring me a quarry drill at noon and it is sharp by one. Bring it at ten to six and you hear my sermon on planning.','Red Shaw, thirty years at the anvil. Shoe a horse, weld a tyre, temper a cold-chisel so it bites granite.'],
    again:['Step out of the doorway, lad, you are blocking my light on the colour of the heat.','Cherry-red for bending, straw-yellow for an edge. Anything hotter and you burned your supper.'],
    evening:['Forge settles to a red eye at dusk. Best chair in the village is that stump by my door.'],
    rain:['Steam off a wet horse smells like old wool and pennies.'],
    winter:['Ice-calks on every shoe from November on. Slippery road costs a good gelding a leg.'],
    known:['You handle iron like you know which end gets hot. Always welcome at my door.'],
    trouble:['Every quarry hand thinks a dull chisel cures itself if you hit it harder. All it does is mushroom the poll and ruin my afternoon.','Short on good Swedish steel billets since the last steamer skipped Veilwater.'],
    about:['Mikko over at Boom Narrows does tidy chain work. Quiet fellow; we got along grand for three hours without saying twelve words.','Eino takes better care of his team’s hooves than half the men take of their own boots.']
   }},
  {id:'lucie',name:'Lucie Caron',sex:'f',age:20,trade:'inn helper',looks:'braided brown hair, sleeves rolled high, bright teasing eyes',temper:'lively',
   day:[[6,'inn','sets tables'],[10,'well','hauls water'],[13,'inn','serves'],[16,'store','runs errands'],[19,'inn','clears'],[22,'inn']],
   home:'inn',
   lines:{
    hello:['If Uncle Aristide asks you where his walking boots went, you never saw me carry them to the woodshed.','Tell me something from the lake! All I hear all week is granite prices and how crooked the culverts are.','Watch the grey cat by the hearth. She trips anyone carrying a full tray.'],
    again:['Did you see the hanging bell? When the wind blows hard out of the north it gives one little hum all by itself.','Mother says I talk too fast for country folk. I say country folk listen too slow.'],
    evening:['Once the supper dishes dry I sit on the porch rail and listen for stage bells down the Thornweir road.'],
    rain:['Wet evenings mean Uncle Aristide plays two reels before Mother takes his bow away.'],
    winter:['Last winter a snowdrift buried the porch window to the sill. We handed Eino his tea straight out the sash.'],
    known:['Uncle Aristide has not stopped bragging about his walk to Bouchard’s. Thank you for bringing him back in one piece.'],
    trouble:['Uncle Aristide sneaks his spare boots out the pantry window every time Mother turns her back.','The grey cat stole half a cold trout off my counter and hid under the derrick stones.'],
    about:['Céleste at Boom Narrows sent me a pencil sketch of the alligator tug. Looks like a stove on a raft.','Tomasz tries to whistle Polish dances while carrying water buckets. Spills half of every pail on the beat.']
   }},
  {id:'paavo',name:'Paavo Laine',sex:'m',age:46,trade:'carpenter',looks:'broad-axe over his shoulder, clean pine shavings on his boots, calm eyes',temper:'calm',
   day:[[7,'chapel','frames rafters'],[12,'inn','eats'],[13,'chapel','fits joints'],[18,'cab1','sharpens adze'],[22,'cab1']],
   home:'cab1',
   lines:{
    hello:['Square timber, tight mortise, oak peg. No iron nail holds like dry wood pinned into dry wood.','The parish bought the granite bell arch first and the rafters second. Backwards, yes, but the roof will outlast us all.','Step over the chalk line. I have three tenons cut to the hair.'],
    again:['Wood breathes with the rain. Leave room for it to move or it breaks your frame.','A sharp adze leaves a board smoother than a plane if your ankles stay out of the way.'],
    evening:['Good daylight leaves by seven in autumn. I lay out tomorrow’s cuts before the lamp comes on.'],
    rain:['Green pine swells tight in the wet. I keep my dry maple pins under an oilcloth.'],
    winter:['Winter is best for felling straight spruce. Sap is down and the grain dries without twisting.'],
    known:['Clean work helps the whole ridge. Stop by when the rafters go up.'],
    trouble:['Running short of seasoned white pine for the nave collar-beams. Half the mill run went east to the railway.','Every boy in Miss MacLeod’s school tries to climb my sawhorses at recess.'],
    about:['My countrymen up at Branch-Line Navvies are cutting rock for a spur line that may never see an engine. Good bread oven there, though.','St. Roch’s down the road built twice the chapel they needed; here we built half and stopped for breath.']
   }},
  {id:'mabel',name:'Mabel Vance',sex:'f',age:63,trade:'herbalist',looks:'grey hair in a wool net, woven willow basket on her arm, sharp observant eyes',temper:'dry',
   day:[[7,'cab3','dries herbs'],[10,'well','washes roots'],[13,'inn','chats'],[15,'cab3','mixes salves'],[19,'cab3','tends garden'],[22,'cab3']],
   home:'cab3',
   trade:{sells:{poultice:3,salve:3,willowtea:3,cordial:2,yarrow:4,willow:4},buys:{yarrow:5,willow:5,juniper:5,gum:4,berries:4}},
   lines:{
    hello:['Men laugh at yarrow poultices until a granite block rolls onto their instep. Then they knock politely.','Willow bark for an ache, spruce gum for a clean cut, and juniper cordial for a chilled chest. Keep hemlock out of my basket.','You look whole enough today. Come back when the bush argues with your shins.'],
    again:['Need salve for the road? One dab seals a thorn scratch before the blackflies find it.','Do not crush my drying bunches. Three days of sun went into that yarrow.'],
    evening:['I steep willow bark after dusk. Smells bitter, sleeps you like a stone.'],
    rain:['Damp weather brings out every stiff knee from here to Veilwater. Busy afternoons for me.'],
    winter:['Juniper berries keep under snow if you know which granite ledges hold the sun.'],
    known:['You have good sense about the woods. Take an extra twist of yarrow next time you head northwest.'],
    trouble:['Bears tore up my favourite juniper patch north of the road. Left nothing but chewed branches and attitude.','Tomasz keeps wrapping his scraped knuckles in dirty quarry rags. I told him I will stitch his pockets shut.'],
    about:['Up on the sunny ledges north of Veilwater there are flat drying stones where yarrow grows thick as clover.','Miss MacLeod keeps a clean schoolhouse, which saves me half my winter calls.']
   }},
  {id:'tomas',name:'Tomasz Kowalski',sex:'m',age:29,trade:'apprentice driller',looks:'thick wrists, bandaged knuckles, wool cap pushed back, eager grin',temper:'eager',
   day:[[6,'derrick','drills rock'],[12,'inn','eats'],[13,'derrick','turns jumper'],[18,'smithy','brings drills'],[20,'inn','plays checkers'],[22,'cab2']],
   home:'cab2',
   lines:{
    hello:['Quarter turn after every blow! If I miss the twist, Lorenzo’s sledge bounces and my thumbs remember it till Sunday.','Two feet into solid granite since breakfast. My arms feel like boiled turnips, but the seam is opening clean.','Think I can buy a cedar skiff by next summer? I want to see the far end of the West Arm.'],
    again:['Lorenzo says my quarter-turns are getting steady. Only chipped one knuckle since Monday!','Do you sail? Tell me if the wind really funnels straight down the narrows like Callum claims.'],
    evening:['Mabel wraps my hands in spruce salve and scolds me for singing too loud. Worth it.'],
    rain:['Wet drill-holes turn to grey soup. Splashes right up into your teeth.'],
    winter:['In winter I split firewood for Delphine’s stove to keep my shoulders loose.'],
    known:['That was smart work on Gordon’s bell business. You ought to hear it ring clear now!'],
    trouble:['My knuckles never heal before Monday morning starts again.','Someone took my spare drill-spoon off the stone pile. Found it later holding up a loose table leg at the inn.'],
    about:['Lucie laughs every time I spill water on the inn porch. I swear the bucket has a crook in the bail.','Lorenzo taught me how to read rock grain by the sound of a light tap.']
   }}
 ],
 jobs:[
  {id:'granite-bench.bell-crack',giver:'gordon',title:'The Dulled Bell of St. Jude',kind:'mystery',
   offer:'Somebody took a cold-chisel to my ridge boundary mark and deadened the hanging arch bell in the night. Check the split-boulder stop down the road for a dropped tool, show it to Lorenzo, and find who paid for the mischief.',
   ask:'Trace the sabotaged bell',
   steps:[
    {do:'find',at:'split-boulder-tally',x:0,z:0,label:'Inspect the notched cold-chisel',text:'Wedged beside the split boulder sits a short steel cold-chisel stamped with a crooked V, still dusted with fresh brass filings from a bell rim.',log:'Found a cold-chisel stamped V with brass filings beside the split boulder.'},
    {do:'ask',who:'granite-bench.lorenzo',text:'Lorenzo turns the chisel in his fingers. “Crooked V. That belongs to a Thornweir timber contractor’s man, Benoit, who used to work our pits before he fled debt into the south bush. Check the rocky hollow north of Monetville.”',log:'Lorenzo traced the chisel mark to Benoit, hiding in Hollow Rock Hideout.'},
    {do:'ask',who:'hollow-rock-fugitive.benoit',text:'Benoit lowers his oar slowly. “Alright, keep your voice down. A Thornweir buyer paid me ten dollars to spoil Fraser’s stone test so he could buy the bench cheap. I never wanted to break the bell, only quiet it. If you tell Fraser, I am finished. Offer the buyer’s name instead, or make him pay for the chapel rafters.”',log:'Benoit confessed a Thornweir buyer paid him to sabotage Gordon Fraser’s bell and stone mark.'},
    {do:'choose',text:'You hold the buyer’s chisel and Benoit’s confession. Expose the buyer and Benoit straight to Gordon Fraser for full quarry pay, or bargain quietly so the buyer pays for St. Jude’s unfinished chapel roof?',
     options:[
      {say:'Give Gordon Fraser both names and the chisel',end:'saboteur-exposed',then:[
       {do:'ask',who:'granite-bench.gordon',text:'Gordon’s jaw locks tight. “So that is whose finger was in my granite. Keep your coin and take two blocks of dressed stone with my thanks. That buyer will not show his face on this road again.”',log:'Exposed the sabotage to Gordon Fraser.'}
      ]},
      {say:'Tell Gordon only the buyer’s name and demand chapel roof timber',end:'chapel-funded',then:[
       {do:'ask',who:'granite-bench.paavo',text:'Paavo’s eyes crinkle. “A quiet settlement, and the contractor’s yard already promised forty rafters before dusk? St. Jude works in crooked ways. Take my best cordial and leather.”',log:'Used the leverage to get St. Jude’s chapel roof funded.'}
      ]}
     ]}
   ],
   reward:{gold:26,cordial:2,leather:2},after:'The hanging keystone rings clean across the ridge again, loud enough to rattle cups at the inn.',changes:{prop:'bell-rung'}},
  {id:'granite-bench.winter-freight',giver:'delphine',title:'Uncle Aristide’s Fiddle Walk',kind:'escort',
   offer:'My seventy-four-year-old uncle Aristide insists on walking east along the Thornweir road to Bouchard’s Three-Roof Farm to argue a fiddle tune with old Jean-Louis. Walk him there in one piece so I do not lose my mind.',
   ask:'Escort Aristide to Bouchard’s farm',
   steps:[
    {do:'escort',who:'granite-bench.aristide',to:'bouchard-homestead',log:'Escort Aristide Caron safely to Bouchard’s Three-Roof Farm.'}
   ],
   reward:{gold:20,tourtiere:2,bannock:2},after:'He made it all the way there without dropping his fiddle or insulting a horse? Bless you. Sit down and eat.'},
  {id:'granite-bench.wolves-at-the-pit',giver:'eino',title:'Wolves on the Shingle Ridge',kind:'hunt',
   offer:'Two bold timber wolves came right to my pasture rail at dusk and drove my bay yearling into the wire. Track them on the granite ridge northwest of the bench and drive them off for good.',
   ask:'Hunt the ridge wolves',
   steps:[
    {do:'hunt',animal:'wolf',n:2,x:-30200,z:1100,r:240,log:'Hunt two timber wolves stalking the ridge west of Granite Bench.'}
   ],
   reward:{gold:24,venison:2,grease:2},after:'The horses stood quiet all night. Here is your coin, and Delphine sent two jars of venison stew for your pack.'}
 ]
}

const chanterReach={
 id:'chanter-reach',size:'village',kind:'Portage & fishing village',on:'shore',
 name:'Chanter Reach',x:-34760,z:5020,yaw:1.96,r:52,
 text:'A crescent granite cove below the Big Cut where nets dry in the wind and a forty-foot freight scow, La Marie-Jeanne, rests high on cedar cribbing as the village hall and post office.',
 buildings:[
  {id:'store',type:'store',x:-14,z:-8,a:.25,name:'Pelletier Post & Trade',paint:0x6d4f3a,seed:31,open:true},
  {id:'boathouse',type:'boathouse',x:16,z:12,a:-.35,name:'Chanter Slip',paint:0x57483a,seed:32,open:true},
  {id:'netshed',type:'netshed',x:-18,z:12,a:.4,paint:0x5d5244,seed:33},
  {id:'smokehouse',type:'smokehouse',x:-26,z:-2,a:.6,paint:0x4e4338,seed:34},
  {id:'chapel',type:'chapel',x:18,z:-14,a:-.4,name:'Ste-Anne-du-Canal',paint:0xddd6c6,seed:35,open:true},
  {id:'sugarshack',type:'sugarshack',x:24,z:-28,a:-.25,paint:0x69513a,seed:36},
  {id:'cab1',type:'cabin',x:-24,z:-20,a:.45,paint:0x725943,seed:37},
  {id:'cab2',type:'cabin',x:-4,z:-24,a:0,paint:0x62503e,seed:38},
  {id:'cab3',type:'cabin',x:10,z:-26,a:-.2,paint:0x755d47,seed:39}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:20,to:[0,42]},
  {id:'scow',type:'bench',x:0,z:8,a:0},
  {type:'canoe',x:-8,z:18,a:.3},
  {type:'canoe',x:9,z:18,a:-.4},
  {type:'rowboat',x:14,z:20,a:.2},
  {type:'nets',x:-14,z:16,a:.3},
  {type:'fishrack',x:-22,z:8,a:.5},
  {type:'fire',x:-8,z:2,a:0},
  {type:'woodpile',x:22,z:-20,a:.2},
  {type:'woodpile',x:-20,z:-10,a:1.1},
  {type:'barrels',x:-10,z:-4,a:.2},
  {type:'crates',x:10,z:12,a:-.2},
  {type:'table',x:-6,z:6,a:.1},
  {type:'washing',x:-16,z:-16,a:.7},
  {type:'sign',x:4,z:18,a:0},
  {type:'lantern',x:-2,z:19,a:0},
  {type:'lantern',x:-12,z:-4,a:0},
  {type:'lantern',x:14,z:8,a:0},
  {type:'well',x:-8,z:-16,a:0},
  {type:'garden',x:4,z:-18,a:0},
  {type:'beehives',x:26,z:-20,a:-.3},
  {type:'stump',x:20,z:4,a:0},
  {type:'flag',x:-5,z:14,a:0}
 ],
 paths:[
  [0,-22,0,22,1.8],[-18,12,16,12,1.5],[-14,-8,18,-14,1.4],[-14,-8,0,8,1.3],
  [16,12,0,18,1.3],[-26,-2,-14,-8,1.1],[18,-14,24,-28,1.2],[-24,-20,-4,-24,1.1]
 ],
 beasts:[
  {kind:'dog',x:4,z:12,n:1},
  {kind:'duck',x:-10,z:22,n:4},
  {kind:'hen',x:2,z:-16,n:5},
  {kind:'cat',x:-14,z:-4,n:1}
 ],
 finds:[
  {id:'scow-locker',x:2,z:5,y:.8,label:'Open La Marie-Jeanne’s bow locker',text:'Tucked behind a coil of dry hemp sits an oilskin packet of ink and maple sugar.',give:{ink:1,sugar:2}},
  {id:'smoke-rafter',x:-24,z:1,y:.7,label:'Check the cold smoking rack',text:'Noémie left two strips of alder-smoked whitefish wrapped in birch bark for a hungry paddler.',give:{whitefish:2}},
  {id:'boatwright-pins',x:14,z:15,y:.6,label:'Sort the cedar offcuts',text:'Aldéric’s bench sweepings yield four straight maple pins and a lump of clean spruce gum.',give:{peg:4,gum:2}}
 ],
 people:[
  {id:'ovide',name:'Ovide Lavoie',sex:'m',age:53,trade:'freighter',looks:'weathered canvas slicker, broad river-boat hands, grey sideburns',temper:'steady',
   day:[[6,'jetty','checks lines'],[9,'jetty','loads freight'],[13,'cab2','eats'],[15,'scow','checks manifests'],[19,'jetty','watches water'],[22,'cab2']],
   home:'cab2',
   lines:{
    hello:['Tie off on the south cleat. The north piling moves two inches when a swell rolls down from the Cut.','Freight goes south by portage to Monetville and east by water across Nipissing. Been that way since before my knees creaked.','Watch the dark rock thirty yards off the point. She hides when the water is up and bites when it drops.'],
    again:['Wind is shifting east. Good for sailing west, miserable for rowing home.','Did you check the freight board inside La Marie-Jeanne? Solange keeps every parcel listed to the ounce.'],
    evening:['I walk the wharf once after supper to test every knot. Loose boat in the dark means a long swim at dawn.'],
    rain:['Rain lays the chop flat in the Cut. Best weather to pole a loaded scow if you have oilskins.'],
    winter:['In winter we drag freight over the ice with dogs and swear we will move to Kingston. Nobody ever goes.'],
    known:['You delivered that dispatch box straight and brought the receipt back dry. Name your berth anytime.'],
    trouble:['I have a wax-sealed tin dispatch box waiting for the east mail boat, and my own skiff has a cracked rib.','East wind pushes water out of the Cut until a loaded barge scrapes paint off her keel.'],
    about:['Aldéric hauled La Marie-Jeanne up onto cedar cribs after she sprang three planks in eighty-seven. Turned her into the best hall on the West Arm.','Rémi Tanguay comes roaring down from Boom Narrows in his cedar skiff like he owns both banks.']
   }},
  {id:'solange',name:'Solange Pelletier',sex:'f',age:48,trade:'postmistress',looks:'ink-dark apron, spectacles perched on her nose, brass post stamp on a chain',temper:'brisk',
   day:[[7,'store','sorts mail'],[9,'store','keeps'],[14,'scow','airs hall'],[16,'store','keeps'],[19,'scow','sets lamps'],[22,'store']],
   home:'store',
   trade:{sells:{food:3,grain:3,sugar:3,cloth:2,oil:3,ink:2,oatcakes:3,grunt:2},buys:{fish:5,furs:5,berries:4,maple:3,whitefish:4}},
   lines:{
    hello:['Letters go in the brass slot, parcels on the scales, and wet fish stay outside on the bench.','Saturday night there is a reel inside La Marie-Jeanne, provided Léopold finds fresh horsehair for his bow.','Pelletier Post and Trade. If a letter went to Noëlville by mistake, check back Thursday.'],
    again:['Do not lean wet elbows on my post blotter. It took me two weeks to get purple ink out of the last manifest.','Bring me good cloth or clean lamp oil and I will pay fair without haggling.'],
    evening:['I trim the three wicks in the scow hall before dark. Gives the cove a warm face from the water.'],
    rain:['A damp post office turns every gummed envelope into an argument.'],
    winter:['Winter mail comes on snowshoes from Veilwater. Half the envelopes arrive smelling of pine smoke and bacon.'],
    known:['The stove hood draws clean and the hall stays warm till midnight now. Take a seat up front Saturday.'],
    trouble:['The drafty stove-hood inside La Marie-Jeanne smokes out the dancers whenever the wind hits the bow. Needs fresh cloth curtains and lamp oil before Saturday.','Mathieu tracked perch scales across my counter twice this morning.'],
    about:['My husband used to haul mail to Sturgeon Falls before the Big Cut was blasted. Now boats come right to our wharf.','Rosalie Lavoie grows better turnips on carried marsh dirt than half the valley farms grow on clay.']
   }},
  {id:'mathieu',name:'Mathieu Desjardins',sex:'m',age:40,trade:'fisherman',looks:'tarred canvas bibs, scarred knuckles, dark curly hair under a knit toque',temper:'fiery',
   day:[[5,'jetty','lifts nets'],[9,'netshed','cleans catch'],[13,'cab1','eats'],[15,'netshed','tars twine'],[19,'scow','argues'],[22,'cab1']],
   home:'cab1',
   trade:{sells:{fish:5,whitefish:4,chowder:2,mapletrout:2},buys:{wood:4,cloth:3,oil:2}},
   lines:{
    hello:['Whitefish are running deep off the channel shelf. Take a smoked fillet before my sister sells them all to the freighters.','Somebody slit forty yards of my best linen gill-net below the Cut! A knife cut, clean as a butcher’s.','Do not step on the spread twine. Jeanne already gave me ten minutes of French over one torn mesh.'],
    again:['Seen a low grey punt sneaking round the southern reeds? Those skimmers took two fur bales too.','The garrison at Thornweir never paddles south of the weir. Too busy polishing their brass buttons.'],
    evening:['I hang my nets high at dusk so the mink and the thieves have to work for their supper.'],
    rain:['Fish bite fine in rain. Men just get sourer sitting in the stern.'],
    winter:['Through two feet of ice we still pull pickerel. Cold hands, sweet supper.'],
    known:['Those Cut skimmers will not show their ugly faces near our nets again. You earned every crown and a seat at our fire.'],
    trouble:['Four armed skimmers set up camp on a granite point below the Cut, robbing gill-nets and fur crates from every boat heading to Monetville.','Solange banned me from her post counter until I change out of my fish boots.'],
    about:['My sister Noémie smokes fish over green alder till the whole cove smells like Sunday morning.','Jeanne Mercier can knot a net faster in the dark than I can in noon sun.']
   }},
  {id:'alderic',name:'Aldéric Pilon',sex:'m',age:62,trade:'boatwright',looks:'wood-shavings in his beard, brass dividers in his pocket, cedar-stained hands',temper:'proud',
   day:[[7,'boathouse','planes cedar'],[11,'boathouse','steams ribs'],[13,'cab3','eats'],[15,'boathouse','caulks'],[19,'scow','inspects cribs'],[22,'cab3']],
   home:'cab3',
   trade:{sells:{wood:4,peg:6,gum:3,tools:2},buys:{maple:4,wood:5,gum:4}},
   lines:{
    hello:['Call La Marie-Jeanne a shed in front of me and I will show you how fast a sixty-two-year-old swings a caulking mallet.','White cedar for the strakes, white oak for the ribs, and pine pitch boiled with tallow for the seams.','Every boat on this reach carries my chisel mark under the bow seat. Even the ones that beat me to port.'],
    again:['Mind the steam box. Boiling cedar smells sweeter than church incense and burns twice as fast.','Rémi’s skiff up at Boom Narrows? Built her light for speed. Told him not to hit rocks; he hits them anyway.'],
    evening:['I sweep cedar curls into a sack at dusk. Makes fine kindling for the chapel stove.'],
    rain:['Good day to bend ribs inside the shed. Damp air keeps the wood willing.'],
    winter:['I build three skiffs every winter while the lake sleeps. By ice-out they are spoken for.'],
    known:['You respect a straight keel. Come by the slip whenever your planking needs pine pitch.'],
    trouble:['A visitor from North Bay walked past La Marie-Jeanne and asked why we put a roof on a horse-trough. Nearly threw him in the cove.','Hard maple for stems is getting scarce near the shore; have to fetch it back from the ridges now.'],
    about:['Ovide has sailed forty thousand miles of narrow rock without sinking a cargo. Well, except La Marie-Jeanne, and she sank polite, right beside my rollers.','Henri Dagenais still knows how to stitch birchbark tight enough to hold tea.']
   }},
  {id:'jeanne',name:'Jeanne Mercier',sex:'f',age:56,trade:'net-mender',looks:'wooden netting shuttle dancing in her fingers, grey shawl, dry smile',temper:'dry',
   day:[[7,'netshed','mends mesh'],[11,'jetty','checks reels'],[13,'cab1','eats'],[15,'netshed','knots twine'],[19,'scow','knits'],[22,'cab1']],
   home:'cab1',
   lines:{
    hello:['Keep your boots off the lead-line. A tangled net takes three hours of patience and I only brought two today.','Loons dive right through my mesh after suckers and look insulted when I shout at them.','Cotton twine rots if you leave it bunched wet. Hang it high in the breeze or buy new mesh every month.'],
    again:['Mathieu rips them, I sew them. Been the same bargain for twenty years.','Watch the shuttle, not my tongue, if you want to learn a proper sheet-bend.'],
    evening:['My eyes give out by eight in autumn. After that I knit mittens by feel.'],
    rain:['I move my stool inside the shed door and listen to the drops drum on the cedar shakes.'],
    winter:['Winter is when we knit brand-new trap nets from scratch. Half a mile of knots before April.'],
    known:['You cleared those thieves off the point. My fingers thank you; knife cuts are twice as slow to mend as pike tears.'],
    trouble:['Those skimmers below the Cut slashed Mathieu’s best whitefish net straight across the floats. Waste of good linen.','A cormorant sat on my drying reel all morning and refused to move until I threw an old boot.'],
    about:['My cousins live near the Douglas and Purcell lots up toward North Monetville. Fine granite country if you like moving rocks before you plant oats.','Fiona buys clean furs, and never cheats a widow on the grade.']
   }},
  {id:'fiona',name:'Fiona Campbell',sex:'f',age:33,trade:'fur-buyer',looks:'tartan wool jacket, brass spring-scale in her coat, keen blue eyes',temper:'sharp',
   day:[[7,'store','checks scales'],[10,'jetty','meets canoes'],[13,'store','grades pelts'],[16,'scow','packs bales'],[19,'store','writes'],[22,'cab2']],
   home:'cab2',
   trade:{sells:{furs:3,leather:3,moosehide:2,hide:3},buys:{furs:6,pelt:5,hide:5,moosehide:3,bearskin:2}},
   lines:{
    hello:['Show me the leather side first. Any trapper can brush the guard-hairs; the scraping tells the truth.','Prime winter beaver and dark mink get top silver here. Summer-singed pelts go to the mattress makers.','Hold your bundle dry. Mildew takes half the price off a bale before I even lift the scale.'],
    again:['Bring me a wolf pelt from the ridges or clean moose hide and I will pay coin on the spot.','Cedar Point trappers sent down six decent mink yesterday, though one still had a burr in its ear.'],
    evening:['I lock the fur bales in the dry loft at dusk. Moths and skunks both have expensive tastes.'],
    rain:['Damp air ruins a fur bale faster than bad traps. Keep oilskin tied tight over your pack.'],
    winter:['Winter is my harvest. Sledges come up from the French River loaded high with prime pelts.'],
    known:['You know quality when you hold it. Come to me first if you take a clean bear skin in the bush.'],
    trouble:['Two bales of my spring muskrat vanished from Mathieu’s landing the night those Cut skimmers came through.','Trappers keep leaving tallow on the flanks and arguing with my brass scale.'],
    about:['The two fellows out at Cedar Point know every mink run on the West Arm, even if they bicker like magpies.','Shanty Bay Portage Guides run my heavy bales south to Monetville without dropping one in the mud.']
   }},
  {id:'leopold',name:'Léopold Fortin',sex:'m',age:46,trade:'sugar-maker & fiddler',looks:'maple-syrup stain on his cuff, fiddle case slung over his back, merry eyes',temper:'cheerful',
   day:[[7,'sugarshack','stacks wood'],[11,'sugarshack','cleans pans'],[13,'cab3','eats'],[15,'scow','tunes fiddle'],[19,'scow','plays reels'],[22,'cab3']],
   home:'cab3',
   trade:{sells:{sugar:4,maple:3,sprucebeer:3},buys:{wood:5,berries:4}},
   lines:{
    hello:['Up on the rise behind the chapel I have ninety hard maples. In April the whole cove smells like butter and smoke.','Come back Saturday after dark! When twenty boots stomp inside La Marie-Jeanne, she rocks on her cribs like she is still afloat.','Careful with that fiddle bow; half the horsehair snapped in yesterday’s lake fog.'],
    again:['Still humming the reel? Good tune sticks to your ribs better than pea soup.','My maple sugar cakes travel clean in a pocket. Sweetens cold water on a long portage.'],
    evening:['I try new jigs on the scow deck at twilight. The ducks quack along when I hit a flat note.'],
    rain:['Rain ruins fiddle glue and waters down sap buckets. Only good for the turnips.'],
    winter:['By late March we break trail to the sugarshack on snowshoes and boil night and day till the buckets run dry.'],
    known:['Next Saturday I am calling a reel in your name! Hope your boots have stout heels.'],
    trouble:['My best bow-hair snapped right before the Saturday dance, and Aristide Caron still accuses me of taking his rosin.','A red squirrel chewed through my sugar-house shutter and drank half a pan of syrup. Walked sideways for two days.'],
    about:['Aristide up at Granite Bench plays a fine reel when his joints warm up, though he still argues over the third bar of La Bastringue.','Sam Fraser soldered my evaporator pan so clean it has not leaked a drop in three springs.']
   }},
  {id:'noemie',name:'Noémie Desjardins',sex:'f',age:22,trade:'smoke-house keeper',looks:'alder smoke in her braids, rolled wool sleeves, quick practical hands',temper:'practical',
   day:[[6,'smokehouse','lights alder'],[9,'smokehouse','hangs fish'],[13,'cab1','eats'],[15,'smokehouse','checks fire'],[19,'jetty','washes trays'],[22,'cab1']],
   home:'cab1',
   lines:{
    hello:['Green alder and a slow coal. Pine wood turns good whitefish bitter as quinine.','Keep the smokehouse latch hooked when you step out. The local raccoons learned how to lift a wooden bar last autumn.','Want fish that keeps two weeks in a saddlebag? Dry-salted and smoked twelve hours right here.'],
    again:['I smell like an old campfire even in church on Sunday. Father never minds when I bring him a trout.','Mathieu brings them in faster than I can split them when the north wind blows.'],
    evening:['I bank the alder chips low at sunset so the smoke creeps slow till dawn.'],
    rain:['Wet weather holds the smoke down inside the crib. Best flavour of the month.'],
    winter:['We smoke half the autumn catch so nobody starves when the ice stays thin in December.'],
    known:['Mathieu finally slept through the night after you chased those skimmers off. Take a warm fillet for the trail.'],
    trouble:['A fat masked raccoon figured out my smokehouse latch again and carried off three salted herring in its teeth.','Running low on dry salt barrels because the freight scow waited out Tuesday’s blow.'],
    about:['My brother Mathieu shouts loud, but he has the softest heart on the cove. He still feeds three stray ducks off his transom.','Rosalie taught me how to cure trout brine so it tastes of the lake, not the salt mine.']
   }},
  {id:'henri_d',name:'Henri Dagenais',sex:'m',age:67,trade:'retired voyageur guide',looks:'silver braid tucked into his collar, scarred canoe paddle used as a staff, quiet eyes',temper:'reflective',
   day:[[7,'jetty','watches mist'],[10,'boathouse','talks canoes'],[13,'cab2','eats'],[15,'scow','mends paddles'],[19,'jetty','sits'],[22,'cab2']],
   home:'cab2',
   lines:{
    hello:['Sit a moment. The Big Cut made it easy for steamboats, but the old carries taught a man where the granite lies.','Two ninety-pound pieces on a tumpline and a steady trot over the rock. That was a morning’s work before breakfast.','Keep your paddle blade vertical and your mouth shut in fast water.'],
    again:['Still exploring the channels? Keep an eye on the cedar trunks at the old landings. Two racers left copper tubes there back in eighty-nine.','Young Marcel complains about a half-mile carry. I let him complain; his shoulders will learn.'],
    evening:['At dusk you can still hear where the water drops out toward the French River if the wind dies.'],
    rain:['Birchbark sings in the rain. Cedar skiffs only drum.'],
    winter:['When the channels freeze I carve ash paddles by the hearth. Five days to balance one blade right.'],
    known:['You travel light and pay attention. You would have kept up with the brigades.'],
    trouble:['Folks forget the shallow ledges south of Shanty Bay now that the Cut is blasted. Three skiffs tore their bottoms last summer.','My hands stiffen in the damp, so Aldéric helps me heat the pine pitch now.'],
    about:['In eighty-nine two Montreal clerks bet twenty silver crowns on a four-portage canoe race from Amateewakea to Shanty Bay. Left copper message tubes wired to cedars all along the route.','Keep well clear of Dokis land to the southeast and French River reserve down south. Those waters belong to their people.']
   }},
  {id:'marcel',name:'Marcel Aubin',sex:'m',age:27,trade:'portage runner',looks:'canvas tump-pack by his heel, mud on his gaiters, restless energy',temper:'restless',
   day:[[6,'store','packs mail'],[9,'jetty','loads canoe'],[13,'scow','eats'],[15,'store','sorts parcels'],[19,'scow','plays cards'],[22,'cab3']],
   home:'cab3',
   lines:{
    hello:['Going south toward Noëlville? Carry high boots; the alder swale after Monetville is shin-deep in black mud.','Sixty pounds of flour, twelve letters, and a box of corset stays for a storekeeper’s wife. All in one pack.','Do not slow down in the spruce hollows or the mosquitoes carry you off by the ears.'],
    again:['Back from the south carry? Tell me if the creek footlog held or if I am wading tomorrow.','Henri says I complain too much. Henri does not carry iron frying pans up granite ledges anymore.'],
    evening:['Best thing about finishing a twelve-mile run is pulling off wet socks by Solange’s stove.'],
    rain:['Wet tump-strap cuts into your forehead like dull rope. Still beats waiting till Thursday.'],
    winter:['Snowshoes turn every bog into a highway. I make Noëlville an hour faster in January.'],
    known:['You cover ground fast. Ever want a partner on the French River trail, give a shout.'],
    trouble:['The blackflies in the south swales are thick enough to chew.','Heard a family with a busted wagon wheel is stuck up on the Veilwater road trying to reach Noëlville before autumn.'],
    about:['The McBride family up near West Reach bought a lot near Noëlville sight unseen. Hope they brought a stout crowbar for the boulders.','Shanty Bay Portage Guides down the shore know every dry rock between here and the river.']
   }},
  {id:'rosalie',name:'Rosalie Lavoie',sex:'f',age:44,trade:'gardener & baker',looks:'earth on her apron hem, woven market basket, bright warm eyes',temper:'warm',
   day:[[6,'cab2','bakes'],[9,'cab2','weeds garden'],[13,'cab2','serves dinner'],[16,'store','brings loaves'],[19,'scow','chats'],[22,'cab2']],
   home:'cab2',
   trade:{sells:{bannock:4,tourtiere:2,berries:4,pemmican:2},buys:{grain:4,meat:4,sugar:3}},
   lines:{
    hello:['Every spadeful of earth in my garden came up from the marsh in willow baskets. So please do not let your boots wander into my peas.','Ovide brings home fish; I turn them into chowder and keep the crows off my turnips.','Take a warm loaf for the boat. Cold lake air makes a hungry belly twice as loud.'],
    again:['Those black crows sat on my scarecrow’s hat and ate two rows of sweet peas while I fetched water.','Fresh blueberries are ripening on the burnt ridges west of here.'],
    evening:['Garden smells sweetest after sundown when the granite gives back its warmth.'],
    rain:['Rain saves me hauling twenty buckets from the well. I never complain at a gentle shower.'],
    winter:['Root cellar holds cabbages, turnips, and jarred berries till May if the frost stays outside the door.'],
    known:['Ovide told me how steady you handled his mail box. Here, take a wedge of hot pie for the road.'],
    trouble:['Crows pulled up every second pea shoot this morning. Sam made me a tin windmill to scare them and they perched on it.','Ovide refuses to admit his bad knee hurts when he hauls wet freight crates.'],
    about:['Solange keeps the whole village organised from behind one counter. Without her we would forget what Tuesday it is.','Noémie is the best fish-smoker on Nipissing, even if she chases raccoons with a broom at two in the morning.']
   }},
  {id:'sam',name:'Sam Fraser',sex:'m',age:31,trade:'tinsmith',looks:'tin snips stuck in his pocket, bright solder drops on his boots, wry grin',temper:'witty',
   day:[[7,'boathouse','solders tin'],[11,'scow','checks stove'],[13,'cab3','eats'],[15,'boathouse','shapes pails'],[19,'scow','jokes'],[22,'cab3']],
   home:'cab3',
   lines:{
    hello:['Leaky kettle, busted lantern, crooked stovepipe? Hand it over; tin forgives faster than granite.','I soldered the chimney hood on La Marie-Jeanne out of six biscuit tins and a prayer. Still draws in a gale.','My uncle Gordon at Granite Bench thinks I wasted my life on light metal. Wait till he tries carrying a granite teapot.'],
    again:['Need a patched mug or a tin whistle? I made a windmill for Rosalie’s crows and they held a town meeting on it.','Solder runs clean when you scrape the grease off first. Same rule works for gossip.'],
    evening:['I hammer out lantern reflectors by firelight. Brighter than store-bought and half the price.'],
    rain:['Rain finds every pinhole in a roof and sends three neighbours straight to my door before breakfast.'],
    winter:['Every camp stove on the arm burns through its elbow pipe by January. Keeps me in bacon all winter.'],
    known:['Solange’s new stove curtains fit my tin hood like they were born together. Good work.'],
    trouble:['Uncle Gordon wrote me a two-page letter because I joked his hanging arch bell sounded like a cowbell.','Half my solder tin went into patching Aldéric’s steam box before he noticed the hole was in the lid.'],
    about:['Gordon Fraser up at Granite Bench is the finest stubborn Scotsman on the lake. Do not tell him I said finest.','The travelling tin-peddler on the Veil-Thorn road sells cheap soldered pails that split on the first boil. Keeps me busy fixing them.']
   }}
 ],
 jobs:[
  {id:'chanter-reach.cut-poachers',giver:'mathieu',title:'The Cut Skimmers',kind:'bandits',
   offer:'Four armed skimmers have been slashing gill-nets and lifting fur bales below the Big Cut. Check my rifled crate on the shore below the wharf, then drive them off the rocky point south of the Cut.',
   ask:'Drive off the Cut skimmers',
   steps:[
    {do:'find',at:'chanter-reach',x:-16,z:14,label:'Inspect the rifled fur crate',text:'The lid is pried off with a boat-hook, leaving a scrap of tarred sailcloth and boot-tracks heading down the south shore toward the rocky point.',log:'Found tarred sailcloth and tracks leading south of the Big Cut.'},
    {do:'clear',x:-35100,z:5620,n:4,grade:2,who:'the Cut skimmers',log:'Drive off the four armed skimmers camped on the rocky point south of Chanter Reach.'}
   ],
   reward:{gold:28,whitefish:4,shot:12},after:'That will teach them to bring knives near our nets. The whole cove owes you a hot plate of chowder.',changes:{prop:'buoy-lit'}},
  {id:'chanter-reach.scow-stove',giver:'solange',title:'Curtains for La Marie-Jeanne',kind:'delivery',
   offer:'Saturday’s dance inside La Marie-Jeanne will be smoked right out onto the grass unless I hang fresh cloth drafts around the stove hood and fill the hall lamps. Bring me two cloth and two beacon oil.',
   ask:'Bring cloth and oil for the scow hall',
   steps:[
    {do:'bring',good:'cloth',n:2,to:'chanter-reach.solange',text:'Solange holds the linen up to the light. “Good tight weave. That will stop the north draught cold.”',log:'Delivered two cloth to Solange Pelletier.'},
    {do:'bring',good:'oil',n:2,to:'chanter-reach.solange',text:'“And clear lamp oil too. Now Léopold can see his strings without squinting.”',log:'Delivered two beacon oil to Solange Pelletier.'}
   ],
   reward:{gold:16,oatcakes:3},after:'La Marie-Jeanne is bright, warm, and ready for Saturday’s reels. Step in anytime the lamps are lit.'},
  {id:'chanter-reach.french-river-mail',giver:'ovide',title:'The East Mail Dispatch',kind:'delivery',
   offer:'My skiff sprang a rib, and this wax-sealed tin dispatch box from the French River portages has to reach Pike’s Narrows across West Bay in Region B before the packet leaves. Carry it east across the border and bring back the tally.',
   ask:'Carry the dispatch box to Pike’s Narrows',
   steps:[
    {do:'carry',parcel:'a wax-sealed tin dispatch box',to:'pikes-narrows',text:'You hand Ovide’s wax-sealed dispatch box over at Pike’s Narrows across the West Bay border and pocket the stamped return receipt.',log:'Delivered the dispatch box to Pike’s Narrows in Region B.'},
    {do:'ask',who:'chanter-reach.ovide',text:'Ovide checks the wax stamp on your receipt and nods once. “Dry and on time. Not a corner dented. That is proper freighting.”',log:'Returned the east mail receipt to Ovide Lavoie.'}
   ],
   reward:{gold:30,pemmican:2,sprucebeer:2},after:'East and west stay joined as long as good boats run between Chanter Reach and Pike’s Narrows.'}
 ]
}

export default [boomNarrows,graniteBench,chanterReach]
