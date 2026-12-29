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


// ---- 7 Clusters ------------------------------------------------------------

const kestrelFerry={
 id:'kestrel-ferry',size:'cluster',kind:'Cable ferry landing',on:'shore',
 name:'Kestrel Cable Ferry',x:-31700,z:2260,yaw:0,r:30,
 text:'A hand-cranked wire-rope scow crosses the West Arm narrows here whenever the wind drops enough for Hector to turn the drum.',
 buildings:[
  {id:'house',type:'cabin',x:-10,z:-8,a:.15,name:'Roy Cabin',paint:0x6b513c,seed:41,open:true},
  {id:'shed',type:'hut',x:8,z:-4,a:-.2,name:'Waiting Shed',paint:0x76624d,seed:42,open:true},
  {id:'winch',type:'boathouse',x:12,z:8,a:-.3,name:'Cable House',paint:0x57483a,seed:43}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:18,to:[0,36]},
  {id:'cable',type:'stump',x:4,z:14,a:0},
  {type:'raft',x:-6,z:16,a:.1},
  {type:'bench',x:6,z:2,a:0},
  {type:'kettle',x:-4,z:4,a:0},
  {type:'woodpile',x:-14,z:-2,a:.8},
  {type:'sign',x:-3,z:15,a:0},
  {type:'lantern',x:2,z:16,a:0},
  {type:'barrels',x:12,z:2,a:.3}
 ],
 paths:[[0,-10,0,20,1.5],[-10,-8,0,4,1.2],[8,-4,0,4,1.2],[12,8,4,14,1.1]],
 beasts:[{kind:'dog',x:-6,z:0,n:1},{kind:'hen',x:-12,z:-12,n:3}],
 finds:[
  {id:'toll-jar',x:8,z:-1,y:.7,label:'Peek behind the waiting bench',text:'A chipped stoneware jar holds ferry change and a dry stick of maple sugar.',give:{gold:3,sugar:1}}
 ],
 people:[
  {id:'hector',name:'Hector Roy',sex:'m',age:56,trade:'ferryman',looks:'thick leather gloves, grey walrus moustache, shoulder leaned forward from years on the crank',temper:'dry',
   day:[[6,'cable','greases wire'],[9,'jetty','cranks ferry'],[13,'house','eats'],[15,'jetty','watches channel'],[19,'cable','locks drum'],[22,'house']],
   home:'house',
   lines:{
    hello:['Five cents a boot, fifteen for a horse, and double if your horse kicks my gunwale.','Stand back from the guide-sheave. Wire rope takes a thumb faster than a snapping turtle.','Quiet channel today. Half the time the west wind blows straight down my wire like a fiddle bow.'],
    again:['Still waiting on a ride? My cable is down to three good strands; I am not taking a heavy ox-cart till it is mended.','Everything that floats past the narrows at night leaves a wake against my scow. I hear plenty.'],
    evening:['I pin the drum at sundown. If you shout from the far shore after nine, bring a blanket.'],
    rain:['Wet hemp slips, wet wire bites. I wear double cowhide till the sun comes back.'],
    winter:['When the ice thickens to ten inches I haul the scow up and charge nothing for walking. Nobody thanks me anyway.'],
    known:['New wire pulls smooth as melted lard. Cross anytime on the house.'],
    trouble:['Three strands parted on the main winding cable Tuesday. One more loaded wagon and we all swim to Veilwater.','A patched cedar skiff slid right under my wire after midnight last week with wrapped oars and no lantern.'],
    about:['My sister Odette sells hot pea soup to anyone stuck waiting on the wind. Half the time I think she prays for gales.','Simone up at Boom Narrows sends her mail through here when the big tug is down.']
   }},
  {id:'odette',name:'Odette Roy',sex:'f',age:52,trade:'soup seller',looks:'copper ladle hooked on her apron string, braided silver hair, amused eyes',temper:'warm',
   day:[[6,'house','boils soup'],[9,'shed','serves soup'],[14,'house','bakes'],[16,'shed','serves'],[20,'house','tidies'],[22,'house']],
   home:'house',
   trade:{sells:{peasoup:4,bannock:4,sprucebeer:2},buys:{grain:4,meat:4,fish:4}},
   lines:{
    hello:['Bowl of yellow pea soup while you wait on the wind? Only two cents, and the spoon stays with me.','Hector curses a headwind; I put another pot on the hearth. Somebody in this family has to make a living.','Sit inside the waiting shed if the spray rises. There is a clean bench and no draught from the east.'],
    again:['Hunger makes every crossing feel twice as wide. Have a piece of warm bannock.','Tell young Martin to wash the tallow off his wrists before he touches my bread cloth.'],
    evening:['I bank the kettle at dusk and save the crust for the terrier.'],
    rain:['A wet crossing sells twice as much soup. Do not tell Hector I smile at grey clouds.'],
    winter:['In winter teamsters stop just for hot broth before hitting the ice road.'],
    known:['You saved Hector’s winch and my winter trade. Bowl is free whenever you land here.'],
    trouble:['Martin dripped axle tallow straight into my basket of dry peas yesterday.','That drover Bernier has been sitting on my bench for two days claiming his steer is afraid of water.'],
    about:['Hector knows every boat on the West Arm by the squeak of its oarlocks.','Brigid at Boom Narrows makes good soup, though mine has twice the salt pork.']
   }},
  {id:'bernier',name:'Wilfrid Bernier',sex:'m',age:44,trade:'cattle drover',looks:'mud-caked leggings, ash driving stick, weary droop to his hat',temper:'grumpy',
   day:[[7,'shed','waits'],[11,'jetty','checks wind'],[13,'shed','eats soup'],[16,'jetty','argues'],[20,'shed','naps'],[22,'shed']],
   home:'shed',
   lines:{
    hello:['Two days waiting on a cable! My steer is eating three dollars’ worth of borrowed hay while Hector stares at wire.','Never try to drive a red bull-calf across a narrow channel. They smell wet planks and turn to granite.','If you are heading to Thornweir, tell the butcher Wilfrid Bernier is still alive and still dry.'],
    again:['Odette’s soup is the only thing keeping me from swimming the beast over by his horns.','Look at that water. Flat as a plate, and still Hector says the strand is too thin.'],
    evening:['Sleeping on a waiting-shed bench teaches a man which ribs are sharpest.'],
    rain:['Rain runs straight down my collar and pools in my left boot. Grand trip.'],
    winter:['Next year I drive my cattle over the February ice and keep both feet off ferries.'],
    known:['At last the drum turns! If that steer jumps off mid-channel I am buying a pig farm.'],
    trouble:['Hector refuses to take my beast across until somebody fixes that frayed cable.','My dog ran off chasing a muskrat an hour ago and came back smelling of bog mud.'],
    about:['The Bouchards east of Thornweir raise calmer oxen than this stubborn red calf.','Hector is right not to sink us, though I will never say so while he is holding the crank.']
   }},
  {id:'martin',name:'Martin Roy',sex:'m',age:17,trade:'ferry boy',looks:'tallow smears on both elbows, oversized wool cap, quick grin',temper:'cheeky',
   day:[[6,'winch','melts tallow'],[9,'cable','greases sheaves'],[13,'house','eats'],[15,'jetty','coils line'],[19,'shed','whittles'],[22,'house']],
   home:'house',
   lines:{
    hello:['Do not touch the pulley wheel unless you like sheep-tallow on your knuckles.','Uncle Hector lets me steer the return run when there is only mail aboard and no drovers shouting.','Watch the kingfisher on the far piling. Hits the water straight as a plumb-bob.'],
    again:['Aunt Odette caught me wiping grease on a dishrag. I am banned from the pantry till Sunday.','Want to hear how fast the wire sings when a big gust hits from Amateewakea?'],
    evening:['I grease the drum before dark so the morning dew does not bite the iron.'],
    rain:['Tallow washes off in a downpour and makes the deck slick as a greased pig.'],
    winter:['I shovel the slipway every morning in winter so the sledges do not tip into the bank.'],
    known:['That new cable hums proper! Uncle Hector even let me tighten the turnbuckle.'],
    trouble:['Dropped a brand-new wrench off the end of the pier into twelve feet of water. Nobody tell Hector.','Bernier’s red steer ate the corner of my wool scarf while I was tying the bowline.'],
    about:['Rémi Tanguay waves every time he flashes past in his cedar skiff. Says he will teach me to race next summer.','Over on Ochre Ledge you can see a city man standing in front of an easel swearing at horseflies.']
   }}
 ],
 jobs:[
  {id:'kestrel-ferry.frayed-cable',giver:'hector',title:'Three Strands Left',kind:'build',
   offer:'My main winding cable is down to three rusted strands and the wooden drum cheeks are split. Bring me two steel billets for new shackles and help me pin the winch frame so I can move Bernier’s stubborn steer off my pier.',
   ask:'Rebuild the ferry winch',
   steps:[
    {do:'bring',good:'bar',n:2,to:'kestrel-ferry.hector',text:'Hector weighs the steel billets in both hands. “Solid stuff. That will splice a shackle that holds a whole team of oxen.”',log:'Delivered two steel billets to Hector Roy.'},
    {do:'mend',good:{wood:3,peg:3},at:'kestrel-ferry',x:4,z:14,label:'Mend the ferry cable winch',text:'You drive fresh pins through the split drum cheeks and heave the spliced wire tight. The ferry glides straight out into the channel without a groan.',log:'Rebuilt Kestrel Ferry’s cable winch.'}
   ],
   reward:{gold:20,peasoup:3},after:'She pulls smooth as silk again, and Wilfrid Bernier finally stopped glaring at my scow.',changes:{prop:'cable-new'}}
 ]
}

const stRochsFolly={
 id:'st-rochs-folly',size:'cluster',kind:'Roadside parish',on:'road',
 name:'St. Roch’s Clearing',x:-25837,z:-723,yaw:.19,r:30,
 text:'A clapboard church built for three hundred loggers the winter before the timber camp moved twenty miles north. Six people sit in the front row on Sundays while dry hay fills the back pews.',
 buildings:[
  {id:'chapel',type:'chapel',x:0,z:-8,a:0,name:'St. Roch-des-Pins',paint:0xe0d8c7,seed:44,open:true},
  {id:'presbytery',type:'cabin',x:-14,z:2,a:.35,name:'Sexton’s Cabin',paint:0x6b5642,seed:45,open:true},
  {id:'stable',type:'stable',x:14,z:-2,a:-.4,name:'Horse Shed',paint:0x764332,seed:46}
 ],
 props:[
  {id:'porch',type:'bench',x:0,z:2,a:0},
  {type:'sign',x:4,z:16,a:0},
  {type:'hitch',x:10,z:10,a:.2},
  {type:'woodpile',x:-16,z:-6,a:.4},
  {type:'barrels',x:-8,z:6,a:0},
  {type:'cart',x:16,z:8,a:-.5},
  {type:'well',x:-6,z:10,a:0},
  {type:'lantern',x:2,z:4,a:0},
  {type:'fence',x:-10,z:16,a:0}
 ],
 paths:[[0,-6,0,38,1.8],[-14,2,0,4,1.2],[14,-2,0,8,1.2]],
 beasts:[{kind:'horse',x:16,z:12,n:1},{kind:'hen',x:-10,z:-2,n:4}],
 finds:[
  {id:'hymnal-box',x:-12,z:6,y:.6,label:'Check the choir crate',text:'Inside a cedar choir crate sits an unused bottle of iron-gall ink and a clean linen altar cloth.',give:{ink:1,cloth:1}}
 ],
 people:[
  {id:'clement',name:'Clément Ouellet',sex:'m',age:63,trade:'sexton',looks:'patched black waistcoat, hammer tucked in his belt, earnest pale eyes',temper:'stubborn',
   day:[[6,'chapel','opens shutters'],[9,'porch','patches steps'],[13,'presbytery','eats'],[15,'chapel','sweeps nave'],[19,'porch','sits'],[22,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Mind the third pew from the back. My brother Barnabé stacked June timothy there while my back was turned.','Three hundred seats we framed in eighty-four, and the timber boss moved camp before the steeple paint dried. Still a proper house of God.','If you have dry boards and patience, we can keep the rain off the harmonium one more year.'],
    again:['Barnabé says tear down the back thirty feet for a hay-barn. I told him he can sleep in the rain first.','Miss Tremblay comes every second week to pump the little organ. Plays loud enough to fill every empty bench.'],
    evening:['When the red sun hits the west panes, you forget nobody is sitting in the back twenty rows.'],
    rain:['Three buckets under the north valley flashing, and a fourth right over the bass pedals.'],
    winter:['We heat only the first four rows with a box stove and hang wool blankets behind the fifth.'],
    known:['Whatever you choose with that timber, at least somebody finally picked up a hammer instead of arguing.'],
    trouble:['A bundle of good flashing tin fell off the freight sledge somewhere near the road east, and we need four straight timbers to shore up the roof valley.','Barnabé keeps smuggling hay bales through the vestry door at twilight.'],
    about:['My cousin Simone runs the store out at Boom Narrows. She says I am too stubborn to give up a roof; runs in the Ouellet blood.','Clara MacLeod over at Granite Bench laughs kindly at our big nave, then borrows our extra benches for her school picnic.']
   }},
  {id:'barnabe',name:'Barnabé Ouellet',sex:'m',age:59,trade:'farmer',looks:'hay stalks in his suspender buckles, weathered straw hat, wry squint',temper:'practical',
   day:[[6,'stable','feeds mare'],[9,'stable','forks hay'],[13,'presbytery','eats'],[15,'porch','argues'],[19,'stable','checks harness'],[22,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Look at that roof: sixty feet long for six parishioners! My hay needed a dry floor and the Lord had forty feet to spare.','Clément thinks another camp of three hundred men will march back out of the spruce tomorrow. I prefer oats in the manger.','Good road outside, though the teamsters slow down just to count how many windows we have for one stove.'],
    again:['If you bring four good timbers, hand them to me and I will build a proper hay-crib out back so my clover leaves the pews alone.','Clément still owes me twelve dollars for the ridge tin from eighty-five. He pays me in sermons.'],
    evening:['I fork down two armfuls for the mare and listen to Clément hammering shingles in the dark.'],
    rain:['My hay stays bone-dry behind row ten. Best barn on the West Reach road, just do not call it that inside earshot.'],
    winter:['In winter half the squirrels in Nipissing attend Sunday service in our hayloft.'],
    known:['A proper hay-crib out back and peace in the family at last. Well, till Sunday anyway.'],
    trouble:['Clément dragged three of my best timothy bales back out into the drizzle yesterday out of pure principle.','The horse-shed sill is rotting because every cent goes into church shingles.'],
    about:['Old Jean-Louis Bouchard on the south road had the sense to build his barn first and his porch second.','McBride’s wagon family stopped down the road yesterday with a cracked wheel. Nice folk, terrible luck.']
   }},
  {id:'eugenie',name:'Eugénie Tremblay',sex:'f',age:38,trade:'visiting organist',looks:'black wool cape, rolled music sheets tied with red ribbon, brisk posture',temper:'spirited',
   day:[[7,'presbytery','drinks tea'],[9,'chapel','practices'],[13,'porch','eats lunch'],[15,'chapel','tunes reeds'],[19,'chapel','plays hymns'],[22,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Pump both pedals steady or the B-flat reed wheezes like an asthmatic goat.','People laugh at a cathedral in the pine bush until they hear a full hymn echo off sixty feet of bare spruce walls.','Mind the tin pail beside the bench; it catches the drip right on the treble clef.'],
    again:['I brought an umbrella to rehearsal Tuesday. Clément looked mortified and Barnabé offered to hold it for a dime.','Nothing clears the mind like Bach played at full bellows with a red squirrel listening from the rafter.'],
    evening:['Twilight through tall windows turns plain pine boards to honey. Best hour to play.'],
    rain:['Rain on a tin roof keeps better time than half my choir.'],
    winter:['I wear fingerless wool mittens to play in January. Makes the trills heroic.'],
    known:['Listen to that harmonium breathe dry air! Not one bucket on the pedals today.'],
    trouble:['The roof leak drips straight onto the ivory keys whenever the wind shifts northwest.','Clément and Barnabé argue over the roof nails so loud I have to pull out every stop just to drown them out.'],
    about:['I travel between Veilwater, Granite Bench, and here in my pony trap. Never a dull mile on the granite road.','Léopold down at Chanter Reach plays fine country reels, though he refuses to learn four-part harmony.']
   }},
  {id:'philemon',name:'Philémon Gauthier',sex:'m',age:71,trade:'retired teamster',looks:'knotted maple walking stick, thick spectacles, quiet chuckle',temper:'mild',
   day:[[8,'porch','sits in sun'],[12,'presbytery','eats'],[14,'porch','watches road'],[18,'chapel','rests'],[21,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Sit down on the porch rail. Best free theatre on the Veilwater road is watching two Ouellet brothers disagree over a nail.','I hauled the main sill beams for this church in eighty-four with four grey Percherons. Took six days through hub-deep mud.','Nobody hurries past St. Roch’s without looking twice at the steeple.'],
    again:['Counted three wagons and one wandering cow since noon. Busy Tuesday.','Eugénie plays sweet enough to make Barnabé forget he is angry about his hay.'],
    evening:['I watch the road dust turn gold at sunset and thank my knees I no longer climb onto wagon boxes.'],
    rain:['Sitting under a wide porch listening to rain beat the road is an old man’s wages.'],
    winter:['In winter I sit right beside the vestry stove and mend harness straps for tobacco money.'],
    known:['You handled those two stubborn brothers smoother than the bishop could have.'],
    trouble:['Saw a bundle of shining roof tin bounce right off a passing freighter’s tailboard down by the milepost. Nobody went back for it.','My left knee hates east wind almost as much as Barnabé hates sermons.'],
    about:['I remember when Veilwater was three tents and a leaky scow. Time moves quick when you are watching trees grow back.','Down by Quitting Time Rock somebody painted a giant pocket watch on granite. Made me laugh till my pipe went out.']
   }}
 ],
 jobs:[
  {id:'st-rochs-folly.pipe-organ',giver:'clement',title:'Too Much Roof for Six Pews',kind:'collection',
   offer:'A bundle of flashing tin bounced off a freight wagon east down the road, and we need four straight timbers besides. Fetch the tin and bring four timber, then help us settle whether it goes onto St. Roch’s leaking roof or Barnabé’s hay-crib.',
   ask:'Fetch tin and timber for St. Roch’s',
   steps:[
    {do:'find',at:'quitting-time-rock',x:2,z:2,label:'Collect the fallen roof-tin bundle',text:'Half-buried in roadside bracken sits a wired bundle of bright galvanized roof tin with Clément Ouellet’s shipping chalk still readable.',log:'Recovered the fallen bundle of flashing tin by Quitting Time Rock.'},
    {do:'bring',good:'wood',n:4,to:'st-rochs-folly.clement',text:'Clément runs a thumb along the straight pine grain. “Clean lumber at last. Now tell my brother where it belongs.”',log:'Brought four timber to St. Roch’s Clearing.'},
    {do:'choose',text:'Clément wants the wood and tin to stop the leak over Eugénie’s harmonium; Barnabé wants to build a separate hay-crib out back so the hay leaves the pews for good.',
     options:[
      {say:'Patch St. Roch’s leaking chapel roof for Clément and Eugénie',end:'chapel-kept',then:[
       {do:'ask',who:'st-rochs-folly.eugenie',text:'Eugénie beams and strikes a triumphant chord that rings clear to the road. “Dry keys at last! Take this coin and clean linen with our gratitude.”',log:'Patched St. Roch’s roof over the harmonium.'}
      ]},
      {say:'Frame a proper hay-crib out back for Barnabé',end:'barn-built',then:[
       {do:'ask',who:'st-rochs-folly.barnabe',text:'Barnabé shakes your hand hard. “Every bale out of the back pews by suppertime, and Clément gets his nave back empty. Here is your share and some oats for the road.”',log:'Built Barnabé’s hay-crib out back, clearing the back pews.'}
      ]}
     ]}
   ],
   reward:{gold:20,cloth:2,grain:2},after:'For the first time since eighty-five, both brothers sit on the porch without shouting over the roof.',changes:{prop:'chapel-patched'}}
 ]
}

const vermilionSawmill={
 id:'vermilion-sawmill',size:'cluster',kind:'Bush creek sawmill',on:'bush',
 name:'Vermilion Creek Mill',x:-31160,z:-3620,yaw:-.74,r:30,
 text:'A dammed granite creek north of Veilwater turns a singing upright saw here, throwing sweet white-pine sawdust high over the cedar swamp.',
 buildings:[
  {id:'mill',type:'mill',x:0,z:-8,a:0,name:'Vermilion Saw',paint:0x66503b,seed:47,open:true},
  {id:'cookhouse',type:'cookhouse',x:-14,z:4,a:.4,name:'Mill Kitchen',paint:0x78593f,seed:48,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:14,z:4,a:-.4,name:'Sawyer’s Bunk',paint:0x5d4b3a,seed:49}
 ],
 props:[
  {id:'yard',type:'sawhorse',x:0,z:6,a:.2},
  {type:'woodpile',x:10,z:-10,a:.1},
  {type:'woodpile',x:-10,z:-10,a:1.2},
  {type:'sledge',x:6,z:12,a:-.3},
  {type:'grindstone',x:-6,z:10,a:.2},
  {type:'barrels',x:-12,z:10,a:0},
  {type:'fire',x:-6,z:2,a:0},
  {type:'bench',x:-10,z:8,a:.3},
  {type:'lantern',x:2,z:2,a:0},
  {type:'stump',x:12,z:12,a:0}
 ],
 paths:[[0,-8,0,22,1.6],[-14,4,14,4,1.3],[0,6,-14,4,1.2]],
 beasts:[{kind:'ox',x:14,z:-8,n:2},{kind:'dog',x:-8,z:8,n:1}],
 finds:[
  {id:'slab-pile',x:12,z:-6,y:.6,label:'Sort the clear pine slabs',text:'Under the bark slabs lie three straight heart-pine boards and an iron splitting wedge.',give:{wood:3,wedge:1}}
 ],
 people:[
  {id:'martha',name:'Martha Doyle',sex:'f',age:46,trade:'mill cook',looks:'rolled gingham sleeves, floury apron, iron skillet never far from reach',temper:'fierce',
   day:[[5,'cookhouse','lights stove'],[8,'cookhouse','cooks'],[12,'cookhouse','serves'],[16,'cookhouse','bakes'],[20,'cookhouse','cleans'],[22,'cookhouse']],
   home:'cookhouse',
   trade:{sells:{stew:4,bannock:4,bearstew:2,grunt:2},buys:{meat:5,berries:5,sugar:4,grain:4}},
   lines:{
    hello:['Shut the screen door tight! A black bear walked right through my wire mesh Tuesday and left with a whole smoked ham under his arm.','I put three cloves in my venison stew. Brigid over at Boom Narrows calls it fancy; her boys walk six miles through swamp to eat it anyway.','Sit down, keep your elbows off the pie-board, and tell me if you carry a rifle.'],
    again:['That bear left maple-sugar pawprints all the way down to the cedar alders. No shame in the beast.','Want hot bannock? Fresh out of the iron Dutch oven.'],
    evening:['I bar the pantry shutter with a birch pole every night now. Let him chew on birch instead of my lard.'],
    rain:['Wet sawdust tracks in like yellow paste. Scrape your heels on the axe-head outside.'],
    winter:['Winter is peaceful. Bears sleep, flies freeze, and men eat twice as much without complaining.'],
    known:['You put an end to my uninvited dinner guest! Here, take a pot of stew and come back anytime you smell fresh crust.'],
    trouble:['A bold black bear tore my larder screen clean off its hinges and took a ham and three tins of maple sugar toward the northwest creek.','Caleb keeps sharpening his saw teeth right outside my open window while the dough is rising.'],
    about:['Brigid Kerr at Boom Narrows and I traded recipes in ninety-one. She never forgave me for winning the pie bet.','Walter can fix a waterwheel with one oak peg and a pocket knife.']
   }},
  {id:'walter',name:'Walter McKay',sex:'m',age:55,trade:'millwright',looks:'leather tool pouch, wood-dust in his white beard, measuring square on his hip',temper:'steady',
   day:[[6,'mill','checks flume'],[9,'mill','oils gears'],[12,'cookhouse','eats'],[14,'mill','planes beams'],[19,'yard','checks stock'],[22,'bunkhouse']],
   home:'bunkhouse',
   trade:{sells:{wood:6,peg:8,maple:3},buys:{tools:2,oil:3}},
   lines:{
    hello:['Water turns the wheel, wheel lifts the gate, saw drops clean through sixteen feet of white pine. No steam boiler to blow up in your face.','Check the dam level before you open the sluice. Too much head splits a dry crank-arm.','Straight boards stacked on stickers to breathe. That is how you build a house that stays square.'],
    again:['Martha’s bear shook the flour barrel right off the porch. Even the oxen hid behind the slab pile.','Need hard maple or seasoned pins? I keep the best billets under the mill rafters.'],
    evening:['I drop the sluice gate at six sharp. Quiet creek sounds strange after ten hours of up-and-down iron.'],
    rain:['A good bush rain fills my millpond for a week. I never curse wet weather.'],
    winter:['Once the flume freezes solid we haul finished boards out on ox-sledges to Veilwater.'],
    known:['Quiet woods and a happy cook make a fast mill. Thank you for settling that bear.'],
    trouble:['Beavers keep trying to rebuild my milldam two feet higher every night. Admirable engineers, terrible neighbours.','A wooden cog cracked on the crown wheel; took all morning to carve a hard-maple tooth to match.'],
    about:['Aldéric at Chanter Reach buys my clear white-cedar cants whenever he can spare a boat crew.','The hemlock-bark peelers east of here send us their stripped logs after they take the tanbark.']
   }},
  {id:'caleb',name:'Caleb Finch',sex:'m',age:33,trade:'sawyer',looks:'sawdust-dusted cap, sharp squint, strong forearms',temper:'dry',
   day:[[6,'mill','files blade'],[9,'mill','saws'],[12,'cookhouse','eats'],[14,'mill','saws'],[18,'yard','stacks'],[22,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Watch the carriage track. A twelve-inch log does not stop for sightseeing.','Every log hides one rock or one old iron spike waiting to ruin my afternoon.','Straight pine makes a saw sing; twisted hemlock makes it swear.'],
    again:['Martha chased me off her porch for filing near the bread dough. Fair enough, iron filings crunch funny.','Counted twelve hundred board feet before dinner. Good morning’s run.'],
    evening:['My shoulders hum till bedtime. Hot tea and dry socks fix everything.'],
    rain:['Slippery bark makes turning logs on the deck a circus act.'],
    winter:['I spend February felling up by the creek head so the pond stays full of pine come May.'],
    known:['Glad you took care of that larder bear. Martha was starting to eye my boots as suspects.'],
    trouble:['Hit an old surveyor’s iron blaze-nail buried four inches inside a hemlock butt. Cost me two hours with the file.','Beavers plugged the tailrace again Tuesday morning.'],
    about:['Eetu at Boom Narrows taught me how to set teeth without kinking the steel.','Old Antoine’s oxen pull straighter than half the horses on the lake.']
   }},
  {id:'antoine',name:'Antoine Pelletier',sex:'m',age:49,trade:'ox teamster',looks:'goad stick worn shiny, broad straw hat, quiet patient voice',temper:'calm',
   day:[[6,'yard','yokes oxen'],[9,'yard','skids logs'],[12,'cookhouse','eats'],[14,'yard','hauls slabs'],[19,'bunkhouse','mends yokes'],[22,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Easy, Buck. Easy, Bright. Oxen do not like men who wave their arms or shout.','A horse pulls fast and quits on a root; an ox leans into the yoke till either the root breaks or the earth moves.','Stay clear of the chains when we skid down from the granite slope.'],
    again:['My team smelled that bear half an hour before Martha saw him. Refused to pass the cookhouse corner.','Good cedar pole road keeps the wheels out of the black muck.'],
    evening:['I brush the burrs out of their tails and give each a pinch of salt before supper.'],
    rain:['Oxen do not mind rain. Flies hide when it pours, so they pull twice as willing.'],
    winter:['Winter skidding over frozen moss is half the work and twice the load.'],
    known:['Buck and Bright walked right past the pantry porch today without snorting once. Good job.'],
    trouble:['One of the chain-hooks bent on a sunken granite knob down the skid trail.','That black bear spooked my off-ox right into a raspberry tangle.'],
    about:['My cousin Solange keeps the post office down at Chanter Reach. Sends me newspaper clippings whenever a boat comes up.','The Bouchards on the south road have a young yoke that matches mine for grit.']
   }},
  {id:'dennis',name:'Dennis Kearns',sex:'m',age:21,trade:'slab piler',looks:'bark-scraped palms, red wool cap, easy grin',temper:'cheerful',
   day:[[7,'yard','piles slabs'],[11,'mill','clears edgings'],[12,'cookhouse','eats'],[14,'yard','loads sled'],[19,'cookhouse','plays harmonica'],[22,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Slab-wood makes fine cabin walls if you do not mind looking like a corduroy road.','I have stacked enough pine edgings since April to fence in Lake Nipissing twice.','Watch your shins on the bark pile. Pine bark slides when it is green.'],
    again:['Martha gave me two extra biscuits for chasing the bear off with a broomstick. Well, I waved the broomstick from the roof.','Want to hear a tune on the mouth-organ after Walter shuts the sluice?'],
    evening:['Once the saw stops, you can hear the creek frogs all the way from the swamp.'],
    rain:['Wet slabs weigh double and drop cold water straight down your sleeves.'],
    winter:['Half these slab heaps go into the cookhouse stove by February. Keeps us warm twice.'],
    known:['No more sleeping with an axe under my bunk! Martha says you deserve a medal.'],
    trouble:['I dropped my pocket harmonica into the sawdust pit and spent an hour sifting pine chips like a prospector.','Caleb saws faster than I can pile whenever he is in a good mood.'],
    about:['Up north on the granite ridges there are old brass survey discs bolted right into the rock. Found one while picking berries.','My uncle runs a shingle mill down near Thornweir, though he says Walter’s upright saw cuts cleaner.']
   }}
 ],
 jobs:[
  {id:'vermilion-sawmill.bear-in-the-larder',giver:'martha',title:'The Ham-Stealing Bear',kind:'hunt',
   offer:'A shameless black bear walked straight through my kitchen screen, grabbed a cured ham and three tins of maple sugar, and trotted up the creek. Follow the sticky trail behind the cookhouse and hunt the thief before he comes back for my pies.',
   ask:'Hunt the larder-raiding bear',
   steps:[
    {do:'find',at:'vermilion-sawmill',x:-14,z:-2,label:'Check the sticky pawprints',text:'Broad black-bear tracks coated in maple sugar and crushed ham rind lead northwest along the cedar creek bed.',log:'Followed sticky bear tracks northwest along Vermilion Creek.'},
    {do:'hunt',animal:'bear',n:1,x:-31450,z:-3950,r:200,log:'Hunt the larder-raiding black bear along upper Vermilion Creek.'}
   ],
   reward:{gold:24,bearstew:2,sugar:3},after:'My screen door is patched, my pantry is quiet, and the oxen stopped staring at the woods. Eat up!'}
 ]
}

const bouchardHomestead={
 id:'bouchard-homestead',size:'cluster',kind:'Three-generation farm',on:'road',
 name:'Bouchard’s Three-Roof Farm',x:-25959,z:3967,yaw:-.32,r:32,
 text:'Three generations of Bouchards cleared this stubborn granite lot on the Thornweir road: the grandparents’ original log cabin, the parents’ clapboard house, a timber barn, and stone piles taller than an ox.',
 buildings:[
  {id:'house',type:'house',x:0,z:-6,a:0,name:'Bouchard House',paint:0x8a4835,seed:50,open:true},
  {id:'oldcab',type:'cabin',x:-16,z:-4,a:.25,name:'Old Log Cabin',paint:0x5e4a37,seed:51,open:true},
  {id:'barn',type:'barn',x:16,z:-8,a:-.3,name:'Stone-Foot Barn',paint:0x7b3b2c,seed:52},
  {id:'henhouse',type:'henhouse',x:-14,z:10,a:.4,paint:0x6d5843,seed:53}
 ],
 props:[
  {id:'yard',type:'well',x:-4,z:6,a:0},
  {type:'garden',x:-12,z:4,a:0},
  {type:'fence',x:10,z:12,a:0},
  {type:'cart',x:14,z:8,a:-.4},
  {type:'trough',x:10,z:4,a:.2},
  {type:'woodpile',x:-20,z:2,a:.8},
  {type:'washing',x:-6,z:-14,a:.2},
  {type:'table',x:4,z:6,a:0},
  {type:'bench',x:-14,z:2,a:.2},
  {type:'scarecrow',x:-10,z:14,a:.1},
  {type:'lantern',x:2,z:4,a:0},
  {type:'stones',x:20,z:6,a:0}
 ],
 paths:[[0,-6,0,39,1.8],[-16,-4,0,6,1.2],[16,-8,0,6,1.3],[-14,10,-4,6,1.1]],
 beasts:[{kind:'ox',x:18,z:2,n:2},{kind:'cow',x:12,z:14,n:2},{kind:'hen',x:-12,z:12,n:6},{kind:'dog',x:2,z:10,n:1}],
 finds:[
  {id:'churn-crock',x:-13,z:-1,y:.7,label:'Lift the cool cellar cloth',text:'Grand-mère Marguerite tucked two fresh bannock rounds and a crock of wild berries in the porch shade.',give:{bannock:2,berries:3}}
 ],
 people:[
  {id:'jeanlouis',name:'Jean-Louis Bouchard',sex:'m',age:76,trade:'patriarch',looks:'white woollen beard, cedar walking staff, hands knotted from fifty years of stone-prying',temper:'proud',
   day:[[6,'oldcab','sits on stoop'],[10,'yard','watches field'],[13,'house','eats'],[15,'oldcab','tunes fiddle'],[19,'house','tells stories'],[22,'oldcab']],
   home:'oldcab',
   lines:{
    hello:['Every boulder in that wall came out of our turnip patch behind two oxen and a birch lever. We grew rocks for ten years before we grew oats.','Came here in sixty-five when there was only a blazed trail and wolves answering each other across the bay.','If Aristide Caron sent you, tell him the third bar of La Bastringue is sharp and always has been.'],
    again:['My son built the red house with milled boards; I still sleep in the hand-hewn cabin I notched myself. Warmer in a gale.','See that rock pile by the fence? There is enough Nipissing granite there to build a fort.'],
    evening:['I sit on the old cabin stoop at sunset and listen for wheels on the Thornweir road.'],
    rain:['Rain washes the dust off my oats and softens the clay around the stubborn boulders.'],
    winter:['In winter we sit round the stove, three generations deep, and argue who clears the snow drift first.'],
    known:['You walked old Aristide all the way down here without losing his fiddle! Sit down; we have a tune to settle properly.'],
    trouble:['Aristide Caron swears he is walking down from Granite Bench to prove me wrong on a fiddle bar. Hope somebody walks beside the stubborn old goat.','My grandson Luc keeps talking about taking a steamer to North Bay to work on the railway. Too much smoke and no dirt under your boots.'],
    about:['My wife Marguerite has ruled the butter churn since sixty-six. Even the rooster waits for her nod before crowing.','Baptiste at Boom Narrows bought his best winter hay off our meadow last year.']
   }},
  {id:'marguerite',name:'Marguerite Bouchard',sex:'f',age:72,trade:'grandmother',looks:'crisp linen cap, butter-paddle held steady, sharp merry eyes',temper:'brisk',
   day:[[6,'oldcab','churns butter'],[10,'henhouse','gathers eggs'],[13,'house','eats'],[15,'yard','weeds garden'],[19,'house','knits'],[22,'oldcab']],
   home:'oldcab',
   trade:{sells:{bannock:4,tourtiere:2,food:4,grain:4},buys:{berries:5,sugar:4,cloth:3}},
   lines:{
    hello:['Wipe your boots, say your name, and keep out of my pole-beans.','I have fed three generations off granite dirt and never once bought salt pork from a company clerk.','Butter is cool in the stone trough if you want a fresh loaf to carry down to Thornweir.'],
    again:['Jean-Louis and Aristide have argued that same fiddle bar for thirty years. If they ever agreed they would have nothing left to talk about.','Counted nine eggs from six hens today. Somebody is trying to earn her winter grain.'],
    evening:['I knit socks for six pair of feet before November. Never catch up, never stop trying.'],
    rain:['Rain keeps the garden green and chases the men indoors where I can make them shell peas.'],
    winter:['We pack snow round the cabin sills in December to keep the frost out of the root floor.'],
    known:['Thank you for bringing Aristide down safe. Now I have two old fiddlers tapping their heels on my kitchen boards!'],
    trouble:['A fox has been eyeing my brown laying hens from the stone wall every dusk since Monday.','Luc hides railway timetables under his pillow like I do not fold his laundry.'],
    about:['Delphine at Granite Bench bakes a fine meat pie, though she puts half the thyme I use.','My granddaughter Claire trains those young oxen better than her father ever did.']
   }},
  {id:'henri_b',name:'Henri Bouchard',sex:'m',age:48,trade:'farmer',looks:'sunburned neck, heavy canvas braces, soil on his boots',temper:'steady',
   day:[[6,'barn','milks cows'],[9,'barn','mends fence'],[13,'house','eats'],[15,'yard','splits wood'],[19,'barn','feeds stock'],[22,'house']],
   home:'house',
   trade:{sells:{grain:5,wood:4,food:4},buys:{tools:2,wedge:2,peg:6}},
   lines:{
    hello:['Good day on the road? Pull your wagon into the shade if your team needs water from the trough.','Built the frame house when Claire was five so my father could keep his log cabin in peace. Best decision I ever made.','Farming west of Thornweir means picking stones every May like they are a cash crop.'],
    again:['Need dry grain or cordwood? Fair weight, no gravel at the bottom of the sack.','My boy Luc wants city wages; my girl Claire wants forty more acres of bush. Keeps supper lively.'],
    evening:['Last bucket to the cows, latch the barn door, then sit down with cold cider.'],
    rain:['Best day to mend trace-leather inside the barn and let the hayfields drink.'],
    winter:['We haul cordwood to Thornweir fort on runners when the swamps freeze hard.'],
    known:['Old Aristide is grinning like a boy on my porch. Much obliged for walking him past the ridge.'],
    trouble:['The old corduroy culvert east of here is sinking under heavy freight carts. Nearly snapped my axle hauling oats Tuesday.','Every spring frost pushes ten fresh boulders straight up through my south meadow.'],
    about:['My father Jean-Louis still swings a crowbar like a man of thirty when nobody is watching.','Over at Thornweir Exchange Vi Sands holds our mail, though half the time it smells of peppermint from the grocer’s end.']
   }},
  {id:'celine',name:'Céline Bouchard',sex:'f',age:45,trade:'farmwife',looks:'blue checked apron, woven basket on her hip, calm warm smile',temper:'warm',
   day:[[6,'house','bakes'],[10,'yard','hangs wash'],[13,'house','serves dinner'],[15,'house','sews'],[19,'house','cooks'],[22,'house']],
   home:'house',
   lines:{
    hello:['Step up to the porch if you want cold spring water from the well. Best water between Thornweir and Elmwatch.','Three roofs, six appetites, and one washing line that never stays empty longer than twenty minutes.','Did you pass any wagons heading west? We heard a family from the east was bound for Noëlville.'],
    again:['Grand-mère Marguerite says my bread rises better when I hum, though I think it is just dry birch in the firebox.','Luc left his good boots in the garden again. Boys grow tall faster than they grow tidy.'],
    evening:['Supper smells of baked turnips and salt pork; brings everybody in from the fences without ringing a bell.'],
    rain:['Just hung six clean sheets on the line when the grey cloud rolled off the bay. Always the way.'],
    winter:['Winter evenings we quilt and listen to Grand-père play reels till the stove cools.'],
    known:['Delphine will sleep easy tonight knowing her uncle arrived without mud on his fiddle case.'],
    trouble:['A stray red ox wandered down the road last week, ate two cooled pies right off my windowsill, and trotted south into the bush!','Crows keep pecking holes in my dish-towels on the drying line.'],
    about:['If you find a fat ox wearing a brass bell somewhere in the granite hollows south of the road, ask him for my pie tin back!','Claire has a steadier hand with the oxen than any grown teamster on the road.']
   }},
  {id:'luc',name:'Luc Bouchard',sex:'m',age:21,trade:'farmhand',looks:'clean Sunday cap tilted back, restless hands, scuffed work boots',temper:'restless',
   day:[[7,'barn','loads cart'],[11,'yard','chops wood'],[13,'house','eats'],[15,'barn','greases wheels'],[19,'yard','watches road'],[22,'house']],
   home:'house',
   lines:{
    hello:['Have you been east to North Bay? Tell me true, do the Canadian Pacific engines really pull thirty cars up the grade?','Prying Nipissing granite out of oat-furrows is fine for my grandfather, but I want to see iron rails before I turn thirty.','Watch the little red cabin someone built for a squirrel down the road west. Best carpentry in the township.'],
    again:['Grand-mère found my railway timetable under my pillow and used it to line a cake tin.','Claire says I will miss the quiet if I leave. I told her I can listen to granite anytime.'],
    evening:['I sit by the road gate at dusk watching the stage dust settle and wondering where every rider is bound.'],
    rain:['Mud turns the barnyard into glue. One more reason to work on steel tracks instead of clay.'],
    winter:['Come winter I am taking a job hauling ties for the branch survey if Pa lets me go.'],
    known:['You brought Aristide all the way from Granite Bench? Wish I had half that excuse to see the road.'],
    trouble:['Pa thinks working for the railway means forgetting how to swing an axe. Half the navvies swing axes all day!','Broke two shovel handles on the same stubborn boulder behind the barn.'],
    about:['My sister Claire loves every horn and hoof on this lot. She can have my share of the boulders gladly.','Heard there is a crew of Italian and Finnish navvies cutting a test grade way up in the northwest bush.']
   }},
  {id:'claire',name:'Claire Bouchard',sex:'f',age:19,trade:'ox trainer',looks:'braid tucked under a felt hat, leather harness strap over her shoulder, bright grin',temper:'capable',
   day:[[6,'barn','feeds calves'],[9,'yard','trains oxen'],[13,'house','eats'],[15,'barn','walks yoke'],[19,'henhouse','closes coop'],[22,'house']],
   home:'house',
   lines:{
    hello:['Step wide of the young steers. They know gee and haw fine, except when a bluejay scolds them from the fence.','Luc wants steam engines; I want a matched pair of two-year-old brindle oxen that can turn on a plank.','Every stone in our wall has a name if you ask Grand-père. The biggest one by the gate is called Taxes.'],
    again:['A horse panics when a log catches; my young steer just drops his head and waits for my voice.','Want to see my new cedar yoke? Carved the bows smooth with glass so they never gall the neck.'],
    evening:['I rub the steers’ polls behind the horns at dusk. Makes them follow me like hound pups.'],
    rain:['Wet leather stains your palms brown, so I oil the yokes inside the barn when it pours.'],
    winter:['First real snow I am hitching the young pair to a light stone-boat to teach them straight lines.'],
    known:['Aristide promised to play a reel for me after supper if I show him my new ox-bows. Good trade.'],
    trouble:['That runaway prize ox down the road chewed right through a cedar hitching rail before heading into the south bush. Wish I had caught him for breeding!','A red fox tried digging under the henhouse sill last night. My hound chased him clear to the culvert.'],
    about:['Antoine up at Vermilion Creek Mill gave me my first lesson in yoking calves without twisting their horns.','Grand-père built that log cabin with an adze and a broad-axe. Not a milled board in it, and it still stands plum.']
   }}
 ]
}

const meridianCamp={
 id:'meridian-camp',size:'cluster',kind:'Crown survey depot',on:'bush',
 name:'Base-Line Survey Depot',x:-38600,z:-7000,yaw:-2.7,r:28,
 text:'A provincial Crown-land and railway reconnaissance party camped by a cold beaver tarn in the northwest burn, with a brass transit tripod aimed down a freshly blazed meridian line.',
 buildings:[
  {id:'draft',type:'bigtent',x:0,z:-6,a:0,name:'Drafting Tent',paint:0xd8cfb8,seed:54,open:true},
  {id:'supply',type:'cabin',x:-13,z:2,a:.35,name:'Instrument Cabin',paint:0x66523e,seed:55,open:true},
  {id:'cook',type:'leanto',x:12,z:2,a:-.4,name:'Camp Kitchen',paint:0x5f4e3c,seed:56}
 ],
 props:[
  {id:'transit',type:'telescope',x:2,z:10,a:.2},
  {type:'kettle',x:6,z:4,a:0},
  {type:'table',x:-4,z:6,a:0},
  {type:'crates',x:-10,z:8,a:.3},
  {type:'barrels',x:10,z:8,a:.1},
  {type:'woodpile',x:14,z:-4,a:.9},
  {type:'flag',x:-6,z:12,a:0},
  {type:'lantern',x:0,z:4,a:0},
  {type:'bench',x:0,z:6,a:0}
 ],
 paths:[[0,-6,0,18,1.4],[-13,2,12,2,1.2],[0,6,2,10,1.1]],
 beasts:[{kind:'dog',x:-4,z:10,n:1}],
 finds:[
  {id:'brass-plumb',x:-8,z:9,y:.6,label:'Check the surveyor’s crate',text:'Packed in dry cedar shavings sit a bottle of waterproof drawing ink and a spare brass rule.',give:{ink:2,gold:4}}
 ],
 people:[
  {id:'arthur_m',name:'Arthur MacAllister',sex:'m',age:51,trade:'chief surveyor',looks:'brass-buttoned tweed coat, grey muttonchops, leather notebook strapped to his belt',temper:'exact',
   day:[[6,'transit','sights meridian'],[10,'draft','plots bearings'],[13,'cook','eats'],[15,'transit','checks level'],[19,'draft','inks maps'],[22,'supply']],
   home:'supply',
   lines:{
    hello:['Do not bump the tripod leg! Half an inch off plumb here puts our township line four yards into somebody’s barn ten miles east.','We are running a true east-west base line across the burn toward St. Charles. Granite ridges make honest geometry sweat.','Crown Lands Survey, Division Four. If you have seen two stray chainmen wandering south of Thornweir, tell them I am deducting their boots.'],
    again:['Compass needle jumps three degrees near the rust-coloured ridges west of here. Iron or nickel underneath, mark me.','Keep your hands dry near the linen map rolls.'],
    evening:['I ink our day’s angles by lantern light before the pencil smudges in the dew.'],
    rain:['Canvass tents hold off a drizzle fine; mist on the transit lens stops the whole meridian cold.'],
    winter:['Winter is prime survey weather. Frozen swamps carry a chain straight as a ruled line.'],
    known:['You have a sharp eye for terrain. Ever run a chain for the province?'],
    trouble:['Two of my chainmen wandered off the south spur three days ago and still have not reported back. Probably arguing over which rock is north.','Magnetic ore seams west of here pull our needles crazy; we have to sight everything by solar noon.'],
    about:['Our young draughtsman Leo keeps sketching red foxes and loons in the margins of official Crown maps. Ottawa will have a fit, though I secretly like them.','The rust-seam prospectors northwest of here keep asking where our needles dip hardest.']
   }},
  {id:'leo',name:'Léonard "Leo" Girard',sex:'m',age:24,trade:'draughtsman',looks:'india ink under his nails, folded linen map under his arm, bright observant eyes',temper:'whimsical',
   day:[[7,'draft','rules grids'],[11,'transit','sketches ridge'],[13,'cook','eats'],[15,'draft','draws maps'],[19,'cook','sketches'],[22,'draft']],
   home:'draft',
   trade:{sells:{ink:3},buys:{berries:4,gum:3}},
   lines:{
    hello:['Look at this margin: three painted turtles on a sunken log, drawn to scale at one chain to the inch. Do not tell Chief MacAllister.','Granite burns look empty from far off, then you sit still ten minutes and count four kinds of woodpecker and a red fox.','Mind the wet india ink on the corner of the table.'],
    again:['I drew a tiny crown on the beaver pond east of here because the beaver built a straighter dam than our engineers.','Got any clean spruce gum? Keeps my pencil lead from snapping in the case.'],
    evening:['Lantern light makes the linen paper glow gold. Best hour to hatch contour lines.'],
    rain:['One drip through the tent ridge turned Casimir Township into an inland sea yesterday.'],
    winter:['I trace winter fair copies in Toronto while my boots thaw out. Still prefer the bush.'],
    known:['Wait till you see how I drew the West Arm narrows on sheet six. Put a tiny moose waving from the bank.'],
    trouble:['Chief MacAllister caught me drawing a bear holding a transit rod in the title cartouche. Made me scrape it off with a razor.','Running low on clean nibs and dry ink; the damp turns iron-gall muddy.'],
    about:['There is a real landscape painter out on Ochre Ledge island. I would walk ten miles to see how he paints wet granite.','We bolted four brass survey benchmarks across the northern ridges last summer. One of the old chainmen left a cheeky rhyme on each plate.']
   }},
  {id:'gideon',name:'Gideon Shaw',sex:'m',age:34,trade:'chainman',looks:'sixty-six-foot steel chain coiled across his shoulder, scuffed gaiters, dry grin',temper:'dry',
   day:[[6,'supply','checks chain'],[9,'transit','pulls line'],[13,'cook','eats'],[15,'transit','drives stakes'],[19,'cook','rests'],[22,'draft']],
   home:'draft',
   lines:{
    hello:['Sixty-six feet, one hundred links, and every link catches on a different juniper root.','Tell the chief our line is straight; do not tell him we had to wade waist-deep through a beaver meadow to keep it that way.','Brass pins count ten chains to a tally. Lose one pin in moss and you spend an hour crawling on your nose.'],
    again:['Watch the steel coils; they spring open like a coiled snake if you slip the leather strap.','Seen my two missing mates south of Thornweir? One has my spare woollen socks.'],
    evening:['My legs feel ten chains longer by suppertime.'],
    rain:['Wet steel chain freezes your fingers blue even in September.'],
    winter:['On snowshoes you step straight over the windfalls that chew your shins raw in July.'],
    known:['You move quiet through bush. Come hold the rear chain next time somebody gets lost.'],
    trouble:['Lost two brass tally pins in a blueberry thicket this morning. Worth ten cents each, and the chief counts them like crown jewels.','Our other two chainmen marched south of Thornweir on a spur check and vanished into the bush.'],
    about:['Hugh swings the cleanest clearing-axe in the province. Cuts a six-foot sightline through spruce without breaking sweat.','Those nickel prospectors up near Casimir follow our blazes like hounds on a rabbit.']
   }},
  {id:'hugh',name:'Hugh MacLeod',sex:'m',age:39,trade:'axeman',looks:'double-bit axe gleaming razor-sharp, cedar pitch on his sleeves, calm stare',temper:'steady',
   day:[[6,'supply','hones axe'],[9,'transit','clears sightline'],[13,'cook','eats'],[15,'transit','blazes pines'],[19,'cook','splits wood'],[22,'supply']],
   home:'supply',
   lines:{
    hello:['Chief points his brass tube, I take down the three spruce standing in his way. Simple trade.','Three neat blazes on a witness pine, bark shaved clean so the line stays readable fifty years from now.','Never lay an axe edge down on granite. One tick on pink rock costs twenty minutes on the stone.'],
    again:['Burnt-over ridges save my shoulders half the chopping. Only grey snags and waist-high blueberry brush.','Keep your boots back when I fell a dry tamarack; the tops shatter like icicles.'],
    evening:['A sharp file, a light oil-rag, and a leather sheath before I eat.'],
    rain:['Slick axe handle sends a blade sideways. I rub pine pitch on my grip in wet weather.'],
    winter:['Frozen spruce rings like a bell and chips fly clean. Best chopping of the year.'],
    known:['Good sense around tools. Not many visitors remember to step behind the swing.'],
    trouble:['Blackflies love a man whose hands are both busy on an axe helve.','A porcupine chewed two inches off my spare hickory handle last night just for the salt from my palms.'],
    about:['My cousin Clara teaches school down at Granite Bench. Writes me letters asking if I have read any books lately; I tell her I read tree rings.','The railway navvies northwest of here are blasting rock right along our old reconnaissance line.']
   }},
  {id:'nellie',name:'Nellie Vance',sex:'f',age:41,trade:'camp cook',looks:'soot-streaked canvas apron, tin whistle hung round her neck, lively wit',temper:'witty',
   day:[[5,'cook','fires kettle'],[8,'cook','bakes bannock'],[12,'cook','serves'],[16,'cook','stews beans'],[20,'cook','cleans'],[22,'supply']],
   home:'supply',
   trade:{sells:{bannock:4,peasoup:3,pemmican:2,grunt:2},buys:{meat:4,berries:5,fish:4}},
   lines:{
    hello:['One whistle means supper, two whistles means a bear is in the pork barrel, and three means the chief lost his spectacles again.','I cook for four hungry surveyors on one open fire and a Dutch oven. Tell Ottawa to send me a copper kettle before I strike.','Blueberries grow thick as gravel on the burn behind camp. Bring a pail and leave with hot grunt.'],
    again:['Leo traded me a drawing of my terrier for an extra corner of gingerbread. Fair exchange.','Keep your shadow off my baking lid; I judge the coals by colour.'],
    evening:['Once the tin plates stack clean, I boil juniper needles and listen to the owls answer from the burn.'],
    rain:['Canvas fly keeps the rain off my griddle, mostly, except when Hugh forgets to tighten the corner peg.'],
    winter:['When we break camp in November I pack five cast-iron pots on one toboggan and pray the ice holds.'],
    known:['Stop by the kettle anytime you cross the burn. Hot food beats cold pemmican.'],
    trouble:['A bold red fox stole two rashers of salt pork right off my cooling stone while I turned to stir the beans.','Chief MacAllister wants tea at four sharp even when we are camped on bare granite six miles from a spring.'],
    about:['My aunt Mabel is the herbalist down at Granite Bench. She taught me to boil spruce tips for scurvy before I could reach the stove.','The Finnish loggers built a stone choir stage west of here in the burn. On still Sundays you can hear them singing clear across the tarn.']
   }}
 ]
}

const amateewakeaDepot={
 id:'amateewakea-depot',size:'cluster',kind:'Timber boom-head depot',on:'shore',
 name:'Amateewakea Boom-Head',x:-42250,z:-2220,yaw:1.18,r:32,
 text:'The farthest west supply depot on Lake Nipissing, where the drowned Amateewakea river feeds booms of white pine into the narrow head of the West Arm.',
 buildings:[
  {id:'depot',type:'depot',x:-4,z:-8,a:0,name:'Amateewakea Supply',paint:0x684b36,seed:57,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:14,z:-6,a:-.35,name:'Boom-Head Bunk',paint:0x5b4a3a,seed:58,open:true},
  {id:'stable',type:'stable',x:-16,z:2,a:.45,name:'Haul Barn',paint:0x724331,seed:59},
  {id:'boathouse',type:'boathouse',x:12,z:10,a:-.25,name:'Boom Shed',paint:0x554739,seed:60}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:16,to:[0,32]},
  {type:'canoe',x:-8,z:16,a:.3},
  {type:'rowboat',x:8,z:16,a:-.2},
  {type:'crates',x:-8,z:-2,a:.1},
  {type:'barrels',x:4,z:-2,a:.4},
  {type:'sledge',x:-12,z:8,a:.6},
  {type:'woodpile',x:16,z:2,a:.2},
  {type:'fire',x:4,z:6,a:0},
  {type:'bench',x:-2,z:4,a:0},
  {type:'sign',x:3,z:14,a:0},
  {type:'lantern',x:-2,z:15,a:0},
  {type:'hitch',x:-12,z:12,a:.4}
 ],
 paths:[[0,-8,0,20,1.6],[-16,2,14,-6,1.3],[12,10,0,14,1.2]],
 beasts:[{kind:'horse',x:-16,z:10,n:2},{kind:'dog',x:4,z:10,n:1}],
 finds:[
  {id:'manifest-box',x:-6,z:2,y:.7,label:'Check the broken freight crate',text:'Packed in dry straw sit a coil of tools, two tins of rations, and a company chits stub.',give:{tools:1,food:2}}
 ],
 people:[
  {id:'gerard',name:'Gérard Villeneuve',sex:'m',age:49,trade:'depot clerk',looks:'green eyeshade pushed onto his brow, ink-stained cuffs, tidy ledger',temper:'fussy',
   day:[[7,'depot','checks stock'],[10,'jetty','counts bales'],[13,'depot','eats'],[15,'depot','keeps books'],[19,'depot','locks bins'],[22,'depot']],
   home:'depot',
   trade:{sells:{food:4,grain:4,cloth:3,oil:3,powder:4,shot:8,wood:5},buys:{furs:6,maple:4,ore:5,wood:5}},
   lines:{
    hello:['Every barrel coming west gets weighed on my beam, and every pine log heading east gets chalked in triplicate.','Far as a steamer ever reaches on Nipissing. Beyond our weir it is drowned timber, granite channels, and portage trails.','Do not tell Simone at Boom Narrows my flour barrels are light. Mice swim faster than she thinks.'],
    again:['Looking for Gilles? Docked him three weeks’ pay for breaking a boom-chain and he vanished before breakfast with forty feet of company rope.','Prices run higher out here because every sack rides thirty miles of rock channel to reach my door.'],
    evening:['I bar the depot loft at dusk. Porcupines eat straight through pine boards to lick salt-pork brine.'],
    rain:['Damp weather turns my freight manifests into limp cabbage leaves.'],
    winter:['In winter this whole yard fills with fifty sledges waiting to haul bacon up into the bush camps.'],
    known:['Clean work on that Boom Narrows trouble. Maybe Simone will stop sending me sour letters in red ink now.'],
    trouble:['One of my winter rivermen, Gilles, swore I cheated him forty dollars and slipped east in a tarred skiff two nights ago.','Two crates of blasting powder sat on the pier in fog because the tug pilot refused to run the narrows blind.'],
    about:['Henriette at Boom Narrows jokes that I file men by their nicknames. Half of them do not spell their own surnames the same twice!','Just south of our point someone wired an old copper tube to a shoreline cedar back in eighty-nine. Part of some fool canoe wager.']
   }},
  {id:'narcisse',name:'Narcisse Roy',sex:'m',age:43,trade:'storeman',looks:'broad wool belt, barrel hook hung at his waist, easy grin',temper:'easygoing',
   day:[[6,'depot','rolls casks'],[10,'jetty','unloads boats'],[13,'bunkhouse','eats'],[15,'depot','stacks flour'],[19,'bunkhouse','plays cards'],[22,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Careful where you lean. That cask is molasses and the hoop has been singing since noon.','Roll a two-hundred-pound pork barrel on its chime and it goes where you ask; try to lift it and your back leaves camp without you.','Welcome to the far end of the lake. Nothing west of here but moose, beaver, and drowned pine stumps.'],
    again:['Gérard counts every raisin twice, then forgets where he put his pencil.','Need dry pork, flour, or shot for the bush? We keep the loft full till freeze-up.'],
    evening:['I sit on the pier edge at dusk and watch pickerel swirl under the shadow of the pilings.'],
    rain:['Canvas tarps over the flour sacks first, then I worry about my own hat.'],
    winter:['Best time at the boom-head is February: crisp air, hard trails, and hot beans in the bunkhouse.'],
    known:['Good to see a face that knows its way past the narrows without scraping paint.'],
    trouble:['A porcupine chewed halfway through my best wooden barrel-skid last night. Left quills in the handle too.','The north warehouse roof needs ten bundles of cedar shingles before November snow hits.'],
    about:['My cousin Hector runs Kestrel Cable Ferry back east. Tell him Narcisse still owes him a pipeful of tobacco.','Stranded on the granite reef just east of our bay sits a whole wooden piano crate. Nobody knows whose parlour missed it.']
   }},
  {id:'duncan',name:'Duncan Fraser',sex:'m',age:52,trade:'tug pilot',looks:'oilskin cap, squint from reading channel ripples, briar pipe clenched tight',temper:'gruff',
   day:[[6,'boathouse','checks hull'],[9,'jetty','reads water'],[13,'bunkhouse','eats'],[15,'boathouse','patches planking'],[19,'jetty','smokes'],[22,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Watch the drowned stumps outside the cove. When they flooded the Amateewakea for log booms, nobody bothered pulling the cedar knees.','Three feet of water over flat granite looks deep till your keel rings like a dinner bell.','Keep the white pine on the north point lined up with the cleft rock and you clear every shoal.'],
    again:['Fog in the upper arm sticks like wet wool till ten in the morning. Better to drink tea than chew rocks.','Angus’s Crawling Pike is the only tug ugly enough to bully these drowned channels.'],
    evening:['I listen to the wind in the jack pines before turning in. Tells me whether tomorrow is a tow day or a patching day.'],
    rain:['Rain hides the colour of the shoals. Run slow or run aground.'],
    winter:['When the booms freeze fast I mend steering chains and argue politics with Gérard.'],
    known:['You handle narrow water better than half the paid skippers out of Sturgeon Falls.'],
    trouble:['A sunken pine deadhead floated right into the channel bend off our pier Tuesday. Nearly took my rudder pintle clean off.','Gérard keeps ordering heavier freight barges for a river that drops six inches every August.'],
    about:['Gordon Fraser at Granite Bench is my second cousin. Same stubborn forehead, different trade: he breaks rocks, I try not to hit them.','The cedar point trappers east of here trade fresh venison for my tobacco plugs.']
   }},
  {id:'yvon',name:'Yvon Martel',sex:'m',age:35,trade:'depot smith',looks:'scorched wool sleeves, soot across his brow, stout arms',temper:'blunt',
   day:[[7,'boathouse','fires brazier'],[10,'stable','shoes team'],[13,'bunkhouse','eats'],[15,'boathouse','mends chains'],[19,'bunkhouse','rests'],[22,'bunkhouse']],
   home:'bunkhouse',
   trade:{sells:{bar:2,wedge:2,tools:2},buys:{ore:5,wood:4}},
   lines:{
    hello:['Boom chains, sled runners, horse shoes. Anything iron that snaps at the far end of the world lands at my feet.','Stand clear of the hot links. Cold wind makes iron brittle if you rush the weld.','Bring iron or bring patience; I am short on both this week.'],
    again:['Gilles broke a perfectly good toggle-link before he ran off. Cost me half a morning re-welding it.','My brazier is small, so do not ask me to forge a ship’s anchor.'],
    evening:['Coal glow feels good once the night chill drops off the drowned river.'],
    rain:['Steam rises off the anvil block whenever rain blows under my lean-to.'],
    winter:['Half the sledges in the northwest bush crack a shoe before January is out. Keeps my hammer warm.'],
    known:['Fair dealing on that boom job. Next time a chain snaps on your rig, bring it here.'],
    trouble:['Short two kegs of horseshoe nails because the last barge left them on the dock at Veilwater.','The bay gelding kicks every time I lift his off-hind hoof.'],
    about:['Mikko over at Boom Narrows has a full bellows forge; I make do out here with a field blower and stubbornness.','Some rival lumber clerk left a spyglass on an island east of here just to count our woodpiles.']
   }},
  {id:'louis_v',name:'Louis-Marie Beaulieu',sex:'m',age:65,trade:'retired riverman',looks:'silver hair under a wool toque, pipe carved of maple burl, calm wrinkled smile',temper:'reflective',
   day:[[7,'jetty','watches ducks'],[11,'depot','sits by stove'],[13,'bunkhouse','eats'],[15,'jetty','carves paddles'],[19,'bunkhouse','tells tales'],[22,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Before the concrete weir backed this river up, Amateewakea ran narrow between sandy banks you could leap in dry moccasins.','They drowned the little river so alligator tugs could float pine straight down to Nipissing. The pike love it; the old cedars stand grey in the water.','Sit a minute. The loons out past the stumps talk louder than Gérard’s clerks.'],
    again:['Still exploring the far west? There is an old boiler rolled up on a point east of here where a tug gave up her ghost in ninety.','Every bend of this arm has two names: the company name on the chart, and the name the drivers gave it after losing a boat.'],
    evening:['At sundown the drowned stumps turn black against copper water. Quietest spot on the whole lake.'],
    rain:['Rain rings on flat water like a thousand tiny bells. Good weather for carving ash.'],
    winter:['I stay inside the depot stove corner in January and mend snowshoe babiche for the young runners.'],
    known:['You listen before you speak. Good habit in timber country.'],
    trouble:['My knees remind me of every cold April I spent waist-deep clearing pine jams.','Young rivermen forget to lash their spare paddle under the thwarts. Lose one in a rapid and you learn quick.'],
    about:['Henri Dagenais down at Chanter Reach and I ran the same brigade back in seventy-four. Tell him Louis-Marie still beats him at crib.','Those two canoe racers in eighty-nine started their wager right on our point. Still a copper tube wired to the big cedar south of here.']
   }}
 ]
}

const copperNarrows={
 id:'copper-narrows',size:'cluster',kind:'Nickel assay island',on:'island',
 name:'Red-Rock Assay Landing',x:-25312,z:2746,yaw:1.57,r:28,
 text:'Rust-stained granite ledges on a broad West Bay island where a Finnish assayer and Cornish miner test nickel-and-iron seams chasing the Sudbury belt across Lake Nipissing.',
 buildings:[
  {id:'assay',type:'smithy',x:0,z:-6,a:0,name:'Salonen Assay Shack',paint:0x59493f,seed:61,open:true},
  {id:'cabin',type:'cabin',x:-13,z:2,a:.35,name:'Miners’ Cabin',paint:0x6e5540,seed:62,open:true},
  {id:'boathouse',type:'boathouse',x:13,z:4,a:-.4,name:'Ore Slip',paint:0x52453b,seed:63}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:16,to:[0,30]},
  {id:'cores',type:'crates',x:6,z:4,a:.2},
  {type:'barrels',x:-6,z:6,a:.1},
  {type:'rowboat',x:-8,z:16,a:.3},
  {type:'canoe',x:8,z:15,a:-.4},
  {type:'woodpile',x:-12,z:-8,a:.5},
  {type:'fire',x:6,z:-4,a:0},
  {type:'bench',x:-6,z:2,a:0},
  {type:'lantern',x:2,z:14,a:0},
  {type:'stones',x:10,z:-6,a:0}
 ],
 paths:[[0,-6,0,18,1.5],[-13,2,13,4,1.2]],
 beasts:[{kind:'dog',x:-4,z:8,n:1}],
 finds:[
  {id:'ore-tray',x:8,z:4,y:.6,label:'Inspect the core-sample tray',text:'Wrapped in numbered canvas tags lie two chunks of rust-red nickel ore and a steel billet.',give:{nickel:2,bar:1}}
 ],
 people:[
  {id:'pekka',name:'Pekka Salonen',sex:'m',age:44,trade:'assayer',looks:'acid-stained wool apron, brass balance case, calm sharp blue eyes',temper:'focused',
   day:[[6,'assay','crushes ore'],[10,'assay','runs furnace'],[13,'cabin','eats'],[15,'cores','tags samples'],[19,'assay','writes notes'],[22,'cabin']],
   home:'cabin',
   trade:{sells:{nickel:2,bar:3,nsteel:1,ore:4},buys:{nickel:4,ore:6,garnet:3,soapstone:4}},
   lines:{
    hello:['Do not touch the little clay crucibles. They stay hot enough to scorch leather an hour after the coal looks black.','See that rust-red streak in the dark rock? Pyrrhotite and pentlandite. Sudbury nickel did not stop at the railway tracks.','Speak plain. My balance weighs grains of metal, not investor promises.'],
    again:['Somebody slipped onto my jetty in the dark Tuesday and lifted my best core-bag and assay notebook.','Bring clean nickel ore or garnet rock and I will pay honest coin without blinking.'],
    evening:['I weigh the cooled buttons by lantern light while the island goes quiet.'],
    rain:['Wet granite shows the red gossan stain twice as clear. Good day for prospecting, miserable day for dry powder.'],
    winter:['We haul our rich bags across the frozen bay to Thornweir before ice-out.'],
    known:['You put the ledger back where honest work put it. Take that nickel steel with my respect.'],
    trouble:['Three claim jumpers in an unmarked grey skiff stole my sealed nickel-assay bag off the pier Tuesday night.','Arthur’s Toronto nephew brought patent-leather boots onto a granite island and then complained the moss was damp.'],
    about:['My cousin Mikko swings the hammer at Boom Narrows. He forged my crushing mortar out of scrap steel.','The painter over on Ochre Ledge sits up late watching channel reflections; he sees every boat that sneaks across West Bay after dark.']
   }},
  {id:'trevor',name:'Trevor Penhallow',sex:'m',age:51,trade:'Cornish miner',looks:'candle-wax drips on his felt hat, short-handled rock hammer, square chin',temper:'blunt',
   day:[[6,'cores','sorts rock'],[9,'assay','drills ledge'],[13,'cabin','eats'],[15,'assay','splits core'],[19,'cabin','smokes'],[22,'cabin']],
   home:'cabin',
   lines:{
    hello:['Thirty years underground from Cornwall to Bruce Mines, and now I am chipping island rock with seagulls criticizing my swing.','Look for the rusty cap-rock. Where iron stains the granite dark brown, dig three feet and ask what lives underneath.','Never trust a rock that glitters too loud. Fool’s gold shouts; good nickel whispers.'],
    again:['Those claim jumpers dropped a canvas bag-tag right beside our pier planks. Sloppy thieves.','Young Nigel asked me yesterday if the nickel comes out already shaped like five-cent pieces. I walked away before I sinned.'],
    evening:['Quiet island dusk beats a wet shaft any night of the week.'],
    rain:['Wet rock hammer slips if you do not wrap the hickory with friction tape.'],
    winter:['We cap the test pits with cedar poles before snow so nobody walks down a six-foot hole in February.'],
    known:['Clean work clearing those rats off the neighbouring rock. Cornish handshake to you.'],
    trouble:['Claim jumpers think stealing a man’s assay book saves them twenty years of blistered hands.','Short on dry blasting caps since the freighter passed us in the fog.'],
    about:['Pekka knows more chemistry in his little finger than half the professors in Toronto.','If you run into the three prospectors up near Rust-Seam in the northwest bush, tell them Trevor says stop boiling beans in their assay kettle.']
   }},
  {id:'nigel',name:'Nigel Finch-Smythe',sex:'m',age:26,trade:'investor’s nephew',looks:'scuffed patent-leather boots, rumpled linen waistcoat, perplexed squint',temper:'flustered',
   day:[[8,'cabin','polishes boots'],[11,'jetty','checks horizon'],[13,'cabin','eats'],[15,'cores','writes letters'],[19,'cabin','swats flies'],[22,'cabin']],
   home:'cabin',
   lines:{
    hello:['My uncle in Toronto assured me Lake Nipissing had a regular packet steamer with brass tea service. I have eaten fried pickerel four days running.','Would you happen to have dry boot-blacking? Granite moss leaves the most stubborn green rim on leather.','Mr. Salonen says the vein is promising, though he refused to let me name the island after my aunt.'],
    again:['Is it normal for blackflies to crawl straight through a woollen cravat?','Trevor tells me not to lean on the rock piles, and Rory tells me not to stand up in the rowboat. Where precisely am I meant to stand?'],
    evening:['The loons sound remarkably like my uncle’s solicitor when a dividend is missed.'],
    rain:['I brought a fine silk umbrella from King Street. The west wind turned it inside out before I left the pier.'],
    winter:['Good heavens, I intend to be safely back beside a coal fireplace well before November!'],
    known:['You actually drove off armed claim jumpers? My uncle will scarcely believe a word of my letter!'],
    trouble:['My spare collars fell out of my valise into the bilge of Rory’s rowboat. They now smell strongly of whitefish.','Every mosquito on West Bay appears to prefer Toronto ankles to Finnish ones.'],
    about:['Rory is an excellent boatman, though he laughs far too readily when my hat blows off.','There is a gentleman from Toronto painting landscapes on Ochre Ledge! At least somebody else west of Veilwater owns a clean waistcoat.']
   }},
  {id:'rory',name:'Rory MacDougall',sex:'m',age:38,trade:'cook & boatman',looks:'knit wool jersey, patched canvas breeches, broad mischievous grin',temper:'cheerful',
   day:[[6,'boathouse','bails skiff'],[9,'cabin','cooks'],[13,'jetty','fishes'],[16,'cabin','fries trout'],[19,'jetty','tends line'],[22,'cabin']],
   home:'cabin',
   trade:{sells:{spitfish:3,chowder:2,fish:4},buys:{grain:3,food:3,sugar:2}},
   lines:{
    hello:['Step light on the pier boards; Nigel dropped his fancy umbrella between the planks and it is still catching minnows underneath.','Fresh pickerel off the drop-off twenty yards east, and strong tea boiled till a horseshoe floats on it.','Good deep cove on our east flank if you are bringing a sailboat in out of a blow.'],
    again:['Nigel asked if the lake ever turns off the wind at night. I told him only on statutory holidays.','Want fried lake trout? Caught it twenty minutes ago off the stern cleat.'],
    evening:['I drop a hand-line off the pier at sunset and listen to Pekka’s furnace cool down.'],
    rain:['Rain makes the pickerel bite right beside the weeds. Fine by me.'],
    winter:['When the assay camp shuts for Christmas I fish through the ice over at Pickerel Shoal.'],
    known:['That was tidy work on the west island. Pekka almost smiled, which for a Finn is practically dancing a jig.'],
    trouble:['Somebody in a low grey skiff bumped our pier in the dark Tuesday night and woke my hound too late.','Nigel accidentally tossed my good brass bailing scoop overboard thinking it was a rusty soup pot.'],
    about:['The fishermen over on Pickerel Shoal island are good mates of mine; we swap salt pork for smoked sturgeon.','You can see Thornweir’s stone walls from the high end of our island on a clear morning.']
   }}
 ],
 jobs:[
  {id:'copper-narrows.claim-jumpers',giver:'pekka',title:'The Stolen Assay Bag',kind:'mystery',
   offer:'Three claim jumpers landed on my pier in the dark and stole my sealed nickel-ore samples and assay ledger. Check the tag they dropped by the jetty, ask the painter on Ochre Ledge which way the boat went, then clear them off the west island.',
   ask:'Track the stolen nickel assays',
   steps:[
    {do:'find',at:'copper-narrows',x:4,z:14,label:'Pick up the torn ore-bag tag',text:'Hooked on a pier nail hangs a waxed canvas tag marked SALONEN #14, streaked with fresh grey skiff paint.',log:'Found a torn assay tag smeared with grey hull paint on Pekka’s jetty.'},
    {do:'ask',who:'ochre-ledge-painters.arthur_v',text:'Arthur taps his brush against his easel. “Grey skiff, three rough men, rowing hard without a lamp? Passed my southern ledge an hour before dawn heading for the flat pine island half a mile west of Red-Rock.”',log:'Arthur Vance saw the grey skiff land on the island west of Red-Rock.'},
    {do:'clear',x:-26499,z:2879,n:3,grade:2,who:'the claim jumpers',log:'Drive off the three claim jumpers camped on the island west of Red-Rock.'},
    {do:'choose',text:'You recovered Pekka Salonen’s nickel assay ledger and rich vein notes. Return everything straight to Pekka, or copy the outlying vein bearing for the struggling prospectors at Rust-Seam Camp first?',
     options:[
      {say:'Return the sealed ledger untouched to Pekka Salonen',end:'returned-to-pekka',then:[
       {do:'ask',who:'copper-narrows.pekka',text:'Pekka inspects the intact wax seal and gives a firm nod. “Honest hands. Take this nickel steel billet and coin; you earned both.”',log:'Returned the sealed assay ledger untouched to Pekka Salonen.'}
      ]},
      {say:'Share the western ridge vein tip with Rust-Seam Prospectors',end:'shared-with-prospectors',then:[
       {do:'ask',who:'rust-seam-prospectors.seppo',text:'Seppo grins wide over the copied bearing. “Ha! So the rust belt really swings north across the burn! Take our spare nickel ore and tools, friend, and tell Pekka his island claim is safe.”',log:'Shared the outlying ridge vein bearing with Rust-Seam Prospectors.'}
      ]}
     ]}
   ],
   reward:{gold:28,nsteel:1,tools:1},after:'The claim jumpers are gone off West Bay, and the assay furnace burns steady again.'}
 ]
}

// ── CAMPS (14) ───────────────────────────────────────────────────────────────

const cedarPointTrappers = {
 id:'cedar-point-trappers',size:'camp',on:'shore',
 name:'Cedar Point Trappers',x:-36280,z:-1530,yaw:3.14,r:16,
 text:'A bark-roofed lean-to tucked under white cedars on a West Arm point, ringed with mink stretchers, steel traps, and a birchbark canoe turned ribs-up above the tide line.',
 buildings:[
  {id:'leanto',type:'leanto',x:0,z:-5,a:0,name:'Trappers’ Lean-To',paint:0x5e4935,seed:71}
 ],
 props:[
  {id:'stretchers',type:'hides',x:-6,z:-2,a:.3},
  {id:'canoe',type:'canoe',x:6,z:8,a:-.4},
  {id:'fire',type:'fire',x:0,z:2,a:0},
  {type:'trap',x:-7,z:4,a:.2},
  {type:'woodpile',x:7,z:-4,a:.5},
  {type:'crates',x:4,z:-2,a:.1},
  {type:'lantern',x:-2,z:0,a:0}
 ],
 finds:[
  {id:'trapper-grease',x:-6,z:-1,y:.4,label:'Check the cedar stretching rack',text:'Tucked behind a weathered mink board sit a tin of waterproofing tallow and two fine pelts left to air.',give:{grease:2,pelt:2}}
 ],
 people:[
  {id:'toussaint',name:'Toussaint Beaudoin',sex:'m',age:53,trade:'winter trapper',looks:'smoked deerskin vest, scarred knuckles, quiet patient eyes',temper:'calm',
   day:[[6,'stretchers','scrapes pelts'],[10,'canoe','checks shore traps'],[13,'fire','boils tea'],[15,'stretchers','oils traps'],[19,'fire','mends moccasins'],[22,'leanto']],
   home:'leanto',
   trade:{sells:{pelt:4,furs:2,hide:3,grease:3,snare:2},buys:{powder:4,shot:4,bannock:3,tools:2}},
   lines:{
    hello:['Step around the greased mink boards, friend; spring sun turns fat rancid if it catches dust.','We work fifty miles of West Arm creek beds all winter, then dry our steel here before the blackflies wake.','A clean skin brings twice the coin at Amateewakea Depot, and no clerk can talk it down.'],
    again:['Got dry powder or fresh bannock? My nephew eats like a bear waking up in April.','Check the lee of that cedar point if you need shelter from a west squall.'],
    evening:['Best hour on the Arm is right after sunset when the beaver start slapping the reed beds.'],
    rain:['Cedar bark sheds a three-day rain better than half the shingled roofs in Veilwater.'],
    winter:['By January we are forty miles north on snowshoes, sleeping in snow trenches with pine boughs under us.'],
    known:['Good to see a steady face come down the cedar point. Sit by the coals if you want tea.'],
    trouble:['Somebody ran a gill-net right across my otter slide east of the narrows and tangled two good pups.','Rust gets into trap springs overnight in this lake damp unless you boil them in hemlock bark.'],
    about:['Gerard at Amateewakea Depot weighs furs honest, though he bargains like every penny comes out of his own teeth.','Do not go poking into the bush east of Shanty Bay; saw a nervous fellow hiding under a rowboat there last week.']
   }},
  {id:'emile',name:'Émile Beaudoin',sex:'m',age:21,trade:'apprentice trapper',looks:'oversized wool cap, quick smile, birchbark whistle on a cord',temper:'eager',
   day:[[6,'fire','stokes kettle'],[9,'canoe','paddles line'],[13,'fire','eats'],[15,'stretchers','cuts stakes'],[19,'canoe','fishes'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Uncle Toussaint says a trapper who makes noise in the bush comes home with thin soup. I am still learning the quiet part.','That cedar canoe weighs forty-two pounds dry! I carried her across three portages without stopping once.','We saw a lynx track big as my palm on the frozen creek behind Boom Narrows in March.'],
    again:['Do you know if there is a dance at Chanter Reach Saturday? Uncle says I have not earned new boots yet.','Watch the shore rocks by the canoe; slimy green moss will put you flat on your back.'],
    evening:['I whittle cedar stretching boards by the fire while Uncle tells stories about the old Hudson’s Bay posts.'],
    rain:['Wet wood smokes right into your eyes no matter which side of the fire you sit on.'],
    winter:['My first winter on the line I froze both ear tips before Christmas. Never forgot my wool toque again.'],
    known:['Hey! Bring any news from the villages? Winter bush makes a man hungry for gossip.'],
    trouble:['A bold red fox stole my breakfast bannock clean out of the tin while I went down to dip water.','My snowshoe lacing rotted through in the wet thaw and needs fresh moosehide rawhide.'],
    about:['If you pass Chanter Reach, tell Odette at the ferry her cousin Émile still owes her two pickerel fillets.','We spotted strange brass survey discs nailed to granite ridges way up north beyond the burn.']
   }}
 ]
}

const rustSeamProspectors = {
 id:'rust-seam-prospectors',size:'camp',on:'bush',
 name:'Rust-Seam Prospectors',x:-39900,z:-10980,yaw:-0.98,r:16,
 text:'Two patched canvas tents pitched beside a rust-streaked granite ridge in the northwest burn country, cluttered with sample sacks, iron hammers, and a blackened bean kettle.',
 buildings:[
  {id:'tent1',type:'tent',x:-4,z:-4,a:.2,name:'Seppo’s Tent',paint:0x9c8b6e,seed:72},
  {id:'tent2',type:'tent',x:5,z:-3,a:-.3,name:'Sample Tent',paint:0x8c7b60,seed:73}
 ],
 props:[
  {id:'fire',type:'fire',x:0,z:2,a:0},
  {id:'kettle',type:'kettle',x:2,z:4,a:0},
  {id:'samples',type:'crates',x:-5,z:4,a:.4},
  {type:'stones',x:6,z:4,a:0},
  {type:'woodpile',x:8,z:-1,a:.2},
  {type:'bench',x:-2,z:5,a:.1},
  {type:'lantern',x:0,z:-1,a:0}
 ],
 finds:[
  {id:'rust-ore-sack',x:-6,z:4,y:.5,label:'Heft the split canvas ore sack',text:'Inside the double-stitched sack sit three heavy lumps of rust-coated nickel ore and a hand-forged wedge.',give:{nickel:2,wedge:1}}
 ],
 people:[
  {id:'seppo',name:'Seppo Korhonen',sex:'m',age:41,trade:'prospector',looks:'iron-grey beard, compass strapped to wrist, leather rock-pouch',temper:'stubborn',
   day:[[6,'fire','boils coffee'],[9,'samples','hammers outcrop'],[13,'kettle','eats beans'],[15,'samples','logs dips'],[19,'fire','reads compass'],[22,'tent1']],
   home:'tent1',
   trade:{sells:{nickel:2,ore:5,garnet:3,wedge:2},buys:{food:4,bannock:3,tools:2,oil:2}},
   lines:{
    hello:['Touch my dip-needle right here and watch it pull down hard. There is nickel-iron under this burnt ridge, sure as granite is cold.','Three summers we have tramped these black spruce swamps eating salt beans and reading rust stains on bare rock.','If you came from Toronto looking to buy our claim for twenty dollars and a handshake, walk straight back south.'],
    again:['Got spare blasting wedges or fresh flour? Carrying fifty pounds of ore samples back to the lake wears out boots fast.','Every time we chip a promising gossan cap, the vein ducks under ten feet of muskeg.'],
    evening:['I lay the fresh rock chips around the fire at dusk so the orange flame catches the brassy sulphide glint.'],
    rain:['Rain washes the grey lichen dark and makes the red iron-cap shine from a hundred yards off.'],
    winter:['In February we drag our heavy bags out on toboggans before the crust goes rotten.'],
    known:['You stood square by working prospectors. Take a seat by our kettle anytime you cross the burn.'],
    trouble:['Trevor Penhallow over on Red-Rock keeps telling folks we boil beans in our assay kettle. It is a perfectly good cast-iron pot!','Claim jumpers from down the bay have been sniffing around the north ridges with fresh blaze-axes.'],
    about:['Pekka Salonen over on Red-Rock Island has the best assay furnace west of Sudbury, even if he guards his bearings like gold.','Follow the brass survey discs east-to-west across the high burn if you want to see where an old prospector hid his sample stash.']
   }},
  {id:'ilmari',name:'Ilmari Mäkinen',sex:'m',age:35,trade:'prospector',looks:'red flannel shirt, soot-streaked forehead, chipped rock-pick',temper:'wry',
   day:[[6,'kettle','stirs oats'],[9,'samples','cracks boulders'],[13,'fire','eats'],[15,'samples','pans creek'],[19,'fire','plays harmonica'],[22,'tent1']],
   home:'tent1',
   lines:{
    hello:['We call this ridge Rust-Seam because everything here turns orange: the granite, the creek water, and our wool socks.','Seppo thinks we are two feet from a mine shaft. Graham thinks we are two feet from a cold supper. Both are usually right.','If you hear singing way off to the west in the bush, that is the old Finnish choir stage the loggers built out of fieldstone.'],
    again:['Do not lean on the sample crates; Seppo has every chip numbered by pace and compass bearing.','I would trade two pounds of pretty pink garnet for a warm loaf of bread right now.'],
    evening:['When the blackflies drop at sundown I blow an old Finnish tune on my tin mouth-organ.'],
    rain:['Canvas tent leaks right over my left boot every storm, no matter how many times I move my bunk.'],
    winter:['Snow covers the rock ledges, which finally forces Seppo to stop chipping granite and cook a proper stew.'],
    known:['Good work out on West Bay! Honest men can sleep easier knowing those skiff thieves are gone.'],
    trouble:['A porcupine chewed halfway through my pick-handle last night just for the salt sweat on the hickory.','We are down to our last tin of lamp oil and ten miles from the nearest store.'],
    about:['Our countrymen clearing the railway test grade northwest of here built a real stone bread-oven in the middle of the bush.','Arthur McKinnon’s survey crew south of us keeps yelling that our iron seams pull their compasses five degrees off north.']
   }},
  {id:'graham',name:'Graham Reid',sex:'m',age:48,trade:'camp cook & packer',looks:'greasy canvas apron, crooked pipe, thick forearms',temper:'practical',
   day:[[6,'kettle','makes coffee'],[10,'fire','splits birch'],[13,'kettle','serves beans'],[16,'samples','packs sacks'],[19,'fire','bakes bannock'],[22,'tent2']],
   home:'tent2',
   lines:{
    hello:['Beans in the morning, beans at noon, and fried salt pork when somebody shoots a grouse. Still beats hauling ore underground.','A prospector’s boots go before his pick does. I keep leather patches and copper rivets in my pack at all times.','Keep your pack off the damp moss unless you enjoy sleeping in a cold puddle.'],
    again:['If you see a black bear wandering past our bacon sack, bang the frying pan hard and yell in Scottish.','Still waiting on fresh salt and sugar from Amateewakea Depot.'],
    evening:['Nothing smells finer in burnt bush than birch smoke and bannock browning in a tilted skillet.'],
    rain:['I rig a tilted oilcloth over the kettle so the soup does not turn into thin dishwater.'],
    winter:['Frozen beans bounce off the plate like buckshot if you step three paces away from the coals.'],
    known:['Pull up a log, friend. There is hot coffee in the pot and real fatback in the pan tonight.'],
    trouble:['Ilmari dropped my only good tin ladle down a ten-foot prospect pit and swore the rock jumped up to grab it.','Blackflies up in this burn bite clean through a double-folded neckerchief.'],
    about:['If you need dry bread and good company, walk northwest to the railway navvies; those Italian boys bake loaves that make a grown man weep.','Never trust a rock that glitters yellow in creek mud; trust the dull heavy grey chunk that bends your shovel.']
   }}
 ]
}

const chainmenFlycamp = {
 id:'chainmen-flycamp',size:'camp',on:'bush',
 name:'Lost Chainmen’s Fly-Camp',x:-28980,z:6380,yaw:1.82,r:16,
 text:'A hastily pitched survey tent beside a mossy granite shelf south of Thornweir, surrounded by tangled brass measuring chains, red rag blazes, and damp field notebooks.',
 buildings:[
  {id:'tent',type:'tent',x:0,z:-4,a:0,name:'Fly-Camp Tent',paint:0x9d9078,seed:74}
 ],
 props:[
  {id:'fire',type:'fire',x:0,z:3,a:0},
  {id:'gear',type:'crates',x:-5,z:0,a:.3},
  {type:'bench',x:4,z:2,a:-.2},
  {type:'woodpile',x:6,z:-3,a:.4},
  {type:'lantern',x:-2,z:2,a:0},
  {type:'stones',x:-6,z:-5,a:0}
 ],
 finds:[
  {id:'survey-pegs',x:-5,z:1,y:.5,label:'Gather the dropped cedar line-pegs',text:'Beside a tangled steel tape sit a bundle of pointed cedar survey pegs and a spare bottle of waterproof ink.',give:{peg:3,ink:1}}
 ],
 people:[
  {id:'percy',name:'Percy Halloway',sex:'m',age:23,trade:'head chainman',looks:'muddy riding breeches, brass plumb-bob on belt, anxious brow',temper:'flustered',
   day:[[6,'gear','checks compass'],[9,'fire','reads notes'],[13,'fire','eats'],[15,'gear','coils chain'],[19,'fire','argues bearing'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Wait! Do not move! Does that granite ridge to the north look three chains high to you, or did we cross the same beaver swamp twice?','Mr. McKinnon told us to run a straight south line from Meridian Depot and meet the boat at Thornweir. We have been walking south for three days and somehow found more bush.','My needle swung twelve degrees west this morning. Either the pole moved or we are standing on half a million tons of iron.'],
    again:['Tell me honestly: how far north is Thornweir from here? Alec refuses to let me climb another pine tree to check.','I broke three pencil points trying to reconcile Tuesday’s chained footage with Wednesday’s swamp detour.'],
    evening:['We light a tall birch fire every night hoping somebody on the Thornweir road spots the smoke.'],
    rain:['All our red linen line-ribbons bled pink straight into my field ledger.'],
    winter:['If we are still lost in November I am marrying a beaver and living in a lodge.'],
    known:['Thank heavens you know these ridges! Mr. McKinnon will still skin us, but at least we will arrive before our boots rot.'],
    trouble:['We lost the front brass tally-pin somewhere in an alder thicket two miles back and had to count paces with pinecones.','Down to six stale oatcakes and half a tin of lukewarm tea.'],
    about:['Arthur McKinnon runs Base-Line Survey Depot way up northwest of the lake. Brilliant engineer, terrifying temper.','Alec swears he heard an ox-bell ringing in the granite hollow east of here last night, though there is not a farm for two miles.']
   }},
  {id:'alec',name:'Alec MacPherson',sex:'m',age:27,trade:'rear chainman',looks:'rolled shirt-sleeves, bush hat full of spruce needles, dry grin',temper:'dry',
   day:[[6,'fire','boils tea'],[10,'gear','sharpen stakes'],[13,'fire','eats'],[16,'gear','patches boots'],[19,'fire','whittles'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Percy insists we are not lost, merely temporarily unacquainted with the meridian. Same difference when the bacon runs out.','I told him Tuesday that walking around a beaver pond clockwise does not keep you on due south. He had the compass, so I carried the axe.','Sit down if you want bitter tea. At least the moss here is dry enough to sit on.'],
    again:['If you head up to Meridian Depot before we do, tell Nellie our cook we did not drown, we just took the scenic route.','Caught a fat grouse with a thrown spruce knot this morning, so nobody starves tonight.'],
    evening:['Best part of being lost in the shield is nobody can hand you another hundred-foot chain to drag through alder brush.'],
    rain:['I cut cedar boughs three inches thick under the tent floor so Percy stops floating away in his sleep.'],
    winter:['Survey pay is fine until your brass chain freezes straight to your bare thumb.'],
    known:['Much obliged for the bearing north. I might even let Percy keep his compass till we hit the road.'],
    trouble:['My axe helve split right below the eye chopping dry tamarack for the fire.','Percy stepped straight into a hornets’ nest measuring a cedar witness-tree yesterday and ran two hundred yards without dropping his notebook.'],
    about:['There is a tall beaver dam reinforced with cut cedar poles east of us where walkers cross the creek dry-shod.','Bouchard’s farm lies north-northeast past the Thornweir road if you are looking for real bread and fresh milk.']
   }}
 ]
}

const ochreLedgePainters = {
 id:'ochre-ledge-painters',size:'camp',on:'island',
 name:'Ochre Ledge Painters',x:-33716,z:2322,yaw:0.39,r:15,
 text:'A high red-granite island shelf in West Arm where a Toronto landscape painter works beneath a rigged oilcloth lean-to while his canoe guide boils pickerel over birch coals.',
 buildings:[
  {id:'leanto',type:'leanto',x:-2,z:-4,a:.1,name:'Painters’ Tarp',paint:0x8a7d65,seed:75}
 ],
 props:[
  {id:'easel',type:'easel',x:4,z:2,a:-.3},
  {id:'canoe',type:'canoe',x:5,z:12,a:.4},
  {id:'fire',type:'fire',x:-4,z:3,a:0},
  {type:'crates',x:-5,z:-1,a:.2},
  {type:'bench',x:1,z:4,a:0},
  {type:'lantern',x:2,z:-1,a:0}
 ],
 finds:[
  {id:'linseed-box',x:-5,z:0,y:.5,label:'Peek inside the varnished paintbox',text:'Between squeezed tubes of yellow ochre and Prussian blue lie a fresh bottle of lamp oil and fine ink.',give:{oil:2,ink:1}}
 ],
 people:[
  {id:'arthur_v',name:'Arthur Vance',sex:'m',age:39,trade:'landscape painter',looks:'paint-daubed linen smock, round wire spectacles, ochre on his thumb',temper:'absorptive',
   day:[[6,'easel','paints dawn'],[10,'easel','mixes ochre'],[13,'fire','eats fish'],[15,'easel','sketches pines'],[19,'easel','catches sunset'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Do not stand between my easel and that wind-bent jackpine! I have ten minutes before the cloud shadow kills the cobalt on the water.','Toronto critics think Canadian rock is dull grey. Look at this island ledge in morning light: raw sienna, burnt umber, violet in every crack.','My canvas boards smell of pine smoke and fried whitefish now, which frankly improves the varnish.'],
    again:['Hold still a moment; the silhouette of a traveler against West Arm granite has splendid weight.','Felix thinks I am mad for sitting still four hours while blackflies eat my wrists, yet he keeps paddling me to better islands.'],
    evening:['I stay up late on this south ledge watching the moonlight cut silver across West Bay. Nothing passes on the water without my seeing it.'],
    rain:['A rain squall over wet granite is the finest subject in Ontario, provided my oilcloth stays tied down.'],
    winter:['I take my oil sketches back to my King Street studio in November and paint big six-foot canvases from them while snow hits the skylight.'],
    known:['So those thieves really did hide out on the pine island west of Red-Rock! I am glad my night watch helped Mr. Salonen.'],
    trouble:['A gust tipped my wet cedar-panel sketch face-down into the juniper moss yesterday; now it has real lichen in the foreground.','Almost out of turpentine and clean linen rags.'],
    about:['Young Nigel over at Red-Rock Assay Landing waved at us from his rowboat wearing a stiff collar in ninety percent humidity. Brave soul.','The timber-tug steam winch up at Boom Narrows would make a magnificent industrial study if the smoke ever cleared.']
   }},
  {id:'felix',name:'Félix Desrosiers',sex:'m',age:34,trade:'canoe guide',looks:'red sash, sun-darkened forearms, amused half-smile',temper:'impatient',
   day:[[6,'fire','boils coffee'],[9,'canoe','fishes cove'],[13,'fire','fries pickerel'],[16,'canoe','checks painter line'],[19,'fire','smokes pipe'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Four dollars a day to paddle a grown man from rock to rock so he can stare at crooked pine trees! Easiest wages I ever earned, if my legs did not fall asleep waiting.','Watch your footing stepping off the water onto this ochre rock; wet lichen is slicker than tallow.','Mr. Vance pays steady and never tips the canoe, though once he leaned out to sketch a loon and dunked his whole box of blue paint.'],
    again:['Want fried pickerel? Caught two off the drop-off while Mr. Vance was arguing with a cloud.','We move camp east toward Chanter Reach as soon as he finishes this red sunset study.'],
    evening:['Once the light dies Mr. Vance finally puts down his brushes and listens to me play cards by the lantern.'],
    rain:['I keep the canoe pulled high and tied to a cedar root before a west blow rolls up the Arm.'],
    winter:['Come freeze-up I drop Mr. Vance at the North Bay train and go back to guiding trappers on the French River.'],
    known:['Good job clearing those claim jumpers off the bay. Thieves in unlit skiffs give honest boatmen a bad name.'],
    trouble:['Blackflies chewed my ankles raw while I had to sit dead still holding the bow steady in a crosswind for a sketch.','Broke my spare ash paddle blade levering us off a hidden boulder in Big Cut.'],
    about:['My cousins Alcide and Gaston run freight canoes out of Shanty Bay south of here; nobody knows the French River rapids better.','If you paddle east past the narrows, shout toward the curved granite cliff at Echo Amphitheatre and hear yourself answer back twice.']
   }}
 ]
}

const stumpRoadLoggers = {
 id:'stump-road-loggers',size:'camp',on:'road',
 name:'Stump-Road Cutters',x:-24261,z:-7067,yaw:1.96,r:18,
 text:'A timber-crew camp pitched in a dry clearing off the north bush road, with a heavy canvas sleeping tent, an ox team chewing hay beside a loaded runner-sledge, and stacked pine bolts.',
 buildings:[
  {id:'bigtent',type:'bigtent',x:-4,z:-4,a:.15,name:'Cutters’ Tent',paint:0x8c7f67,seed:76},
  {id:'leanto',type:'leanto',x:7,z:-3,a:-.3,name:'Cook Fly',paint:0x634d39,seed:77}
 ],
 props:[
  {id:'sledge',type:'sledge',x:0,z:5,a:.2},
  {id:'fire',type:'fire',x:5,z:3,a:0},
  {id:'woodpile',type:'woodpile',x:-8,z:2,a:.4},
  {type:'sawhorse',x:-6,z:-9,a:.1},
  {type:'barrels',x:8,z:1,a:0},
  {type:'trough',x:-5,z:8,a:.1},
  {type:'lantern',x:2,z:1,a:0}
 ],
 beasts:[{kind:'ox',x:-6,z:6,n:2}],
 finds:[
  {id:'loggers-wedges',x:-7,z:2,y:.6,label:'Check the notched pine butt-log',text:'Driven into a pitchy stump sit two forged felling wedges and a spare timber peg.',give:{wedge:2,peg:1}}
 ],
 people:[
  {id:'big_dan',name:'“Big Dan” MacIntyre',sex:'m',age:46,trade:'camp boss',looks:'broad wool suspenders, red beard, thick calloused fists',temper:'commanding',
   day:[[6,'sledge','checks yoke'],[9,'woodpile','scales timber'],[13,'leanto','eats'],[15,'woodpile','marks bolts'],[19,'fire','tallies board-feet'],[22,'bigtent']],
   home:'bigtent',
   lines:{
    hello:['Keep clear of the brindle ox’s hind legs if you value your kneecaps. He kicks first and asks your parish second.','We finished the winter haul off the north ridge a week early and stopped here to grease runners before the spring river drive.','Four hundred white-pine sawlogs skidded down that stump road without a single broken chain. Not bad for a five-man crew.'],
    again:['Seen any company scaler coming up from Veilwater? My crew wants their winter tally paid in coin, not store script.','Watch the road north of here; frost heaves popped half the cedar corduroy clean out of the ditch.'],
    evening:['Once the oxen are watered and rubbed down, we sit around the spruce blaze and argue who cut the fattest pine.'],
    rain:['Wet clay turns this tote-road into axle-deep soup. Better to sit under canvas and grind axes.'],
    winter:['At twenty below you pour boiling water over the iced ruts at midnight so the sled runners glide like glass at dawn.'],
    known:['Heard you lent a steady hand down at Boom Narrows. Any friend of timber crews gets hot tea at my fire.'],
    trouble:['One of our sled runners cracked a beech shoe hitting a hidden granite knob above the mile-rock.','Company clerk shorted us half a keg of molasses and swore the ledger balanced.'],
    about:['Just south down this tote-road sits the painted Three-Way Mile-Rock. Somebody wrote “Nowhere 0 mi” at the bottom and nobody ever painted it out.','Oskari here swings an axe faster than two ordinary men, and he does not waste six words a day doing it.']
   }},
  {id:'eugene',name:'Eugène Lépine',sex:'m',age:32,trade:'ox teamster',looks:'braided leather goad, sheepskin vest, easy whistling grin',temper:'easygoing',
   day:[[6,'sledge','waters oxen'],[9,'sledge','greases runners'],[13,'leanto','eats'],[15,'sledge','mends harness'],[19,'fire','sings shanty'],[22,'bigtent']],
   home:'bigtent',
   lines:{
    hello:['These two red oxen pull straighter than any steam engine, long as you speak to them in French and give them turnip peels on Sunday.','A horse panics when a log jams on a steep pitch; an ox just leans his neck deeper into the bow and waits for the chains to sing.','Step up if you want a mug of spruce tea. Sammy boiled it strong enough to tan cowhide.'],
    again:['Keep your boots dry; the mud hollow south of here eats rubber overshoes whole.','My off-ox Barnabé likes his ears scratched right behind the brass horn-knobs.'],
    evening:['After dark I sing the old Ottawa Valley shanty ballads while the oxen chew their cud behind the tent.'],
    rain:['I throw oiled canvas over the ox yokes in rain so wet wood does not gall their necks come morning.'],
    winter:['You see steam rising ten feet off an ox team’s backs on a crisp January morning. Finest sight in the woods.'],
    known:['Safe road to you, friend. If you pass a stray red-and-white ox down Veilwater way, tell him Barnabé sends regards.'],
    trouble:['Need two yards of stout hemp rope to replace a frayed trace-line before we pull out.','Young Sammy tried to yoke the off-ox backwards yesterday and nearly got launched into the woodpile.'],
    about:['Down the Veilwater-Thornweir road some poor farmer’s ox bolted last month and left a trail of chewed wood and spilled cider all the way into the bush.','If you need dry split birch charcoal, there is an old burner’s ring a mile north up this tote-road.']
   }},
  {id:'oskari',name:'Oskari Virtanen',sex:'m',age:38,trade:'feller',looks:'double-bit axe gleaming like silver, shaved chin, calm stare',temper:'taciturn',
   day:[[6,'woodpile','hones axe'],[9,'woodpile','splits pine'],[13,'leanto','eats'],[15,'woodpile','notches bolts'],[19,'fire','whittles wedge'],[22,'bigtent']],
   home:'bigtent',
   lines:{
    hello:['Sharp axe saves the back. Dull axe makes a loud man.','Pine on this ridge grew straight and tight-ringed. Good mast timber.','Sit. Warm yourself.'],
    again:['Do not touch the edge of that double-bit. Just honed her on oilstone.','Good birch firewood here. Burns hot, little smoke.'],
    evening:['Firewood stacked, blade oiled. Good day.'],
    rain:['Rain dulls the grindstone less than dry grit does.'],
    winter:['Frozen spruce rings like iron when the bit bites clean.'],
    known:['You work steady. Good.'],
    trouble:['Knotty hemlock cracked my spare hickory handle.','Too many city clerks measuring trees they never felled.'],
    about:['My cousin Mikko works the smithy at Boom Narrows. Fine ironwork.','Old hemlock-bark peelers camp west of here in the timber; smell the tannin on a west breeze.']
   }},
  {id:'pat',name:'Pat Corrigan',sex:'m',age:29,trade:'swamper',looks:'patched corduroy trousers, grin missing one side tooth, battered cap',temper:'jovial',
   day:[[6,'fire','chops kindling'],[9,'woodpile','clears brush'],[13,'leanto','eats'],[16,'sledge','packs chains'],[19,'fire','tells yarns'],[22,'bigtent']],
   home:'bigtent',
   lines:{
    hello:['Swamper’s job is clearing every alder stub, windfall, and boulder out of the skidway so the teamster gets all the glory!','Careful where you step near the cook-fly; Sammy buried his bean pot in hot coals there and gets murderous if you kick dirt in it.','We raced a birch log down the north slope in February and beat it by three yards. Only lost one boot-heel doing it.'],
    again:['Got any tobacco or fresh news from Veilwater? Big Dan only lets us into town when the ice breaks.','Oskari spoke nine whole words at breakfast today; we figured it must be his birthday.'],
    evening:['I keep the evening yarn going till Big Dan throws a pine knot at my shins and tells us to turn in.'],
    rain:['Nothing wets a man faster than brushing wet spruce boughs with your shoulders all morning.'],
    winter:['My wool mitts froze into two solid lobster claws after a January thaw. Had to thaw them over Sammy’s stove.'],
    known:['Pull up a stump! Any traveler who knows these back roads is welcome at the Cutters’ fire.'],
    trouble:['Snapped two links off our best skidding chain hauling out a forty-inch butt log.','Mice ate straight through my Sunday socks inside the big tent.'],
    about:['There is a fine cedar shaving-horse left standing half a mile up the tote-road where old fence-makers used to split rails.','Down south past Veilwater sits Granite Bench; those quarrymen swing heavier hammers than we do, God bless them.']
   }},
  {id:'sammy',name:'Sammy Tremblay',sex:'m',age:17,trade:'cookee',looks:'flour-dusted apron, horn bugle at hip, bright energetic eyes',temper:'lively',
   day:[[5,'leanto','lights cookfire'],[8,'fire','bakes bannock'],[12,'leanto','dishes stew'],[15,'fire','hauls water'],[18,'leanto','serves supper'],[22,'leanto']],
   home:'leanto',
   trade:{sells:{bannock:4,peasoup:3,sprucebeer:2},buys:{meat:4,berries:4,wood:4}},
   lines:{
    hello:['Hands out of the cookie tin till Big Dan blows the dinner horn! Oh, you are a traveler? Well, you can buy a hot bannock then.','I feed five hungry shantymen three times a day over an open birch pit and have not burned the pea soup since Tuesday.','When I save forty dollars I am buying a proper sheet-iron stove and opening a cook-shack on the river.'],
    again:['Fresh split-pea soup with salt pork bubbling in the kettle right now if you are hungry!','Do not let Pat tell you I put sawdust in the gingerbread. That was ginger root!'],
    evening:['Once the tin plates are scoured with sand and ash, I finally get ten minutes to sit down and eat my own supper.'],
    rain:['Trying to bake raised biscuits under a canvas fly in a gale teaches a boy fast footwork.'],
    winter:['In January the molasses barrel turns thick as tar and you have to slice it with a butter knife.'],
    known:['Here, traveler, take the crisp corner piece off the bannock pan!'],
    trouble:['A bold raccoon figured out how to lift the stone off my dried-apple bucket last night.','Running low on fresh venison or grouse; the crew is starting to glare at the salt-pork barrel.'],
    about:['Old Pierre’s farm down the Thornweir road makes the best maple sugar west of Veilwater.','Sometimes a peddler’s tin cart rattles past the south junction selling brass ladles and cinnamon drops.']
   }}
 ]
}

const ballastNavvies = {
 id:'ballast-navvies',size:'camp',on:'bush',
 name:'Branch-Line Navvies',x:-41400,z:-13000,yaw:2.58,r:18,
 text:'A tidy railway-grade camp high in the far northwest bush where Italian and Finnish navvies clear rock cuts and bake crusty loaves in a dome-shaped fieldstone oven.',
 buildings:[
  {id:'tent1',type:'tent',x:-5,z:-4,a:.2,name:'Pietro’s Tent',paint:0x948368,seed:78},
  {id:'tent2',type:'tent',x:6,z:-4,a:-.25,name:'Mikkel’s Tent',paint:0x877a63,seed:79}
 ],
 props:[
  {id:'oven',type:'stones',x:0,z:4,a:0},
  {id:'fire',type:'fire',x:1,z:3,a:0},
  {id:'cart',type:'cart',x:-7,z:4,a:.5},
  {type:'crates',x:6,z:3,a:-.2},
  {id:'woodpile',type:'woodpile',x:8,z:-1,a:.3},
  {type:'bench',x:-2,z:1,a:0},
  {type:'lantern',x:0,z:-2,a:0}
 ],
 finds:[
  {id:'navvy-bread-tin',x:2,z:4,y:.5,label:'Open the warm tin beside the stone oven',text:'Wrapped in a clean cotton cloth sit two crusty hearth loaves and a spare iron wedge.',give:{bannock:2,wedge:1}}
 ],
 people:[
  {id:'pietro',name:'Pietro Bellini',sex:'m',age:36,trade:'stone-oven baker & navvy',looks:'flour on dark moustache, corduroy cap, warm lively hands',temper:'warm',
   day:[[5,'oven','fires stone dome'],[9,'oven','bakes loaves'],[13,'fire','shares lunch'],[15,'cart','splits ballast'],[19,'oven','tends dough'],[22,'tent1']],
   home:'tent1',
   trade:{sells:{bannock:5,stew:3,oil:2},buys:{grain:5,meat:4,berries:3}},
   lines:{
    hello:['Smell that? Real wheat crust baked on hot granite stone, forty miles from the nearest locomotive!','The railway bosses sent us out to test a branch-line grade through these hills, then forgot to send the cook-car. So I built a proper Italian oven out of shield rock.','Sit by the dome, traveler. A man who walks this far into the northwest bush deserves warm bread.'],
    again:['Enzo and Mikkel argue all day about rock blasting, then fall dead silent the minute I pull fresh loaves from the ash.','Bring flour or grain anytime and I will trade you hot bread straight off the paddle.'],
    evening:['We rake out the birch coals at dusk and roast salt beef and wild onions inside the warm stone mouth.'],
    rain:['Good clay chinking keeps the oven dry inside even in a cloudburst. Better roof than our tents!'],
    winter:['In snow you cannot dig ballast, so we pile dry birch four cords high and bake for every trapper who passes on snowshoes.'],
    known:['Welcome back, friend! Wait two minutes and the second batch comes out golden brown.'],
    trouble:['That granite knob on the north stake-line ate four steel drill points before we cracked a yard of grade.','Our freight wagon from Sudbury got stuck in the spring thaw and left us short on lamp oil.'],
    about:['Seppo’s Finnish prospectors camp two miles southeast of here; they smell our bread on a northwest wind and come running with nickel ore to trade.','Way down south at Finnish Choir Stage our friends stacked fieldstones so their singing carries across the spruce hollow.']
   }},
  {id:'enzo',name:'Enzo Conti',sex:'m',age:25,trade:'drill runner',looks:'dusty wool scarf, sledgehammer over shoulder, bright dark eyes',temper:'boisterous',
   day:[[6,'fire','drinks coffee'],[9,'cart','swings sledge'],[13,'fire','eats bread'],[15,'cart','loads barrow'],[19,'fire','plays cards'],[22,'tent1']],
   home:'tent1',
   lines:{
    hello:['Boom goes the black powder, clink goes the steel bar, and one more foot of Ontario granite gives way to the railway!','Pietro says my singing scares the moose away. Good! More blueberries for us!','You ever swing an eight-pound hammer all morning on hard pink gneiss? Builds arms like oak stumps.'],
    again:['Watch the wheel-barrow by the cart; I cracked the left spoke hauling wet trap-rock.','Tell me the truth: is Pietro’s stone-oven bread better than anything in Veilwater? Of course it is!'],
    evening:['After supper we play scopa on an upturned dynamite crate by lantern light.'],
    rain:['Wet rock makes the drill steel stick in the bore-hole. Nasty work.'],
    winter:['When frost locks the ground solid we pack our drills and head south to the rail yards until April.'],
    known:['Hey! The traveler returns! Pull up a crate and share our wine-water and bread!'],
    trouble:['I tore the sole clean off my left hobnail boot kicking a jammed crowbar loose.','Blackflies up here must be cousins to the hornets back in Calabria.'],
    about:['Mikkel hardly talks while working, yet he spots a natural rock seam ten seconds before anyone else lifts a sledge.','If you head south toward the lake, Amateewakea Depot has dry boats and strong rope.']
   }},
  {id:'mikkel',name:'Mikkel Laine',sex:'m',age:42,trade:'rock blaster',looks:'heavy canvas mittens, neat iron-grey hair, steady squinting eyes',temper:'measured',
   day:[[6,'cart','checks powder'],[9,'cart','sets charges'],[13,'fire','eats'],[15,'cart','clears cut'],[19,'fire','mends boots'],[22,'tent2']],
   home:'tent2',
   lines:{
    hello:['Keep open flames clear of the green crate by the cart; that holds dry fuse and blasting caps.','Granite has grain like wood, if you take two minutes to read it instead of beating it blind.','Pietro feeds us better than any railway contractor in Ontario. That is why we stay out here in the flies.'],
    again:['Test grade runs smooth along the high ridge once you dodge the two muskeg sinks.','Bring spare wedges or steel bars if you pass through again; rock eats iron fast.'],
    evening:['I sit back from the fire and listen to Enzo and Jussi trade songs in two languages nobody else understands.'],
    rain:['Damp powder misfires. On wet days we dress stone for drainage culverts instead.'],
    winter:['Cold steel snaps brittle at twenty below unless you warm the bits by the coals first.'],
    known:['Good traveling to you. Stay on the high ridges heading south; the low flats are soft.'],
    trouble:['We found a rusted survey stake half a mile west that disagrees with the contractor’s blue map by forty yards.','Need fresh beeswax to waterproof our fuse ends in this damp weather.'],
    about:['Down southwest on the ridge lies the stone stage our countrymen built for Sunday choir practice. Fine echo off the rock wall.','The prospectors at Rust-Seam Camp are good neighbours; we trade bread for dry kindling and gossip.']
   }},
  {id:'jussi',name:'Jussi Koskinen',sex:'m',age:28,trade:'grade clearer',looks:'broad shoulders, rolled flannel sleeves, quick friendly grin',temper:'cheerful',
   day:[[6,'woodpile','splits birch'],[9,'cart','grubs stumps'],[13,'fire','eats'],[15,'woodpile','cuts ties'],[19,'fire','sings tenor'],[22,'tent2']],
   home:'tent2',
   lines:{
    hello:['Stumps out, boulders rolled, cedar ties stacked neat! By the time the surveyors decide where the tracks actually go, we will have built them a highway!','I taught Pietro three Finnish words and he taught me how to knead bread dough without sticking my elbows to the table. Fair trade!','Watch the burnt jackpine snags north of camp; wind brings them down without warning.'],
    again:['We cut forty straight tamarack ties this week just waiting for the branch-line steel to arrive.','Ever hear a four-man choir sing in a spruce clearing? Come back Sunday afternoon and you will.'],
    evening:['Pietro’s stone oven keeps the whole clearing warm long after sunset.'],
    rain:['Wet clay sticks ten pounds to every boot heel while you haul brush.'],
    winter:['Skiing across these frozen ridges in January beats slogging through June blackflies any day.'],
    known:['Good to see a friendly face up on the grade! Take a warm crust for the trail.'],
    trouble:['My grub-hoe handle snapped clean on an old white-pine taproot thick as my thigh.','Wolves circled the far edge of the burn last night howling at Pietro’s roasting pork.'],
    about:['There is a fine blueberry barren down the burnt ridge south of us; come August you can scoop berries by the hatful.','Base-Line Survey Depot sits a long walk southeast if you need fresh charts or compass work.']
   }}
 ]
}

const pickerelShoalCamp = {
 id:'pickerel-shoal-camp',size:'camp',on:'island',
 name:'Pickerel Shoal Camp',x:-26315,z:1886,yaw:3.53,r:16,
 text:'A breezy West Bay fishing island lined with cedar net-reels, salted fish barrels, and tarred rowboats pulled up on pale granite slabs.',
 buildings:[
  {id:'leanto',type:'leanto',x:-3,z:-4,a:.1,name:'Salting Shelter',paint:0x6b5c49,seed:80},
  {id:'tent',type:'tent',x:5,z:-4,a:-.25,name:'Fishers’ Tent',paint:0x8c816d,seed:81}
 ],
 props:[
  {id:'nets',type:'nets',x:-6,z:4,a:.3},
  {id:'rack',type:'fishrack',x:5,z:3,a:-.2},
  {id:'boat',type:'rowboat',x:0,z:11,a:.15},
  {id:'fire',type:'fire',x:0,z:2,a:0},
  {type:'barrels',x:-4,z:1,a:0},
  {type:'crates',x:4,z:0,a:.2},
  {type:'lantern',x:1,z:0,a:0}
 ],
 finds:[
  {id:'pickerel-keg',x:-4,z:2,y:.6,label:'Lift the loose lid on the brine keg',text:'Packed cleanly on birch bark inside lie two smoked whitefish fillets and a fresh coil of fishing twine.',give:{whitefish:2,fish:2}}
 ],
 people:[
  {id:'angus',name:'Angus MacLeod',sex:'m',age:52,trade:'net captain',looks:'tarred oilskin trousers, silver beard, weathered salt-squint',temper:'crusty',
   day:[[5,'boat','lifts gill-nets'],[9,'rack','cleans whitefish'],[13,'fire','eats chowder'],[15,'nets','mends twine'],[19,'boat','sets night line'],[22,'tent']],
   home:'tent',
   trade:{sells:{whitefish:4,fish:6,spitfish:3,chowder:2},buys:{wood:4,bannock:3,oil:3,cloth:2}},
   lines:{
    hello:['Mind the drying gill-nets; a boot spur tears thirty minutes of honest knotting in half a second.','Best pickerel and sturgeon shoal on the west side of Lake Nipissing lies forty fathoms off our lee rocks.','We salt whitefish in hardwood barrels and ship them straight to Thornweir before the ice-house runs warm.'],
    again:['Want fresh lake whitefish or a bowl of hot chowder? Caught off the shoal at sunrise.','West wind chops up nasty between here and Red-Rock Island; wait for the evening lull if you are paddling light.'],
    evening:['I sit by the net-reel at sunset tying lead sinkers while the gulls fight over fish heads on the flat rock.'],
    rain:['Fish do not care a fig about rain, and neither does good linseed oilskin.'],
    winter:['We haul our shanty sled out across the frozen bay and set nets right under three feet of blue ice.'],
    known:['Good work driving off those unlit skiff rats west of Red-Rock. They cut two of my buoy lines last week too.'],
    trouble:['Sturgeon six feet long rolled straight through my best linen gill-net at dawn and took forty meshes with him.','Running low on dry white-oak barrel hoops since the cooper at Veilwater raised his price.'],
    about:['Rory MacDougall over on Red-Rock Island trades us salt pork for smoked sturgeon every Friday.','The ice-cutters over on the inner shore north of here store winter blocks we buy in July to keep our fish firm.']
   }},
  {id:'rejean',name:'Réjean Gagné',sex:'m',age:30,trade:'boatman & salter',looks:'rolled wool sleeves, broad wooden salting scoop, lively eyes',temper:'brisk',
   day:[[5,'boat','rows nets'],[10,'leanto','packs barrels'],[13,'fire','eats'],[15,'rack','smokes sturgeon'],[19,'fire','plays fiddle'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Salt first, split fish flat, pack tight, head the barrel before noon! That is how you keep lake whitefish sweet all summer.','Never buy fish from a man who hides his barrels in the sun. Ours stay under cedar shade and wet burlap.','We pulled a forty-pound sturgeon off the south drop-off Tuesday; took both of us and an oar to boat him!'],
    again:['Step careful around the smoking rack unless you want your coat smelling like alder smoke for a week.','Got any fresh bannock or sugar? Living on fish chowder makes a man dream of pie.'],
    evening:['I saw a quick reel on my tin fiddle after supper while Boyd argues with the loons.'],
    rain:['Rain keeps the flies off the fish rack, which is the one mercy it brings.'],
    winter:['Winter ice fishing pays double, though your knuckles crack open hauling wet twine at ten below.'],
    known:['Glad to see a straight shooter stepping ashore. Grab a smoked whitefish for the boat!'],
    trouble:['A bold mink swam out from the mainland shore and stole three dressed pickerel right off my salting plank.','One of our tarred skiffs sprung a garboard seam bumping a sunken timber crib north of here.'],
    about:['Look north across the water toward Submerged Crib Isle; old boom-men built a timber pier there twenty years ago and the ice pushed half of it under.','You can hear the quarry bells from Granite Bench carrying right across the water on a still foggy morning.']
   }},
  {id:'boyd',name:'Boyd Henderson',sex:'m',age:22,trade:'net mender',looks:'bone netting shuttle behind ear, freckles, torn straw hat',temper:'chatty',
   day:[[6,'nets','knots twine'],[10,'boat','bails skiff'],[13,'fire','eats'],[15,'nets','tars floats'],[19,'fire','stokes embers'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Watch how fast a bone shuttle flies once your fingers learn the knot! Half a mile of linen mesh mended before supper.','Angus says if I drop one more cork float overboard he is tying me to the anchor stone as a channel buoy.','Seen the big osprey nest on the dead pine across the channel? That bird fishes better than all three of us put together.'],
    again:['Want to buy fresh pickerel? Or swap news from Thornweir? We have not seen a newspaper in three weeks.','Do not sit on the tarred float bucket; Réjean sat on it Sunday and left half his trousers behind.'],
    evening:['I keep the birch smudge burning low so the mosquitoes stay out on the water where they belong.'],
    rain:['Mending dry nets under the cedar lean-to while rain hammers the lake is actually pretty cozy.'],
    winter:['Last January I hooked a twelve-pound lake trout through an eight-inch ice hole and nearly lost my mittens pulling him out.'],
    known:['Hey! Heard you sorted out those claim jumpers for Pekka Salonen! Good riddance to them.'],
    trouble:['Out of clean linen repair twine; had to unravel an old flour sack to patch the trap-net pocket.','My rowlock pin dropped straight through ten feet of clear water onto a granite ledge just out of arm’s reach.'],
    about:['If you sail east past Heron Shelf you will hit the Thornweir road landings in no time.','Nigel over on Red-Rock Island tried rowing our flat-bottomed skiff once and spun in circles for twenty minutes shouting about rudder trim.']
   }}
 ]
}

const wagonFamilyCamp = {
 id:'wagon-family-camp',size:'camp',on:'road',
 name:'McBride’s Wagon Camp',x:-24738,z:-920,yaw:-2.79,r:16,
 text:'A homesteading family’s canvas-covered wagon jacked up on cedar blocks beside the west tote-road, with a cracked rear wheel rim, two grazing horses, and a tidy cooking fire.',
 buildings:[
  {id:'tent',type:'tent',x:-4,z:-4,a:.15,name:'Family Tent',paint:0x9c8f78,seed:82},
  {id:'leanto',type:'leanto',x:5,z:-4,a:-.25,name:'Wagon Fly',paint:0x7d6b52,seed:83}
 ],
 props:[
  {id:'wagon',type:'cart',x:0,z:3,a:.25},
  {id:'fire',type:'fire',x:-5,z:3,a:0},
  {type:'crates',x:5,z:2,a:-.1},
  {type:'barrels',x:6,z:-1,a:0},
  {type:'trough',x:-9,z:8,a:.2},
  {type:'woodpile',x:-7,z:-1,a:.4},
  {type:'lantern',x:1,z:0,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 beasts:[{kind:'horse',x:-9,z:7,n:2},{kind:'dog',x:2,z:4,n:1}],
 people:[
  {id:'thomas',name:'Thomas McBride',sex:'m',age:38,trade:'homesteader',looks:'rolled gingham shirt, spoke-shave in hand, tired determined eyes',temper:'steadfast',
   day:[[6,'wagon','checks wheel'],[9,'wagon','shapes oak'],[13,'fire','eats lunch'],[15,'wagon','jacks axle'],[19,'fire','tends horses'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Mind the propped axle, stranger. Hit a buried granite frost-knob half a mile east and split our rear wheel felloe clean through the spoke mortise.','We packed our whole farm out of Renfrew County bound for fresh clay land down near Noelville. Not stopping four days short of the finish line.','Our two mares are calm as sheep, long as Toby keeps them out of the wild clover.'],
    again:['Got spare seasoned wood or stout wooden pegs on you? I can dress a new felloe arc in an hour once I have sound timber.','Marta says if we sit by this road one more day she is planting turnips in the wheel ruts.'],
    evening:['Once the children are tucked under the quilts I smoke a pipe by the wagon tongue and listen to the frogs down in the creek.'],
    rain:['Wet clay turns every rut into a trap, so mending the wheel right here on high ground is the smart play.'],
    winter:['God willing, we will have tight cedar walls and a stone chimney built on our Noelville lot long before first snow.'],
    known:['You saved our whole move, friend! That wheel rolls truer now than the day it left Renfrew.'],
    trouble:['Split two oak felloe sections and sheared the locking pegs hitting a frost-heaved boulder on the Veilwater road.','Only brought one spare wheel-wright auger and the tip chipped on a hidden nail.'],
    about:['Folks coming up from Veilwater say there is a half-finished church down the road called St. Roch’s Folly with walls twice as wide as its congregation.','Just west of us sits a big boulder somebody painted like a pocket watch stuck at quarter past four. Made the children laugh all morning.']
   }},
  {id:'marta',name:'Marta McBride',sex:'f',age:35,trade:'homesteader',looks:'blue calico apron, braided brown hair, calm resourceful gaze',temper:'warm',
   day:[[6,'fire','bakes griddlecakes'],[9,'tent','airs quilts'],[13,'fire','serves soup'],[15,'wagon','packs jars'],[19,'fire','mends coats'],[22,'tent']],
   home:'tent',
   trade:{sells:{bannock:3,salve:2,oatcakes:3},buys:{wood:4,peg:3,berries:4}},
   lines:{
    hello:['Come warm yourself by the kettle, traveler. Being stranded on the road is no reason to forget proper hospitality.','Between my iron stove, two crates of seed potatoes, and Clara’s glass jars of wildflowers, this wagon weighs half a mountain.','Thomas hates asking anyone for a hand, though he cannot conjure seasoned oak and pegs out of spruce scrub.'],
    again:['Try a warm oatcake off the griddle; they travel better than bread in a saddlebag.','Keep an eye on our spotted hound Shep if you open your pack; he has a nose for smoked bacon.'],
    evening:['I hear the children’s spelling lessons by lantern light so the road does not turn them completely wild.'],
    rain:['Two layers of waxed canvas keep the bedding dry, even if the smoke blows sideways under the fly.'],
    winter:['We packed twelve jars of raspberry jam and six quilts specifically for our first northern winter.'],
    known:['Bless your hands, traveler! Thomas is already hitching the traces. Take this salve and bannock for the road.'],
    trouble:['Broken wheel means we burned through four days of flour sitting still beside the ditch.','Toby wandered off looking for the painted pocket-watch boulder and came back covered head to toe in pine pitch.'],
    about:['If you pass Veilwater, tell the storekeeper Mrs. McBride will be back in autumn to trade butter for coal oil.','A kind peddler stopped by yesterday morning and gave Clara a shiny tin whistle just to stop her fretting over the wagon.']
   }},
  {id:'clara',name:'Clara McBride',sex:'f',age:11,trade:'homesteader’s daughter',looks:'straw bonnet, tin whistle on a ribbon, curious bright eyes',temper:'bright',
   day:[[7,'fire','helps mother'],[10,'wagon','hands pegs'],[13,'fire','eats'],[15,'tent','presses leaves'],[19,'fire','reads primer'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Look! A traveling tin-peddler gave me a real whistle! If I blow it twice, our dog Shep sits straight up and begs!','Did you see the big boulder down the road painted like a pocket watch? Papa says loggers painted it so nobody ever works past quarter past four.','I am pressing wild bunchberry leaves inside my arithmetic book so I remember every camp between Renfrew and Noelville.'],
    again:['Are you going to help Papa fix our wagon wheel? Once it rolls again I get to ride up high on the seat box!','Toby says there is a red squirrel living in a real miniature log cabin further down the Thornweir road. I want to see it!'],
    evening:['At sunset the whippoorwills start calling right behind our tent and count all the way to fifty without breathing.'],
    rain:['Rain sounds like a hundred tin spoons tapping on our canvas wagon tilt.'],
    winter:['Mama promised when we finish our new cabin I get my own shelf by the loft window.'],
    known:['Hooray! The wheel spins smooth without wobbling once! Thank you, thank you!'],
    trouble:['My arithmetic slate cracked in half when the wagon dropped into that frost rut.','Toby hid my ribbon inside the oats barrel and the mare nearly ate it.'],
    about:['Down at St. Roch’s Folly a nice lady named Eugénie let me peek through the big stone doorway while her husband argued about bells.','There is a cold spring piped into a hollow cedar trough further west where our horses drank three buckets dry.']
   }},
  {id:'toby',name:'Toby McBride',sex:'m',age:8,trade:'homesteader’s son',looks:'knickerbockers patched at both knees, slingshot in pocket, huge grin',temper:'mischievous',
   day:[[7,'wagon','watches horses'],[10,'fire','carves sticks'],[13,'fire','eats'],[15,'wagon','plays with dog'],[19,'fire','roasts apples'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Bet you I can skip a flat stone six times! Well, once we get to a lake anyway. Right now I am throwing pinecones at that stump.','Our hound Shep chased a fat woodchuck under the wagon axle and got mud all over Papa’s good saw!','Have you ever seen a bear? Papa says if I wander off into the cedar bush a bear will trade me for two turnips.'],
    again:['Watch Shep! If you hold up an oatcake he dances on his back legs like a circus dog!','When the wheel is fixed I get to walk beside the off-mare and yell gee and haw!'],
    evening:['I catch fireflies in a jam jar after supper, then Mama makes me let them all go before bedtime.'],
    rain:['I like puddles! Mama does not like my boots after puddles.'],
    winter:['Going to build a snow fort taller than the wagon as soon as we reach our new farm!'],
    known:['We are rolling again! Thanks, mister! Wait till you see our horses trot!'],
    trouble:['Dropped my lucky striped agate down a chipmunk hole behind the woodpile.','Clara will not let me blow her shiny tin whistle even once!'],
    about:['Some teamster told me there is a tall stump west of here with pike-fish notches nine feet up in the air!','The tin-peddler’s cart rattled like forty cowbells when he drove past our camp.']
   }}
 ],
 jobs:[
  {id:'wagon-family-camp.broken-felloe',giver:'thomas',title:'The Broken Wheel Felloe',kind:'build',
   offer:'Hit a buried granite frost-knob on the tote-road and split our rear wagon wheel clean through the felloe. Bring me three pieces of seasoned wood and two stout pegs and help me set the rim tight so my family can roll on to Noelville.',
   ask:'Mend the McBrides’ broken wagon wheel',
   steps:[
    {do:'mend',at:'wagon-family-camp',x:0,z:3,good:{wood:3,peg:2},label:'Fit the new felloe and drive the pegs',text:'You brace the wagon axle, fit the shaped oak arc onto the spokes, and drive the cedar locking pegs flush while Thomas tightens the iron tire.',log:'Mended the McBride family’s broken wagon wheel.'}
   ],
   reward:{gold:18,bannock:2,salve:1},after:'The McBrides’ rear wheel spins true again, and Thomas is hitching the mares for Noelville.'}
 ]
}

const hollowRockFugitive = {
 id:'hollow-rock-fugitive',size:'camp',on:'bush',
 name:'Hollow Rock Hideout',x:-37780,z:7020,yaw:2.02,r:15,
 text:'A concealed brush lean-to and overturned grey rowboat wedged against a mossy granite shelf deep in the southwest bush, just back from a dark forest tarn.',
 buildings:[
  {id:'leanto',type:'leanto',x:2,z:-3,a:.2,name:'Brush Lean-To',paint:0x4f4335,seed:84}
 ],
 props:[
  {id:'boat',type:'rowboat',x:6,z:2,a:2.4},
  {id:'fire',type:'fire',x:0,z:2,a:0},
  {type:'woodpile',x:8,z:-4,a:.5},
  {type:'trap',x:-2,z:-5,a:.1},
  {type:'crates',x:4,z:-1,a:.3},
  {type:'lantern',x:1,z:0,a:0}
 ],
 finds:[
  {id:'hidden-tin',x:6,z:1,y:.4,label:'Reach beneath the overturned rowboat’s seat',text:'Wrapped in oilcloth under the thwart sit a dried slab of pemmican and a spare tin of gunpowder.',give:{pemmican:1,powder:2}}
 ],
 people:[
  {id:'benoit',name:'Benoît Vachon',sex:'m',age:31,trade:'runaway camp-hand',looks:'torn mackinaw jacket, three-week beard, darting watchful eyes',temper:'wary',
   day:[[6,'fire','boils bark tea'],[10,'boat','checks trail'],[13,'fire','roasts hare'],[15,'leanto','mends boots'],[19,'fire','banks coals'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Hold right there! Keep your hands where I can see them. If the lumber company bailiff sent you, tell him his crooked commissary ledger can burn in hell!','I did not steal a penny. I signed on for winter wages at twelve dollars a month and they charged me fourteen a month for damp blankets and mouldy beans. So I walked out with my own boots and an old leaky boat.','Keep your voice down; sound carries clear across that dark pond behind my ridge.'],
    again:['Did anyone follow you through the cedar swamp? I keep my fire smokeless with dry dead tamarack so nobody spots a plume.','I am no bandit. Just a man waiting till spring thaw lets me slip west toward the French River.'],
    evening:['I bank my embers flat under flat rock before full dark so no lantern or glow shows through the pines.'],
    rain:['An overturned rowboat with pine boughs piled along the gunwale keeps a man drier than half the bunkhouses I slept in.'],
    winter:['If I have to winter out here I will dig into the granite bank and live on snared snowshoe hares.'],
    known:['You kept my hideout quiet and spoke fair. I will not forget that kindness, stranger.'],
    trouble:['Every time a twig snaps behind the pond I expect to see company constables with debt warrants.','Before I bolted from Granite Bench I watched that crooked bell contractor pay a stone-dresser to shave copper off the chapel bell casting.'],
    about:['My cousin works with the canoe guides down at Shanty Bay shore; he drops flour by the big flat stone when nobody is watching.','Do not trust company clerks who smile while adding up your winter gear bill. Check every figure twice.']
   }}
 ]
}

const portageGuideCamp = {
 id:'portage-guide-camp',size:'camp',on:'shore',
 name:'Shanty Bay Portage Guides',x:-36520,z:7790,yaw:1.18,r:16,
 text:'A tidy voyageur-route canoe landing on Shanty Bay where two French River freight guides dry birchbark hulls, mend tumplines, and stack waterproof supply packs.',
 buildings:[
  {id:'leanto',type:'leanto',x:0,z:-5,a:0,name:'Guides’ Lean-To',paint:0x68533d,seed:85}
 ],
 props:[
  {id:'canoe1',type:'canoe',x:-5,z:9,a:.2},
  {id:'canoe2',type:'canoe',x:5,z:8,a:-.25},
  {id:'fire',type:'fire',x:0,z:2,a:0},
  {id:'packs',type:'crates',x:-5,z:-1,a:.3},
  {type:'woodpile',x:6,z:-3,a:.4},
  {type:'lantern',x:2,z:0,a:0},
  {type:'bench',x:4,z:2,a:-.2}
 ],
 finds:[
  {id:'portage-pitch',x:-5,z:0,y:.5,label:'Open the guides’ canoe-patch tin',text:'Inside a dented syrup pail sit two cakes of pine spruce-gum and a square of oiled patching cloth.',give:{gum:2,cloth:1}}
 ],
 people:[
  {id:'alcide',name:'Alcide Desrosiers',sex:'m',age:43,trade:'head canoe guide',looks:'woven red voyageur sash, broad leather tumpline, steady dark eyes',temper:'confident',
   day:[[6,'canoe1','checks seams'],[9,'packs','lashes freight'],[13,'fire','eats pemmican'],[15,'canoe1','paddles bay'],[19,'fire','melts gum'],[22,'leanto']],
   home:'leanto',
   trade:{sells:{pemmican:3,gum:3,cloth:2,grease:2},buys:{food:4,bannock:3,furs:3,oil:2}},
   lines:{
    hello:['Ninety pounds on the tumpline and forty pounds of birchbark overhead, and we still make the French River outlet before supper!','Shanty Bay is the old freight door to Georgian Bay. Steamers stop at Big Cut; canoes go everywhere the water runs thin.','Watch your step on the smooth wet shore slab; carry a dry cedar pole if you are wading a launch.'],
    again:['Need spruce gum to seal a split seam, or dry pemmican for a bush crossing? Right here.','We run dispatches and freight south whenever the wind pins the sailboats in West Bay.'],
    evening:['I melt fresh pine resin with tallow over the embers every night so our hulls stay tight as drums.'],
    rain:['A tipped birchbark canoe makes a finer rain shelter than any tent, and takes three seconds to pitch.'],
    winter:['When the bays lock solid we haul freight down the river ice on narrow ash toboggans pulled by huskies.'],
    known:['Good paddles to you, traveler. Any waterman who knows these narrows is welcome by our fire.'],
    trouble:['High water washed out our lower portage skid-logs at the rocky carry south of here.','Saw an old copper message tube wired to a cedar on the little islet northeast of our bay, but never stopped long enough to unscrew it.'],
    about:['My brother Félix is up on Ochre Ledge baby-sitting a Toronto painter who stares at sunsets like they owe him money.','East along the Big Cut shore stands the old deadman timber where the first hand-ferry tied its cable thirty years back.']
   }},
  {id:'gaston',name:'Gaston Desrosiers',sex:'m',age:37,trade:'bowman & packer',looks:'beaded moccasins, bright yellow kerchief, quick nimble stance',temper:'spirited',
   day:[[6,'fire','boils tea'],[9,'canoe2','seals ribs'],[13,'fire','eats'],[15,'packs','sorts mail'],[19,'canoe2','fishes bay'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Bowman reads the white water and picks the slot between boulders; sternman takes all the credit at the tavern!','We beat a steam launch from Shanty Bay to Chanter Reach in a headwind last month by cutting inside the granite reefs.','Keep your pack balanced low in the belly of the canoe, never perched on the thwarts.'],
    again:['If you paddle out to that small mossy islet across Shanty Bay, watch the sunken boulder off its southwest point.','Fresh boiled spruce tea in the billy-can if you want to rinse lake fog out of your throat.'],
    evening:['I carve spare ash paddles by the coals whenever the lake lays flat after dusk.'],
    rain:['Wet ash handle gives blisters twice as fast unless you rub a touch of mutton tallow into the grain.'],
    winter:['Nothing faster than running a crusted river trail at dawn when the snow sings under your moccasins.'],
    known:['Smooth water ahead, friend! Give us a hail if you spot us out on Big Cut.'],
    trouble:['A snapping turtle big as a wash-tub bit clean through my stringer and swam off with two fine bass.','Our cousin Benoît got himself crossways with a timber company clerk and went to ground somewhere back in the bush hills west of here.'],
    about:['Out on the Shanty Bay islet sits the end of an old 1889 canoe-wager trail; old-timers used to race from Amateewakea all the way down here for a silver pocket flask.','Ovide Lavoie at Chanter Reach runs the tightest boat landing on West Arm.']
   }}
 ]
}

const hemlockPeelers = {
 id:'hemlock-peelers',size:'camp',on:'bush',
 name:'Hemlock-Bark Peelers',x:-28500,z:-5500,yaw:-1.42,r:16,
 text:'A pungent bush camp north of Oakmere ringed by neatly stacked four-foot slabs of reddish hemlock bark curing in the breeze for the southern leather tanneries.',
 buildings:[
  {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Peelers’ Tent',paint:0x8c775c,seed:86},
  {id:'leanto',type:'leanto',x:5,z:-4,a:-.2,name:'Bark Drying Fly',paint:0x664935,seed:87}
 ],
 props:[
  {id:'bark',type:'woodpile',x:-6,z:3,a:.3},
  {id:'horse',type:'sawhorse',x:5,z:3,a:-.1},
  {id:'fire',type:'fire',x:0,z:2,a:0},
  {type:'crates',x:3,z:-1,a:.2},
  {type:'bench',x:-2,z:4,a:0},
  {type:'lantern',x:1,z:0,a:0}
 ],
 finds:[
  {id:'hemlock-bundle',x:-6,z:4,y:.5,label:'Lift the bound tannin-bark bundle',text:'Tied neatly with basswood strips sit seasoned hemlock bark and a flask of tannin-boiled leather oil.',give:{hemlock:3,grease:1}}
 ],
 people:[
  {id:'irving',name:'Irving McAllister',sex:'m',age:49,trade:'bark-peeling boss',looks:'tannin-stained red-brown hands, iron peeling spud, bushy brows',temper:'gruff',
   day:[[6,'bark','checks cure'],[9,'horse','strips logs'],[13,'fire','eats pork'],[15,'bark','stacks cords'],[19,'fire','tallies cords'],[22,'tent']],
   home:'tent',
   trade:{sells:{hemlock:5,wood:4,leather:2},buys:{bannock:3,meat:4,tools:2,salve:2}},
   lines:{
    hello:['Smell that sharp sweet bite in the air? Fresh hemlock sap! From May to July the bark pops off the trunk clean as a banana peel; come August it sticks like glue.','Every boot sole and harness trace from Toronto to Montreal gets tanned in Ontario hemlock bark. People praise the pine loggers and forget who keeps their shoes together.','Stack the bark flesh-side down so a shower runs off the rough rind instead of washing the tannin out.'],
    again:['Got fresh leather salve or dry bannock? Tannin stains your fingers mahogany brown and dries the skin right down to the quick.','Sixteen cords stacked and drying clean; come winter the sled teams will haul every slab straight out to the rail spur.'],
    evening:['Hemlock bark coals burn dull red and steady all night without throwing sparks onto the canvas.'],
    rain:['A warm spring drizzle actually keeps the sap flowing loose under the rind, long as you cover the cured stacks.'],
    winter:['In January we come back with broad sleds and iron chains to haul out every cord we peeled in June.'],
    known:['Good to see a traveler who respects honest bush work. Need hemlock or dry leather, just ask.'],
    trouble:['Three young bears keep knocking over our outer bark ricks hunting fat white grubs underneath.','Delbert left his flat iron spud leaning against a felled log and somebody walked off with it, or else a porcupine ate the handle.'],
    about:['There is a quiet canoe-building bed west of here beside a small beaver pond where old-timers bent white cedar ribs.','East of us along the north bush road sits Big Dan’s logging crew; they take our peeled trunks for pulpwood come winter.']
   }},
  {id:'delbert',name:'Delbert Squires',sex:'m',age:29,trade:'bark spudder',looks:'pitch-blackened canvas trousers, broad grin, red bandanna',temper:'upbeat',
   day:[[6,'fire','makes mush'],[9,'bark','rings trunks'],[13,'fire','eats'],[15,'horse','pries slabs'],[19,'fire','plays jaw-harp'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Ring the hemlock every four feet with an axe, slit the side, slide the flat iron spud underneath, and shuck the whole jacket off in one sheet!','Once you get sticky hemlock pitch on your sleeves you can pick up an apple without closing your fingers.','Watch the wet peeled trunks in the woods behind us; a bare wet hemlock log is slicker than greased ice.'],
    again:['Care for a slab of fried salt pork? Irving guards the molasses jug like a banker, though.','If you step on a loose piece of curled bark, keep your balance or you will ski thirty feet downhill!'],
    evening:['I twang my iron jaw-harp beside the pit till Raymond threatens to hide it inside a hollow cedar.'],
    rain:['Rain makes the stripped white trunks shine like peeled bones all through the dark bush.'],
    winter:['Once peeling season ends in August I hire on for the autumn harvest down near Veilwater.'],
    known:['Safe footing through the blowdowns, friend!'],
    trouble:['Slipped off a peeled log yesterday and landed square in a patch of wild prickly brambles.','My whetstone broke in two right when the spud edge got nicked on a flint pebble.'],
    about:['Head east past the ridges and you will find warm sun-baked granite ledges where an old herbalist used to dry yarrow and juniper.','Way north up on the high rock bluff somebody drove forged iron climbing rungs straight into the cliff for fire-spotting.']
   }},
  {id:'raymond',name:'Raymond Côté',sex:'m',age:35,trade:'cord stacker',looks:'thick leather gauntlets, quiet smile, cedar twig behind ear',temper:'steady',
   day:[[6,'bark','turns slabs'],[9,'bark','builds ricks'],[13,'fire','eats'],[15,'bark','covers stacks'],[19,'fire','mends gloves'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Any fool can strip a tree; stacking four-foot bark ricks so the wind dries them without rain rotting the middle takes real eye.','We peel clean and leave good brush piles for snowshoe hares. Come winter the trappers thank us.','Sit by the fire if your boots are damp; there is plenty of dry tamarack split beside the tent.'],
    again:['Tannin water turns a white shirt rusty brown on the first wash, so wear your oldest clothes around a bark camp.','Do not drink straight from a puddle under a fresh bark stack unless you want your tongue puckered shut till Tuesday.'],
    evening:['Nice quiet bush once the wind drops through the hemlock boughs at sunset.'],
    rain:['I lay wide overlapping slabs across the top of every rick like roof shingles before the first drops hit.'],
    winter:['Cold air snaps dry hemlock bark crisp as soda crackers when we toss it onto the sleigh racks.'],
    known:['Glad you stopped by, traveler. Take a pinch of cured hemlock if you brew trail medicine.'],
    trouble:['A stubborn porcupine keeps gnawing the salt sweat right off our stacked leather gauntlets.','We are low on good stout canvas to patch the rain-fly over the drying rack.'],
    about:['If you swing south-southwest toward Vermilion Creek you will hear Martha’s circular sawmill whining through pine bolts.','Old herbalists swear boiled hemlock bark stops a fresh cut bleeding faster than anything in an apothecary shop.']
   }}
 ]
}

const beaverMeadowBees = {
 id:'beaver-meadow-bees',size:'camp',on:'bush',
 name:'Fireweed Bee Camp',x:-26600,z:9200,yaw:-2.58,r:16,
 text:'A sunny burnt-meadow clearing south of Thornweir where a wandering beekeeper has parked six brightly painted wooden hives on a broad wooden runner-sledge among tall purple fireweed.',
 buildings:[
  {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Beekeeper’s Tent',paint:0x9e9177,seed:88}
 ],
 props:[
  {id:'hives',type:'beehives',x:5,z:-1,a:-.2},
  {id:'sledge',type:'sledge',x:5,z:4,a:.1},
  {id:'fire',type:'fire',x:-2,z:3,a:0},
  {type:'crates',x:-6,z:1,a:.3},
  {type:'bench',x:1,z:4,a:0},
  {type:'lantern',x:-1,z:0,a:0}
 ],
 finds:[
  {id:'beeswax-cake',x:-6,z:2,y:.5,label:'Inspect the waxed honey crate',text:'Inside a neat cedar box sit a jar of pale fireweed honey and a fresh tin of beeswax salve.',give:{sugar:2,salve:1}}
 ],
 people:[
  {id:'ezra',name:'Ezra Pettigrew',sex:'m',age:58,trade:'wandering beekeeper',looks:'rolled netting veil around straw hat, tin smoker, calm unhurried hands',temper:'gentle',
   day:[[6,'hives','checks flights'],[9,'hives','puffs smoker'],[13,'fire','eats bread'],[15,'hives','lifts frames'],[19,'fire','renders wax'],[22,'tent']],
   home:'tent',
   trade:{sells:{sugar:5,salve:3,cordial:2},buys:{wood:4,cloth:3,berries:3,bannock:3}},
   lines:{
    hello:['Walk slow and do not swat the air, friend! My Italian honeybees are mild as kittens when you move like a tree instead of a bear.','Every old bush burn blooms shoulder-high in purple fireweed three summers later, and fireweed makes the clearest, palest honey in all Canada.','When the bloom fades here we screen the hive doors at midnight, hitch the sledge, and follow the wild clover ten miles north.'],
    again:['Want a jar of pale fireweed honey or fresh beeswax salve for cracked hands? Best medicine in the bush.','Watch the little flight-boards at sunrise; you can tell which ridge holds fresh bloom by the angle they fly home.'],
    evening:['Once the bees tuck in at dusk I render yellow wax over slow coals and listen to the hives hum like a small pipe organ.'],
    rain:['Bees stay indoors in rain and grow slightly cross if you lift their lids uninvited. Smart creatures.'],
    winter:['In November I haul all six hives into a dry cedar cellar near Noelville and pack them round with oat chaff till April.'],
    known:['Blessings on a calm traveler! Take a taste of fireweed honey on your biscuit.'],
    trouble:['A young black bear tried tipping my blue hive at dawn before Gord clanged two wash-pans together and chased him into the alders.','My tin bellows-smoker sprung a leather leak and needs a fresh strip of moosehide.'],
    about:['If you walk north-northeast toward the creek, there is an old beaver dam somebody topped with flat cedar poles so travelers cross dry.','Bouchard’s homestead north of here buys two stone jugs of my fireweed honey every autumn for Marguerite’s cider cakes.']
   }},
  {id:'gord',name:'Gord Pettigrew',sex:'m',age:19,trade:'beekeeper’s nephew',looks:'swollen ear lobe, broad straw hat, cheerful grin',temper:'good-natured',
   day:[[6,'fire','boils oats'],[9,'sledge','paints supers'],[13,'fire','eats'],[15,'hives','carries frames'],[19,'fire','splits wood'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Only took two stings this week, which is my personal best! Uncle Ezra says once you stop flinching they stop noticing you.','I painted each hive a different colour, yellow, sky-blue, barn-red, so the bees find their own front porch coming home loaded with pollen!','Help yourself to dry log space by the fire, just stay clear of the flight path straight in front of the coloured boxes.'],
    again:['Uncle says fireweed honey brings twice the price of buckwheat honey in Sudbury, and tastes like summer sunlight.','Ever try hot bannock dipped straight into warm honeycomb? Makes you forgive every blackfly in Nipissing.'],
    evening:['I keep the evening smudge-fire fed with dry punkwood so the bees stay sleepy and the mosquitoes stay gone.'],
    rain:['Good rain day gives me time to nail spare pine brood-frames and paint the sledge runners.'],
    winter:['In winter I go back to high school in Sturgeon Falls and brag to everybody about chasing bears off bee hives with a frying pan.'],
    known:['Hey there! Come back when the goldenrod blooms and we will have amber honey too!'],
    trouble:['Dropped a full honey frame into the bracken fern yesterday and spent twenty minutes picking ants off it before Uncle saw.','Need two fresh iron bolts to tighten the wooden runner-knee on our hive sledge.'],
    about:['Two lost survey chainmen stumbled past our meadow two days ago swearing their compass pointed straight into a beaver pond.','Further west in the hardwoods sits an old stone maple-sugar boiling arch where folks tapped trees before the burn.']
   }}
 ]
}

const iceCuttersShanty = {
 id:'ice-cutters-shanty',size:'camp',on:'shore',
 name:'Ice-Cutters’ Shanty',x:-27490,z:1480,yaw:0,r:16,
 text:'A timber lean-to on inner West Bay shore packed with dry sawdust ricks, five-foot hand ice-saws, iron tongs, and an empty winter hauling sledge waiting for freeze-up.',
 buildings:[
  {id:'leanto',type:'leanto',x:0,z:-5,a:0,name:'Sawdust Shanty',paint:0x6e6254,seed:89}
 ],
 props:[
  {id:'horse',type:'sawhorse',x:-5,z:1,a:.2},
  {id:'sledge',type:'sledge',x:6,z:1,a:-.25},
  {id:'boat',type:'rowboat',x:4,z:12,a:.3},
  {id:'fire',type:'fire',x:0,z:3,a:0},
  {type:'woodpile',x:-7,z:-3,a:.4},
  {type:'lantern',x:2,z:0,a:0},
  {type:'crates',x:5,z:-4,a:.1}
 ],
 finds:[
  {id:'ice-tongs-box',x:5,z:-3,y:.5,label:'Open the oiled tool-box by the shanty',text:'Wrapped in tallow-soaked rags sit a spare iron file, forged tools, and a tin of bearing grease.',give:{tools:1,grease:2}}
 ],
 people:[
  {id:'wilfred',name:'Wilfred Thibodeau',sex:'m',age:54,trade:'ice harvester',looks:'heavy flannel shirt, triangular saw-file in hand, crisp moustache',temper:'methodical',
   day:[[6,'horse','files ice-saws'],[10,'sledge','checks runners'],[13,'fire','eats soup'],[15,'horse','oils tongs'],[19,'fire','smokes pipe'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['People laugh seeing two men file five-foot ice-saws in warm weather, till July hits eighty-five degrees and the fish boats beg for cold blocks!','We still have forty tons of clear January blue ice buried six feet deep under dry pine sawdust back in the north bank. Keeps solid right through August.','Watch the big saw teeth on the sawhorse; each point is filed sharp as a pike’s jaw.'],
    again:['Best lake ice cuts twenty-two inches thick, crystal clear without snow-slush layers inside.','Angus’s fish crew over on Pickerel Shoal takes two sledge-loads a week all summer long.'],
    evening:['Once the metal tools are wiped with mutton tallow against lake dew, I boil a pot of tea and watch the sailboats cross West Bay.'],
    rain:['Damp weather rusts bare saw-steel in two hours if you skip the grease rag.'],
    winter:['January is our harvest! We mark the bay in neat twenty-inch squares, saw clear blocks, and slide them right up the shore chute before noon.'],
    known:['Steady travels, friend. Keep your food cool and your blades dry.'],
    trouble:['Spring high water washed half a wagonload of fresh sawdust out of our lower insulating trench.','Cracked the hickory handle off our biggest pike-pole fishing out a sunken driftwood log.'],
    about:['Just south across the channel sits Pickerel Shoal Island; those fishermen buy half our summer ice.','Down at Range-Boards Point west of here the painted white-and-red channel marks are leaning ten degrees off true since the spring ice-shove.']
   }},
  {id:'herve',name:'Hervé Thibodeau',sex:'m',age:26,trade:'ice-sawyer',looks:'rolled wool sleeves, broad shoulders, mischievous laugh',temper:'playful',
   day:[[6,'fire','boils coffee'],[9,'boat','checks shore'],[13,'fire','eats'],[15,'sledge','greases iron'],[19,'boat','fishes pier'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Ever try cutting lake ice in July? Just dig three feet into Papa’s sawdust mound and your fingers go numb in ten seconds!','In winter we race the frost; in summer we file saws, mend our rowboat, and sell cold blocks to every fisherman who crosses the bay.','Step over the iron tongs on the ground; grab them wrong and they pinch like a snapping turtle.'],
    again:['Want a chunk of January ice to chill your water jug? Costs nothing for a polite traveler.','Papa inspects every saw tooth with his thumb like a jeweller checking diamonds.'],
    evening:['I drop a perch line from our rowboat at dusk and watch the lights come up over on Red-Rock Island.'],
    rain:['Rain settles the sawdust pile nice and tight, long as we keep the top drain-boards sloped.'],
    winter:['Worst job in January is falling knee-deep into a fresh saw-cut at fifteen below; you sprint to the shanty fire before your trousers freeze into stove-pipes!'],
    known:['Good seeing you again! Tell Angus we have twenty fresh cold blocks ready whenever his boat lands.'],
    trouble:['Broke two triangular files trying to dress a saw-tooth that hit a frozen gravel pebble in February.','A bold red squirrel moved straight into our dry sawdust bin and refuses to pay rent.'],
    about:['If you take the shore east toward Thornweir you can see old timber cribs sticking out of the water where log-booms used to tie.','The painter over on Ochre Ledge rowed past last week asking if we had a blue bucket he could sketch; Papa offered him a block of ice instead.']
   }}
 ]
}

const tinPeddlerTurnout = {
 id:'tin-peddler-turnout',size:'camp',on:'road',
 name:'Tin-Peddler’s Turnout',x:-29839,z:586,yaw:-2.22,r:15,
 text:'A bright painted peddler’s cart unhitched beside a flat roadside turnout between Veilwater and Thornweir, festooned with gleaming tin kettles, brass ladles, lanterns, and spice tins.',
 buildings:[
  {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Peddler’s Tent',paint:0x8c6e4e,seed:90}
 ],
 props:[
  {id:'cart',type:'cart',x:3,z:2,a:-.3},
  {id:'kettle',type:'kettle',x:-1,z:5,a:0},
  {id:'fire',type:'fire',x:-2,z:2,a:0},
  {id:'wares',type:'crates',x:6,z:-1,a:.2},
  {type:'lantern',x:2,z:0,a:0},
  {type:'bench',x:-5,z:2,a:.1}
 ],
 beasts:[{kind:'horse',x:-6,z:0,n:1}],
 finds:[
  {id:'peddler-box',x:6,z:0,y:.5,label:'Browse the peddler’s odd-lots crate',text:'Under a tangle of copper wire and tin spoons sit a sharp pocket-tool set and a fresh bottle of lamp oil.',give:{tools:1,oil:2}}
 ],
 people:[
  {id:'solomon',name:'Solomon Bercovitch',sex:'m',age:51,trade:'tin peddler',looks:'neat dark waistcoat, steel spectacles, twinkling bargaining eyes',temper:'shrewd',
   day:[[7,'cart','polishes tin'],[10,'wares','sorts stock'],[13,'fire','drinks tea'],[15,'cart','haggles trade'],[19,'fire','counts ledger'],[22,'tent']],
   home:'tent',
   trade:{sells:{tools:3,peg:4,oil:4,grease:3,cloth:3,ink:2,sugar:3},buys:{pelt:5,furs:4,garnet:4,soapstone:4,ore:4}},
   lines:{
    hello:['Step right up! Tinware, brass hinges, sewing needles, lamp oil, stout pegs, and honest coin for clean pelts or garnet stones!','People hear my cart half a mile before they see my mare. Saves me shouting; every farm wife already has her butter eggs and rags waiting by the gate!','Thirty years driving the back roads from Mattawa to the French River, and I have never sold a leaky kettle twice.'],
    again:['Need good tools, fresh ink, or lamp oil? Cheaper than rowing forty miles to Sudbury, and right here on the turnout!','If you bring clean mink pelts or bright pink garnet rock I will give you better value than any town store.'],
    evening:['I wipe every copper pot dry with oiled flannel at sundown so road mist never dulls the shine.'],
    rain:['Good oiled canvas covers the dry-goods boxes; rain only rinses the road dust off my tin pails!'],
    winter:['In January I swap the cart wheels for ash runners, hang sleigh bells on my mare, and trade right across the frozen lake roads.'],
    known:['Aha, my favorite steady customer! For you I open the bottom drawer with the best steel tools.'],
    trouble:['Hit a washout past Haircut Stump yesterday and lost six tin whistles down the ditch; the frogs will be forming a brass band tonight.','My nephew Davey traded a two-dollar copper skillet to a farmer for three turnips and a “lucky” horseshoe that turned out to be bent iron wire.'],
    about:['I passed poor Thomas McBride’s family camped east of Veilwater with a split wagon wheel; gave his little girl a bright tin whistle to cheer her up.','Just down the road from us stands Haircut Stump, where bush teamsters nailed a cracked mirror to a pine so they can shave before hitting Thornweir.']
   }},
  {id:'davey',name:'Davey Bercovitch',sex:'m',age:17,trade:'peddler’s helper',looks:'oversized cloth cap, brass bell on belt, quick cheerful energy',temper:'eager',
   day:[[7,'fire','waters mare'],[10,'cart','hangs kettles'],[13,'fire','eats'],[15,'wares','ties bundles'],[19,'fire','plays whistle'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Uncle Solomon says a good peddler knows every pothole, every barking dog, and every sweet pie-maker between Veilwater and Thornweir!','Look at how the kettles swing on leather loops instead of iron wire so they clink polite instead of denting!','My job is keeping our old mare Bella brushed, keeping the pots shiny, and not trading good copper for crooked horseshoes again.'],
    again:['Want to test a tin whistle? Uncle still has four left after the washout!','We are rolling south toward Granite Bench tomorrow morning; quarrymen always buy fresh boot-grease and tobacco tins.'],
    evening:['At dusk I curry Bella down and feed her bruised oats while Uncle balances his little leather pocket-book.'],
    rain:['Sitting under the cart axle with a wool blanket during a summer thunderstorm is actually pretty snug, long as Bella stays still.'],
    winter:['Sleigh bells in winter sound ten times finer than rattling pots in July!'],
    known:['Good to see you back! Need oil, pegs, or fine cloth for the road?'],
    trouble:['Bella stepped straight on my lunch parcel while I was tying a bucket to the rear rail.','Uncle caught me reading adventure dime-novels inside the dry-goods crate instead of sorting nails.'],
    about:['Right up the road sits Runaway-Ox Collar, where somebody nailed a chewed wooden yoke and an apology note to a birch tree!','Further south toward Thornweir there is a giant boulder with seven broken iron wedges stuck in it; says “Rock 7, Men 0” painted right across the face.']
   }}
 ]
}

// ── STOPS (45: 15 road, 15 shore/island, 15 bush) ────────────────────────────

const quittingTimeRock = {
 id:'quitting-time-rock',size:'stop',on:'road',
 name:'Quitting-Time Rock',x:-25263,z:-798,yaw:0.17,r:8,
 text:'A shoulder-high roadside boulder painted in white lime like an open pocket watch whose hands are stuck permanently at 4:15, signed by three generations of tired road-crews.',
 props:[
  {type:'stones',x:0,z:-1,a:.2},
  {type:'sign',x:2,z:-1,a:-.1,text:'4:15 Quitting Time'},
  {type:'bench',x:-2,z:1,a:.1}
 ],
 finds:[
  {id:'quitting-chalk',x:-2,z:0,y:.4,label:'Check the crevice below the painted dial',text:'Tucked behind a loose flake of granite sit a dry oatcake wrapped in waxed paper and four copper coins left for the watch-painter.',give:{oatcakes:1,gold:4}}
 ]
}

const liarsStump = {
 id:'liars-stump',size:'stop',on:'road',
 name:'Liar’s Stump',x:-26304,z:-532,yaw:0.32,r:8,
 text:'A tall sun-bleached white-pine snag notched up its flank with the claimed lengths of West Arm pike, the highest axe-mark grinning nine feet above the moss.',
 props:[
  {type:'stump',x:0,z:0,a:0},
  {type:'sign',x:2,z:1,a:-.2,text:'Liar’s Stump: 9 ft'},
  {type:'bench',x:-2,z:1,a:.2}
 ],
 finds:[
  {id:'liars-lure',x:1,z:-1,y:.5,label:'Lift the carved cedar lure hung on the top nail',text:'Dangling from a bent shingle nail is a hand-carved wooden pike plug beside a stout peg and a packet of salted fish.',give:{fish:1,peg:1}}
 ]
}

const graniteTroughSpring = {
 id:'granite-trough-spring',size:'stop',on:'road',
 name:'Granite Trough Spring',x:-27358,z:-98,yaw:0.47,r:8,
 text:'A clear cold spring bubbling out of a pink granite seam and piped along a split cedar spout into a hollowed horse trough beside the Veilwater road.',
 props:[
  {type:'trough',x:0,z:0,a:0},
  {type:'stones',x:0,z:-2,a:.3},
  {type:'bench',x:3,z:0,a:-.2}
 ],
 finds:[
  {id:'spring-herbs',x:-2,z:-1,y:.3,label:'Gather wild herbs beside the spring overflow',text:'Thick tufts of fresh yarrow and sweet willow grow right in the cool splash of the cedar spout.',give:{yarrow:2,willowtea:1}}
 ]
}

const runawayOxCollar = {
 id:'runaway-ox-collar',size:'stop',on:'road',
 name:'Runaway Ox Collar',x:-29555,z:253,yaw:0.32,r:8,
 text:'A chewed birch ox-yoke hangs from a broken roadside fence-post with a pencilled apology nailed below: “If you find a fat red ox answering to Hector, he bolted east-southeast down the Thornweir road dragging half my split rails and a keg of cider. Do not shout; he prefers fiddle tunes.”',
 props:[
  {type:'fence',x:-2,z:-1,a:.2},
  {type:'sign',x:1,z:0,a:-.1},
  {type:'stump',x:2,z:-2,a:0}
 ],
 finds:[
  {id:'ox-collar-strap',x:0,z:0,y:.5,label:'Unbuckle the frayed ox-yoke strap',text:'Beneath the pencilled note hangs a salvageable strip of oiled harness leather and a clear trail of hoofprints heading southeast toward the Thornweir road.',give:{leather:1}}
 ]
}

const haircutStump = {
 id:'haircut-stump',size:'stop',on:'road',
 name:'Haircut Stump',x:-29821,z:849,yaw:-1.27,r:8,
 text:'A flat-topped cedar block beside a roadside pine where bush teamsters nailed a cracked looking-glass and a tin rainwater cup to shave before riding into Thornweir.',
 props:[
  {type:'stump',x:0,z:0,a:0},
  {type:'bench',x:-2,z:1,a:.2},
  {type:'barrels',x:2,z:-1,a:0},
  {type:'sign',x:1,z:-2,a:-.1}
 ],
 finds:[
  {id:'barber-salve',x:0,z:1,y:.6,label:'Inspect the tin shelf under the cracked mirror',text:'Left beside a worn razor hone sit a clean linen shaving cloth and a jar of soothing spruce salve.',give:{salve:1,cloth:1}}
 ]
}

const splitBoulderTally = {
 id:'split-boulder-tally',size:'stop',on:'road',
 name:'Split-Boulder Tally',x:-29360,z:2094,yaw:-1.23,r:8,
 text:'A house-sized granite boulder crowding the road shoulder with seven bent iron wedges jammed fast in one hairline seam and tall white letters painted across its flank: “ROCK 7, MEN 0.”',
 props:[
  {type:'stones',x:0,z:-2,a:.1},
  {type:'sign',x:2,z:-1,a:-.2,text:'Rock 7, Men 0'},
  {type:'crates',x:-2,z:1,a:.3}
 ],
 finds:[
  {id:'eighth-wedge',x:-2,z:2,y:.3,label:'Pick up the eighth iron wedge in the ferns',text:'Dropped ten feet back where some exasperated road-builder finally quit swearing lie two clean iron splitting wedges.',give:{wedge:2}}
 ]
}

const runawayOxKeg = {
 id:'runaway-ox-keg',size:'stop',on:'road',
 name:'Runaway Ox’s Cider Keg',x:-29027,z:2566,yaw:-1.43,r:8,
 text:'An overturned oak cider keg wedged into the roadside moss, sticky with wasps, while broad cloven hoofprints veer off the road southeast into the quiet hardwoods. Chalked on a stave: “Hector drank half the keg and trotted southeast into the granite hollow.”',
 props:[
  {type:'barrels',x:0,z:0,a:.4},
  {type:'sign',x:2,z:-1,a:-.2},
  {type:'stones',x:-2,z:-1,a:.2}
 ],
 finds:[
  {id:'spared-bottles',x:1,z:1,y:.3,label:'Check the unbroken bottles under the keg',text:'Cradled dry inside the straw packing sit two intact stone bottles of spruce beer, with fresh ox tracks leading southeast toward the rocky hollow.',give:{sprucebeer:2}}
 ]
}

const squirrelCabin = {
 id:'squirrel-cabin',size:'stop',on:'road',
 name:'Squirrel Cabin',x:-27562,z:3740,yaw:-0.15,r:8,
 text:'A knee-high miniature log cabin notched out of cedar billets, complete with split roof shingles and a condensed-milk-tin chimney, built on a roadside stump for a fiercely territorial red squirrel.',
 props:[
  {type:'stump',x:0,z:0,a:0},
  {type:'crates',x:2,z:-1,a:.2},
  {type:'sign',x:-2,z:0,a:.1}
 ],
 finds:[
  {id:'squirrel-hoard',x:0,z:1,y:.5,label:'Peek through the tiny cedar doorway',text:'Alongside a hoard of dried berries sit five shiny coins the red squirrel apparently levied as road toll.',give:{berries:2,gold:5}}
 ]
}

const quoitsShelf = {
 id:'quoits-shelf',size:'stop',on:'road',
 name:'Quoits Shelf',x:-26757,z:3765,yaw:0,r:8,
 text:'A flat table of roadside granite where an iron pin stands leaded in a crack, ringed by four heavy draft-horseshoes cemented permanently into the stone after an unresolved teamsters’ wager.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'bench',x:-3,z:0,a:.2},
  {type:'sign',x:2,z:-1,a:-.1}
 ],
 finds:[
  {id:'quoit-iron',x:1,z:1,y:.2,label:'Lift the loose spare shoe-bar by the bench',text:'Under the moss beside the bench lies a straight bar of forge-ready horseshoe iron.',give:{bar:1}}
 ]
}

const unfinishedMillstone = {
 id:'unfinished-millstone',size:'stop',on:'road',
 name:'Unfinished Millstone',x:-26319,z:3908,yaw:2.82,r:8,
 text:'A four-foot grey granite millstone dressed three-quarters round before a hidden frost-vein cracked it clean through the center eye, abandoned beside its timber pry-skids.',
 props:[
  {type:'stones',x:0,z:0,a:.2},
  {type:'sawhorse',x:2,z:-1,a:-.2},
  {type:'woodpile',x:-2,z:-1,a:.3}
 ],
 finds:[
  {id:'dresser-tools',x:1,z:1,y:.4,label:'Gather the mason’s leftover stone and wedge',text:'Left beside the split runner-stone sit a sharp iron wedge and three chunks of fine dressed granite.',give:{wedge:1,stone:3}}
 ]
}

const wildAppleCores = {
 id:'wild-apple-cores',size:'stop',on:'road',
 name:'Teamsters’ Apple Grove',x:-25264,z:4220,yaw:-0.32,r:8,
 text:'A gnarled little thicket of wild seedling apple trees sprouted from twenty summers of teamsters pitching lunch cores into the sunny ditch.',
 props:[
  {type:'bench',x:0,z:0,a:.1},
  {type:'fence',x:-2,z:-2,a:.2},
  {type:'crates',x:2,z:1,a:-.2}
 ],
 finds:[
  {id:'roadside-apples',x:1,z:-1,y:.5,label:'Fill a pocket from the low branches',text:'Tart red-streaked wild apples and sweet roadside berries hang thick within easy reach.',give:{berries:3,food:1}}
 ]
}

const corduroyCulvert = {
 id:'corduroy-culvert',size:'stop',on:'road',
 name:'Corduroy Culvert',x:-24802,z:4347,yaw:-3.14,r:8,
 text:'An old cedar-log culvert laid side by side across a damp hollow where a heavy skidding chain still hangs tangled around a protruding sleeper timber.',
 props:[
  {type:'woodpile',x:-1,z:0,a:.2},
  {type:'stones',x:2,z:-1,a:.1},
  {type:'sign',x:-2,z:2,a:-.2}
 ],
 finds:[
  {id:'snagged-chain',x:0,z:1,y:.3,label:'Unloop the greased chain link off the cedar beam',text:'Beside the culvert timber lie a stout bar of chain iron and a tin of axle grease dropped from a sled box.',give:{bar:1,grease:1}}
 ]
}

const threeWayMileRock = {
 id:'three-way-mile-rock',size:'stop',on:'road',
 name:'Three-Way Mile-Rock',x:-24156,z:-6733,yaw:1.61,r:8,
 text:'A pale junction boulder neatly stencilled in red barn paint: “VEILWATER 4 MI / THORNWEIR 5 MI / NOWHERE 0 MI,” with three flat stones set as a resting seat.',
 props:[
  {type:'stones',x:0,z:-1,a:.1},
  {type:'sign',x:2,z:0,a:-.2,text:'Nowhere 0 mi'},
  {type:'bench',x:-2,z:1,a:.2}
 ],
 finds:[
  {id:'mile-rock-tin',x:0,z:1,y:.4,label:'Open the weatherproof tin tucked under the bench',text:'Inside a painted biscuit tin sit dry charcoal kindling and a half-flask of clean lamp oil left for night travelers.',give:{oil:1,charcoal:2}}
 ]
}

const cedarRailHorse = {
 id:'cedar-rail-horse',size:'stop',on:'road',
 name:'Cedar Rail-Horse',x:-24458,z:-7806,yaw:1.63,r:8,
 text:'A sturdy split-cedar shaving horse standing in a sunny turnout along the north bush road, knee-deep in fragrant white curls and stacked fence rails.',
 props:[
  {type:'sawhorse',x:0,z:0,a:.1},
  {type:'woodpile',x:-2,z:-1,a:.3},
  {type:'fence',x:2,z:-1,a:-.2}
 ],
 finds:[
  {id:'rail-pegs',x:1,z:1,y:.5,label:'Untie the bundle of hand-shaved cedar pegs',text:'Bound neatly with bark strips sit three tapered cedar pegs and two clean lengths of split timber.',give:{peg:3,wood:2}}
 ]
}

const charcoalPitRing = {
 id:'charcoal-pit-ring',size:'stop',on:'road',
 name:'Charcoal Pit Ring',x:-24547,z:-8452,yaw:-1.5,r:8,
 text:'A wide blackened ring of raked turf where a bush collier burned white birch under sod last autumn, leaving a tidy stack of dry billets and black ringing coals.',
 props:[
  {type:'stones',x:0,z:0,a:0},
  {type:'woodpile',x:-2,z:-2,a:.3},
  {type:'barrels',x:2,z:1,a:.1}
 ],
 finds:[
  {id:'birch-charcoal',x:2,z:0,y:.5,label:'Scoop from the covered blacksmith’s charcoal cask',text:'Dry, shiny black birch charcoal fills the lidded oak cask, ready for any smithy hearth.',give:{charcoal:4}}
 ]
}

const portageTube1 = {
 id:'portage-tube-1',size:'stop',on:'shore',
 name:'Copper Tube #1 (Amateewakea)',x:-41520,z:-990,yaw:0,r:8,
 text:'A green-tarnished copper message tube wired tightly to a wind-twisted shoreline cedar overlooking the far west end of West Arm.',
 props:[
  {type:'sign',x:0,z:0,a:0},
  {type:'stones',x:-2,z:-1,a:.2},
  {type:'woodpile',x:2,z:-1,a:-.3}
 ],
 finds:[
  {id:'tube-slip-1',x:0,z:1,y:.5,label:'Unscrew Copper Message Tube #1',text:'Inside on oiled linen: “1889 Canoe Wager, Tube 1 of 4. Beat the steam launch out of Amateewakea! Paddle east-southeast down the narrow north channel to the leaning shore birch for Tube 2.” A cake of spruce gum seals the cap.',give:{gum:1}}
 ]
}

const pianoCrateReef = {
 id:'piano-crate-reef',size:'stop',on:'island',
 name:'Piano-Crate Reef',x:-41052,z:-465,yaw:1.96,r:9,
 text:'An upright parlour piano and its broken pine shipping crate stranded high on a granite reef, stencilled “BEETHOVEN PIANO CO., FOR THORNWEIR HALL” after sliding off a wet barge in 1892.',
 props:[
  {type:'piano',x:0,z:0,a:.2},
  {type:'crates',x:-2,z:1,a:.4},
  {type:'stones',x:2,z:-1,a:-.2}
 ],
 finds:[
  {id:'piano-bench-pouch',x:1,z:1,y:.5,label:'Lift the warped lid of the piano keyboard',text:'Inside the felt-lined keybed lie a dry roll of linen cloth and ten silver coins from the Thornweir hall deposit.',give:{gold:10,cloth:1}}
 ]
}

const spyglassTripod = {
 id:'spyglass-tripod',size:'stop',on:'island',
 name:'Spyglass Tripod',x:-38026,z:-1709,yaw:0.79,r:8,
 text:'A crooked cedar tripod lashed with wire holding a weathered brass spyglass aimed across West Arm squarely at a rival lumber company’s cordwood landing.',
 props:[
  {type:'telescope',x:0,z:0,a:0},
  {type:'bench',x:-2,z:-1,a:.2},
  {type:'crates',x:2,z:-1,a:-.3}
 ],
 finds:[
  {id:'watchman-slate',x:2,z:0,y:.5,label:'Check the watchman’s tally box beside the tripod',text:'Next to a pencilled log of rival boom rafts sit a pocket bottle of ink and a warm flask of cordial.',give:{cordial:1,ink:1}}
 ]
}

const portageTube2 = {
 id:'portage-tube-2',size:'stop',on:'shore',
 name:'Copper Tube #2 (Channel Birch)',x:-38240,z:-2520,yaw:1.57,r:8,
 text:'A second copper wager tube hung with copper wire from a shoreward granite cairn beside a leaning white birch on the north channel narrows.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'sign',x:2,z:-1,a:-.2},
  {type:'woodpile',x:-2,z:-1,a:.3}
 ],
 finds:[
  {id:'tube-slip-2',x:0,z:1,y:.4,label:'Unscrew Copper Message Tube #2',text:'Inside the dry brass threads: “Tube 2 of 4. You have the wind! Cross the open Arm southeast to the small mossy islet north of the ferry narrows for Tube 3. Keep clear of the shoal rock.” A tin of hull grease sits wired beneath.',give:{grease:1}}
 ]
}

const pitchKettleCove = {
 id:'pitch-kettle-cove',size:'stop',on:'shore',
 name:'Pitch-Kettle Cove',x:-35020,z:-3020,yaw:1.57,r:8,
 text:'A sheltered granite pocket on the north shore where a squat black iron pine-pitch kettle rests on three soot-dark flat stones for passing canoe crews patching bark seams.',
 props:[
  {type:'kettle',x:0,z:0,a:0},
  {type:'stones',x:2,z:-1,a:.2},
  {type:'woodpile',x:-2,z:-1,a:.3}
 ],
 finds:[
  {id:'spruce-gum-cakes',x:-1,z:1,y:.3,label:'Pry up the cooled pitch cakes beside the kettle',text:'Wrapped in dry cedar bark sit three clean cakes of pine spruce-gum and a dollop of tallow grease.',give:{gum:3,grease:1}}
 ]
}

const portageTube3 = {
 id:'portage-tube-3',size:'stop',on:'island',
 name:'Copper Tube #3 (Narrows Islet)',x:-33500,z:3049,yaw:4.71,r:8,
 text:'A moss-ringed granite islet north of Big Cut holding the third copper wager tube bolted cleanly to an iron pin above the high-water lichen line.',
 props:[
  {type:'stones',x:0,z:0,a:.2},
  {type:'sign',x:-2,z:0,a:.1},
  {type:'lantern',x:2,z:-1,a:0}
 ],
 finds:[
  {id:'tube-slip-3',x:0,z:1,y:.4,label:'Unscrew Copper Message Tube #3',text:'On crisp oiled paper: “Tube 3 of 4. One fast sprint left! Swing southwest past Big Cut into Shanty Bay and land on the lone pine islet off the east point. First canoe home takes the wager purse.” A sip of spruce cordial waits beside it.',give:{cordial:1}}
 ]
}

const alligatorBoiler = {
 id:'alligator-boiler',size:'stop',on:'shore',
 name:'Stranded Alligator Boiler',x:-33240,z:-3020,yaw:0.39,r:9,
 text:'The riveted iron boiler of an 1880s steam warping-tug hauled high onto a bare granite shore like a rusting iron whale, its brass whistle long since claimed by loggers.',
 props:[
  {type:'barrels',x:0,z:0,a:.2},
  {type:'stones',x:-2,z:-1,a:.3},
  {type:'crates',x:2,z:1,a:-.2},
  {type:'sign',x:2,z:-2,a:.1}
 ],
 finds:[
  {id:'boiler-fittings',x:1,z:1,y:.5,label:'Unbolt the loose fittings by the firebox door',text:'Salvaged from the ashpan sit two heavy wrought-iron bars and a clean boiler-wrench tool kit.',give:{bar:2,tools:1}}
 ]
}

const stiltsPortage = {
 id:'stilts-portage',size:'stop',on:'shore',
 name:'Stilts Portage',x:-31550,z:2730,yaw:2.36,r:8,
 text:'A rack of notched cedar mud-stilts propped beside a swampy canoe carry under a hand-lettered board reading “SHORT MEN TAKE THE BLUE PAIR.”',
 props:[
  {type:'sign',x:0,z:-1,a:0,text:'Blue Pair: Short Men'},
  {type:'woodpile',x:-2,z:0,a:.2},
  {type:'canoe',x:2,z:2,a:-.3}
 ],
 finds:[
  {id:'portage-lunch',x:-1,z:1,y:.5,label:'Check the waterproof pack hung on the stilt-post',text:'Left high and dry out of the mud sit two loaves of trail bannock and a bar of dried pemmican.',give:{bannock:2,pemmican:1}}
 ]
}

const echoAmphitheatre = {
 id:'echo-amphitheatre',size:'stop',on:'island',
 name:'Echo Amphitheatre',x:-32190,z:2920,yaw:5.11,r:9,
 text:'A curved natural theatre of pale West Arm granite where a shout across the narrows returns three clear voices off the facing shore cliff.',
 props:[
  {type:'stones',x:0,z:-2,a:.1},
  {type:'bench',x:0,z:1,a:0},
  {type:'lantern',x:2,z:0,a:0}
 ],
 finds:[
  {id:'echo-horn',x:1,z:1,y:.4,label:'Inspect the tin megaphone resting on the stone seat',text:'Tucked behind a weathered speaking-horn sit six bright coins and a small bottle of clear spirit left by celebrating rivermen.',give:{gold:6,spirit:1}}
 ]
}

const boomRingPoint = {
 id:'boom-ring-point',size:'stop',on:'shore',
 name:'Boom-Ring Point',x:-29430,z:2570,yaw:3.53,r:8,
 text:'A massive hand-forged iron boom-chain ring leaded deep into shoreline bedrock, rubbed bright as silver by twenty springs of white-pine rafts snubbing round the point.',
 props:[
  {type:'stones',x:0,z:0,a:.2},
  {type:'woodpile',x:-2,z:-1,a:.3},
  {type:'sign',x:2,z:-1,a:-.2}
 ],
 finds:[
  {id:'boom-shackle',x:1,z:1,y:.3,label:'Lift the spare iron toggle beside the granite ring',text:'Beside the leaded eye lie a forged steel bar and a heavy timber-splitting wedge.',give:{bar:1,wedge:1}}
 ]
}

const rangeBoardsPoint = {
 id:'range-boards-point',size:'stop',on:'shore',
 name:'Range-Boards Point',x:-28000,z:810,yaw:0.39,r:8,
 text:'Tall white-and-red painted channel range-boards canted noticeably off plumb since the spring ice-shove, still marking the deep cut into inner West Bay.',
 props:[
  {type:'sign',x:0,z:-1,a:.1},
  {type:'lantern',x:2,z:0,a:0},
  {type:'stones',x:-2,z:0,a:.2}
 ],
 finds:[
  {id:'range-lamp-jug',x:1,z:1,y:.4,label:'Check the beacon-tender’s locker stone',text:'Sheltered behind the lower range post sit two flasks of beacon oil and a spare cedar pin.',give:{oil:2,peg:1}}
 ]
}

const submergedCribIsle = {
 id:'submerged-crib-isle',size:'stop',on:'island',
 name:'Submerged Crib Isle',x:-26753,z:3221,yaw:0.39,r:8,
 text:'A half-drowned rock-filled cedar timber crib jutting from a low West Bay shoal, crowned with sun-bleached pine driftwood stacked dry above the waves.',
 props:[
  {type:'woodpile',x:0,z:0,a:.2},
  {type:'stones',x:-2,z:-1,a:.1},
  {type:'crates',x:2,z:0,a:-.2}
 ],
 finds:[
  {id:'crib-driftwood',x:1,z:1,y:.4,label:'Gather sound cedar from the bleached crib deck',text:'Three clean lengths of seasoned cedar timber and a coiled hand-line with dried fish wait atop the dry crib stones.',give:{wood:3,fish:1}}
 ]
}

const heronGraniteShelf = {
 id:'heron-granite-shelf',size:'stop',on:'island',
 name:'Heron Granite Shelf',x:-24551,z:2512,yaw:0,r:8,
 text:'A low sun-warmed slab of pink granite on the eastern edge of West Bay where a bleached wooden decoy and one weathered ash oar rest lashed to a twisted jackpine.',
 props:[
  {type:'rowboat',x:1,z:2,a:.3},
  {type:'stones',x:-2,z:-1,a:.1},
  {type:'crates',x:2,z:-1,a:-.2}
 ],
 finds:[
  {id:'heron-tackle',x:2,z:0,y:.4,label:'Open the waxed tackle tin under the oar blade',text:'Inside sit two smoked fillets of perch and a tin of waterproofing tallow grease.',give:{fish:2,grease:1}}
 ]
}

const deadmanFerryPost = {
 id:'deadman-ferry-post',size:'stop',on:'shore',
 name:'Deadman Ferry Post',x:-34310,z:4780,yaw:0.39,r:8,
 text:'A thick cedar deadman timber iron-bolted into Big Cut bedrock where the first hand-hauled cable ferry tied off thirty years ago before moving upriver to Kestrel Point.',
 props:[
  {type:'stump',x:0,z:0,a:0},
  {type:'stones',x:-2,z:-1,a:.2},
  {type:'sign',x:2,z:-1,a:-.1}
 ],
 finds:[
  {id:'deadman-wrench',x:1,z:1,y:.4,label:'Check the oiled pouch wired to the cable bolt',text:'Wrapped against lake spray sit a solid set of rigging tools and a tin of cable grease.',give:{tools:1,grease:1}}
 ]
}

const portageTube4 = {
 id:'portage-tube-4',size:'stop',on:'island',
 name:'1889 Wager Cache (Tube #4)',x:-36257,z:6158,yaw:5.89,r:9,
 text:'A lone white-pine islet in Shanty Bay where a soldered brass biscuit tin lies tucked beneath a flat granite slab, completing the 1889 Amateewakea-to-Shanty Bay canoe wager.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'crates',x:-2,z:1,a:.2},
  {type:'sign',x:2,z:-1,a:-.2}
 ],
 finds:[
  {id:'wager-purse-1889',x:0,z:1,y:.4,label:'Unlatch the 1889 canoe-wager biscuit tin',text:'Inside beneath a pewter plaque reading “FASTEST PADDLE ON WEST ARM, 1889” lie thirty sovereign gold coins, two bars of trail pemmican, and two sealed flasks of spruce cordial.',give:{gold:30,pemmican:2,cordial:2}}
 ]
}

const benchmarkDisc1 = {
 id:'benchmark-disc-1',size:'stop',on:'bush',
 name:'Survey Benchmark Disc #1',x:-32580,z:-12000,yaw:-1.98,r:8,
 text:'A heavy brass survey disc bolted flush into a high northwest granite crest, ringed by three stacked quartz sighting stones.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'sign',x:2,z:-1,a:-.2}
 ],
 finds:[
  {id:'disc-note-1',x:0,z:1,y:.3,label:'Read the stamped collar on Survey Disc #1',text:'Scratched round the brass rim: “N.B.S. #1, 1891. Follow the red burn west-southwest three ridges to #2, where the twin pine splits the sky.” Beside it sits an unopened ink flask.',give:{ink:1,gold:4}}
 ]
}

const benchmarkDisc2 = {
 id:'benchmark-disc-2',size:'stop',on:'bush',
 name:'Survey Benchmark Disc #2',x:-35480,z:-11000,yaw:-2.7,r:8,
 text:'A second brass survey benchmark pinned into bare gneiss high above the northwest burn, its bronze rim scarred by compass scratches.',
 props:[
  {type:'stones',x:0,z:0,a:.2},
  {type:'sign',x:-2,z:0,a:.1}
 ],
 finds:[
  {id:'disc-note-2',x:0,z:1,y:.3,label:'Read the scratched bearing on Survey Disc #2',text:'Etched beside the crosshairs: “N.B.S. #2: Do not trust the needle near the rust iron; drop southwest toward the quiet granite beaver tarn for #3.” A bright red garnet crystal rests in the cairn niche.',give:{garnet:1}}
 ]
}

const benchmarkDisc3 = {
 id:'benchmark-disc-3',size:'stop',on:'bush',
 name:'Survey Benchmark Disc #3',x:-37340,z:-9460,yaw:-0.58,r:8,
 text:'A third brass survey disc set into a flat mossy rock beside a quiet beaver tarn in the northwest spruce hollows, with a tiny tin tag wired beneath its bolt.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'woodpile',x:-2,z:-1,a:.3}
 ],
 finds:[
  {id:'disc-note-3',x:0,z:1,y:.3,label:'Unfold the tin tag wired under Survey Disc #3',text:'Stamped cleanly with a nail punch: “N.B.S. #3: Two miles west-by-south past the black spruce hollow, under three flat stones stacked like pancakes, lies my clean sample box. H.K.” A smooth lump of soapstone sits beneath.',give:{soapstone:1}}
 ]
}

const benchmarkCache = {
 id:'benchmark-cache',size:'stop',on:'bush',
 name:'Prospector’s Cairn Cache',x:-39420,z:-9780,yaw:-2.94,r:9,
 text:'Three broad flat granite slabs stacked neatly like pancakes beside a quiet burnt-ridge pond, hiding the waxed canvas sample box promised by the three brass survey discs.',
 props:[
  {type:'stones',x:0,z:0,a:.2},
  {type:'crates',x:2,z:0,a:-.1},
  {type:'lantern',x:-2,z:1,a:0}
 ],
 finds:[
  {id:'hk-sample-cache',x:1,z:1,y:.4,label:'Lift the capstone off H.K.’s sample cache',text:'Dry and untouched inside oiled canvas lie three rich chunks of nickel ore, two pink garnets, a forged steel bar, and twenty-five gold coins from the 1891 syndicate.',give:{gold:25,nickel:3,garnet:2,bar:1}}
 ]
}

const runawayOxHollow = {
 id:'runaway-ox-hollow',size:'stop',on:'bush',
 name:'Runaway Ox’s Hollow',x:-27620,z:5580,yaw:0.34,r:9,
 text:'A sheltered sunlit granite hollow deep in the hardwoods where flattened bracken, a polished brass ox-bell, and an untouched meat-pie tin mark where Hector the runaway ox finally slept off his cider spree.',
 props:[
  {type:'stones',x:0,z:-1,a:.2},
  {type:'barrels',x:-2,z:1,a:.3},
  {type:'crates',x:2,z:1,a:-.2}
 ],
 finds:[
  {id:'hector-bell-cache',x:0,z:1,y:.4,label:'Pick up the brass ox-bell and intact pie tin',text:'Beside Hector’s shed brass collar-bell lie two warm-spiced tourtières sealed in tin, a strip of harness leather, and a sixteen-coin reward purse dropped in the moss.',give:{gold:16,tourtiere:2,leather:1}}
 ]
}

const finnishChoirStage = {
 id:'finnish-choir-stage',size:'stop',on:'bush',
 name:'Finnish Choir Stage',x:-42600,z:-10600,yaw:-3.14,r:10,
 text:'A semi-circular dry-stone terrace stacked by homesick Finnish loggers against a resonant granite ridge in the far northwest bush for Sunday four-part harmony.',
 props:[
  {type:'stones',x:0,z:-2,a:0},
  {type:'bench',x:-2,z:2,a:.2},
  {type:'bench',x:2,z:2,a:-.2},
  {type:'fire',x:0,z:3,a:0},
  {type:'lantern',x:3,z:0,a:0}
 ],
 finds:[
  {id:'choir-songbook-tin',x:0,z:0,y:.5,label:'Open the choir-master’s tin on the stone ledge',text:'Wrapped carefully beside hand-copied Kalevala hymn sheets sit a bottle of ink and a celebratory flask of berry cordial.',give:{cordial:1,ink:1}}
 ]
}

const canoeBuildingBed = {
 id:'canoe-building-bed',size:'stop',on:'bush',
 name:'Canoe-Building Bed',x:-30620,z:-6860,yaw:-1.14,r:9,
 text:'A flat sandy clearing beside a quiet northern tarn ringed with twenty driven white-cedar bending stakes where bush builders shaped birchbark hulls from clear winter trees.',
 props:[
  {type:'woodpile',x:-2,z:-1,a:.2},
  {type:'sawhorse',x:2,z:0,a:-.3},
  {type:'stones',x:0,z:2,a:.1}
 ],
 finds:[
  {id:'canoe-rib-bundle',x:0,z:0,y:.4,label:'Gather the seasoned cedar ribs and spruce gum',text:'Left weighted under flat stones sit two clean lengths of split cedar and two cakes of strained spruce gum.',give:{gum:2,wood:2}}
 ]
}

const ironRungOutcrop = {
 id:'iron-rung-outcrop',size:'stop',on:'bush',
 name:'Iron-Rung Fire Bluff',x:-31300,z:-10560,yaw:0.86,r:9,
 text:'A high bald granite bluff overlooking miles of black spruce where timber fire-watchers leaded hand-forged iron climbing rungs straight up the cliff face to a wind-scoured lookout cairn.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'sign',x:2,z:-1,a:-.2},
  {type:'lantern',x:-2,z:1,a:0}
 ],
 finds:[
  {id:'firewatch-ration',x:1,z:1,y:.4,label:'Open the lookout’s dry signal locker',text:'Protected from snowmelt inside an iron tin sit a bar of trail pemmican and two flasks of signal-lantern oil.',give:{pemmican:1,oil:2}}
 ]
}

const blueberryBarren = {
 id:'blueberry-barren',size:'stop',on:'bush',
 name:'Burnt-Ridge Blueberry Barren',x:-41400,z:-7400,yaw:-0.06,r:9,
 text:'An open sun-baked granite ridge swept clean by an old bush fire and carpeted waist-low in heavy blue wild berries, with two woven ash picking baskets resting on a flat rock.',
 props:[
  {type:'crates',x:0,z:0,a:.2},
  {type:'stones',x:-2,z:-1,a:.1},
  {type:'bench',x:2,z:1,a:-.2}
 ],
 finds:[
  {id:'berry-baskets',x:0,z:1,y:.4,label:'Harvest the ripe berries beside the ash baskets',text:'Plump, sun-warmed lowbush blueberries fill your pack by the handful in under a minute.',give:{berries:5}}
 ]
}

const herbalistStones = {
 id:'herbalist-stones',size:'stop',on:'bush',
 name:'Herbalist’s Drying Ledges',x:-27200,z:-8600,yaw:2.62,r:8,
 text:'Broad sun-heated slabs of grey shield rock north of Oakmere ringed with wild white yarrow, pungent juniper brush, and tied cedar herb-drying hurdles.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'bench',x:-2,z:1,a:.2},
  {type:'crates',x:2,z:-1,a:-.2}
 ],
 finds:[
  {id:'dried-simples',x:1,z:1,y:.4,label:'Collect the cured herb bundles off the warm ledge',text:'Neatly tied with basswood twine sit crisp bundles of wild yarrow, juniper berries, and willow-bark tea.',give:{yarrow:3,juniper:2,willowtea:1}}
 ]
}

const leaningTableRock = {
 id:'leaning-table-rock',size:'stop',on:'bush',
 name:'Leaning Table Rock',x:-41800,z:2500,yaw:-0.5,r:9,
 text:'A massive ice-shoved glacial erratic balanced dry on three fieldstone cobbles, forming a natural stone shelter packed neat underneath with split birch firewood.',
 props:[
  {type:'stones',x:0,z:-1,a:.2},
  {type:'woodpile',x:-1,z:1,a:.1},
  {type:'fire',x:2,z:2,a:0}
 ],
 finds:[
  {id:'erratic-shelter-cache',x:0,z:1,y:.4,label:'Reach beneath the dry granite overhang',text:'Kept bone-dry under the giant boulder sit three armloads of seasoned birch wood and a waxed parcel of bannock.',give:{wood:3,bannock:1}}
 ]
}

const abandonedRootCellar = {
 id:'abandoned-root-cellar',size:'stop',on:'bush',
 name:'Old Ridge Root Cellar',x:-39400,z:9000,yaw:-1.34,r:9,
 text:'An intact dry-stone root cellar cut into a burnt sandy ridge north of Noelville, its heavy cedar plank door still latched tight with a carved maple toggle.',
 props:[
  {type:'stones',x:0,z:-1,a:.1},
  {type:'barrels',x:-2,z:1,a:.2},
  {type:'crates',x:2,z:1,a:-.2}
 ],
 finds:[
  {id:'cellar-crocks',x:0,z:1,y:.4,label:'Lift the cool stone crocks inside the cellar door',text:'Stored cool out of the summer heat sit three tins of preserved trail food and two jars of granulated maple sugar.',give:{food:3,sugar:2}}
 ]
}

const mapleArchStones = {
 id:'maple-arch-stones',size:'stop',on:'bush',
 name:'Maple-Sugar Arch',x:-31800,z:8000,yaw:-2.46,r:9,
 text:'A U-shaped dry-stone boiling arch standing quiet among tall sugar maples, with a black syrup kettle and a wire ring of rusted iron sap-spiles hanging from a beech branch.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'kettle',x:0,z:2,a:0},
  {type:'woodpile',x:-2,z:-1,a:.3}
 ],
 finds:[
  {id:'sugarbush-tin',x:2,z:0,y:.4,label:'Open the waxed sugar-maker’s syrup tin',text:'Sealed tight with beeswax inside a birchbark box sit dark amber maple syrup and two bricks of maple sugar.',give:{maple:2,sugar:2}}
 ]
}

const sluiceGateCreek = {
 id:'sluice-gate-creek',size:'stop',on:'bush',
 name:'Splash-Dam Sluice',x:-33000,z:13600,yaw:0.18,r:9,
 text:'A weathered squared-timber log-drive splash dam straddling a rocky tributary above the French River, its iron gate-ratchet still bolted tight to the hemlock sill.',
 props:[
  {type:'footbridge',x:0,z:0,a:0},
  {type:'woodpile',x:-2,z:-1,a:.2},
  {type:'stones',x:2,z:1,a:-.1}
 ],
 finds:[
  {id:'sluice-iron',x:1,z:-1,y:.4,label:'Check the river-driver’s iron spike box',text:'Wedged behind the timber sill sit a forged iron log-wedge and two stout oak sluice pegs.',give:{wedge:1,peg:2}}
 ]
}

const beaverFootCrossing = {
 id:'beaver-foot-crossing',size:'stop',on:'bush',
 name:'Beaver-Dam Foot Crossing',x:-25820,z:6780,yaw:2.62,r:8,
 text:'A broad, solid old beaver dam across a mossy creek south of Thornweir, crowned with two flat-adzed cedar walking poles laid by bush travelers to keep boots dry.',
 props:[
  {type:'footbridge',x:0,z:0,a:.1},
  {type:'woodpile',x:-2,z:-1,a:.2},
  {type:'stones',x:2,z:1,a:-.2}
 ],
 finds:[
  {id:'crossing-pouch',x:1,z:1,y:.4,label:'Retrieve the oilskin pouch caught on the cedar pole',text:'Hung dry on a snagged branch sit a tin of healing salve and two clean cakes of spruce gum.',give:{salve:1,gum:2}}
 ]
}

export default [
 boomNarrows,graniteBench,chanterReach,
 kestrelFerry,stRochsFolly,vermilionSawmill,bouchardHomestead,meridianCamp,amateewakeaDepot,copperNarrows,
 cedarPointTrappers,rustSeamProspectors,chainmenFlycamp,ochreLedgePainters,stumpRoadLoggers,ballastNavvies,pickerelShoalCamp,wagonFamilyCamp,hollowRockFugitive,portageGuideCamp,hemlockPeelers,beaverMeadowBees,iceCuttersShanty,tinPeddlerTurnout,
 quittingTimeRock,liarsStump,graniteTroughSpring,runawayOxCollar,haircutStump,splitBoulderTally,runawayOxKeg,squirrelCabin,quoitsShelf,unfinishedMillstone,wildAppleCores,corduroyCulvert,threeWayMileRock,cedarRailHorse,charcoalPitRing,
 portageTube1,pianoCrateReef,spyglassTripod,portageTube2,pitchKettleCove,portageTube3,alligatorBoiler,stiltsPortage,echoAmphitheatre,boomRingPoint,rangeBoardsPoint,submergedCribIsle,heronGraniteShelf,deadmanFerryPost,portageTube4,
 benchmarkDisc1,benchmarkDisc2,benchmarkDisc3,benchmarkCache,runawayOxHollow,finnishChoirStage,canoeBuildingBed,ironRungOutcrop,blueberryBarren,herbalistStones,leaningTableRock,abandonedRootCellar,mapleArchStones,sluiceGateCreek,beaverFootCrossing
]
