// Region A (far west, x < -24000): granite narrows, timber drives, voyageur portages, few farms.
// Keep clear of French River 13 and Dokis 9 reserves.

const boomNarrows={
 id:'boom-narrows',size:'village',kind:'Timber-drive village',on:'shore',
 name:'Boom Narrows',x:-35470,z:1310,yaw:0,r:54,
 text:'Pine booms bottleneck in the granite pinch here, and the alligator tug Crawling Pike sits half up on greased skids with steam still curling from her stack.',
 buildings:[
  {id:'store',type:'store',x:-10,z:-4,a:.35,name:'Ouellet & Sons',paint:0x6e4a35,seed:11,open:true},
  {id:'cookhouse',type:'cookhouse',x:2,z:-7,a:0,name:'The Bean Kettle',paint:0x7c593c,seed:12,open:true},
  {id:'smithy',type:'smithy',x:14,z:-1,a:-.55,name:'Boom Forge',paint:0x4b443e,seed:13,open:true},
  {id:'bunk1',type:'bunkhouse',x:-16,z:-15,a:.25,name:'North Bunk',paint:0x64513d,seed:14,open:true},
  {id:'bunk2',type:'bunkhouse',x:-3,z:-18,a:0,name:'Drive Bunk',paint:0x594838,seed:15},
  {id:'boathouse',type:'boathouse',x:-14,z:7,a:.25,name:'Tug Shed',paint:0x5c4a38,seed:16},
  {id:'icehouse',type:'icehouse',x:19,z:-12,a:-.35,paint:0x746b5e,seed:17},
  {id:'cab1',type:'cabin',x:-21,z:-2,a:.55,paint:0x6a5540,seed:18},
  {id:'cab2',type:'cabin',x:9,z:-17,a:-.2,paint:0x735942,seed:19},
  {id:'privy',type:'privy',x:-23,z:-11,a:.7,paint:0x5e5346,seed:20}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:15,to:[0,36]},
  {id:'slip',type:'bench',x:8,z:11,a:.2},
  {id:'crawling-pike',type:'raft',custom:'crawling-pike',x:12,z:10,a:.15},
  {id:'gantry',type:'sign',x:-7,z:10,a:.2},
  {type:'canoe',x:-7,z:14,a:.4},
  {type:'rowboat',x:5,z:14,a:-.3},
  {id:'logs',type:'woodpile',x:8,z:5,a:.25},
  {type:'woodpile',x:-15,z:-8,a:1.2},
  {id:'sawyard',type:'sawhorse',x:10,z:-6,a:.5},
  {id:'grind',type:'grindstone',x:9,z:3,a:.3},
  {id:'dockbarrels',type:'barrels',x:-5,z:6,a:.1},
  {id:'storeyard',type:'crates',x:-6,z:1,a:.4},
  {id:'cookfire',type:'fire',x:2,z:1,a:0},
  {id:'yardbench',type:'bench',x:-3,z:-1,a:.1},
  {id:'mess',type:'table',x:6,z:-1,a:.1},
  {id:'wash',type:'washing',x:-17,z:-7,a:.8},
  {type:'lantern',x:-2,z:13,a:0},
  {type:'lantern',x:-5,z:0,a:0},
  {type:'lantern',x:9,z:1,a:0},
  {type:'lantern',x:11,z:-8,a:0},
  {id:'tote',type:'cart',x:-8,z:4,a:.4},
  {type:'hitch',x:-16,z:1,a:1.1},
  {id:'pump',type:'pump',x:0,z:-1,a:0},
  {type:'flag',x:-4,z:10,a:0},
  {type:'stump',x:16,z:6,a:0}
 ],
 paths:[
  [0,-16,0,17,2.0],[-12,-2,14,-1,1.8],[-10,-4,-10,2,1.4],[2,-7,2,3,1.5],
  [14,-1,10,11,1.4],[-16,-15,-10,-4,1.3],[-14,7,0,13,1.4],[-21,-2,-12,-2,1.2]
 ],
 beasts:[
  {kind:'dog',x:-3,z:5,n:2},
  {kind:'hen',x:7,z:-11,n:5},
  {kind:'horse',x:-17,z:2,n:1}
 ],
 finds:[
  {id:'brass-rule',x:-8,z:11,y:.7,label:'Check the scaler’s bucket',text:'Under three damp tally books lies a folding brass rule and a forgotten wedge.',give:{wedge:1,gold:3}},
  {id:'grease-tin',x:15,z:8,y:.6,label:'Look under the alligator skid',text:'Somebody wedged a tin of bear grease and two wooden pins beneath the grease-plank.',give:{grease:1,peg:2}},
  {id:'bean-crock',x:6,z:-5,y:.8,label:'Lift the back-porch lid',text:'Brigid hid a jar of spruce beer in the shade where the drivers would not look.',give:{sprucebeer:2}}
 ],
 people:[
  {id:'angus',name:'Angus MacRae',sex:'m',age:54,trade:'tug engineer',looks:'soot on his cheekbone, brass pressure gauge on his belt, one sleeve rolled short',temper:'wry',
   day:[[6,'slip','greases skids'],[10,'slip','tends boiler'],[12,'slip','oils winch'],[14,'grind','files brass'],[17,'mess','eats stew'],[21,'cab2']],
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
  {id:'simone',name:'Simone Ouellet',sex:'f',age:47,craft:'storekeeper',looks:'neat dark bun, spectacles on a black cord, red ledger under her left elbow',temper:'sharp',
   day:[[6,'jetty','checks barge'],[8,'storeyard','sorts crates'],[12,'storeyard','weighs flour'],[15,'dockbarrels','tallies freight'],[18,'storeyard','locks bins'],[21,'store']],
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
   day:[[6,'jetty','walks booms'],[9,'logs','sorts pine'],[12,'jetty','clears jam'],[15,'logs','peels spruce'],[17,'gantry','checks chain'],[21,'bunk1']],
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
  {id:'mikko',name:'Mikko Koskinen',sex:'m',age:31,craft:'blacksmith',looks:'wide shoulders, scorched leather apron, quiet grey eyes',temper:'quiet',
   day:[[6,'grind','sets bellows'],[9,'grind','sharpens pikes'],[12,'grind','tempers hooks'],[15,'sawyard','fits handles'],[18,'grind','banks forge'],[21,'cab1']],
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
  {id:'brigid',name:'Brigid Kerr',sex:'f',age:51,craft:'camp cook',looks:'flour on her forearms, iron ladle held like a sceptre, red kerchief',temper:'brisk',
   day:[[5,'cookfire','lights coals'],[8,'cookfire','stirs stew'],[11,'cookfire','dishes bowls'],[13,'cookfire','bakes bannock'],[16,'pump','hauls water'],[21,'cookhouse']],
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
   day:[[6,'gantry','scales logs'],[10,'gantry','measures'],[12,'dockbarrels','tallies casks'],[15,'jetty','scales pine'],[18,'storeyard','checks ledger'],[21,'bunk2']],
   home:'bunk2',
   lines:{
    hello:['Stand off that butt-end. I am measuring sixteen-foot white pine, not your boots.','Three knots in four feet and they still want full board measure. The nerve of bush cutters.','Every stick gets stamped on both ends. If it floats without my mark, it is somebody else’s headache.'],
    again:['Do not jog my elbow while I write. A crooked four looks like a nine to the head clerk.','Half the logs from Stump-Road came down with bark still on them. Sloppy winter.'],
    evening:['My eyes see timber rings when I blink. Sixteen inches, heart-rot, cull.'],
    rain:['Wet chalk smears. I have to carve my tallies into cedar splints like a beaver.'],
    winter:['Best time to scale is on the skidway before the river beats the ends to splinters.'],
    known:['You have a straight eye. Better than half the boys holding the tape.'],
    trouble:['Forty prime sticks vanished when that pin gave way. Head office blames my pencil before a thief.','Somebody moved my tally slate onto the sawhorse and sawed half a column off.'],
    about:['The Stump-Road cutters north of West Reach cut straight timber when they are sober, which is mostly Tuesdays.','Paddy sits out on the pier all night. Nothing floats past without Paddy knowing its mother’s name.']
   }},
  {id:'callum',name:'Callum Reid',sex:'m',age:28,trade:'river driver',looks:'rolled woollen trousers, sharp calked boots, bright grin missing one tooth',temper:'cheerful',
   day:[[6,'jetty','coils line'],[9,'slip','greases skid'],[11,'gantry','pikes logs'],[14,'mess','eats'],[17,'yardbench','plays cards'],[21,'bunk1']],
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
   day:[[7,'storeyard','sorts mail'],[10,'tote','checks freight'],[12,'tote','loads wagon'],[15,'gantry','counts sticks'],[18,'yardbench','balances books'],[21,'cab1']],
   home:'cab1',
   lines:{
    hello:['Name, trade, and whether you own your own axe. No? Then you are not on my sheet.','Three men signed pay vouchers with an X today, and two drew it differently than last Friday.','I count days, not excuses. Excuses do not balance at Ottawa.'],
    again:['If you are looking for lost wages, check the bottom of the card table in North Bunk.','Simone and I agree on one thing: men lose pencils faster than they lose mittens.'],
    evening:['Lamp oil burns fast when you have forty columns of cents to add twice.'],
    rain:['Oilcloth keeps the payroll dry. Nothing keeps the ink from running when a driver sneezes on it.'],
    winter:['Winter payroll is simple. Nobody can leave camp to spend it till April.'],
    known:['If you ever want steady clerk’s work, I know three depots that cannot add past twelve.'],
    trouble:['The mail tug from Veilwater is two days late with the silver coin. Men get noisy when paid in chits.','Simone has been glaring at every stranger since the boom parted.'],
    about:['Half this crew owes money to Ouellet and Sons before the snow melts.','Down at Amateewakea Boom-Head they have a clerk who files everything alphabetically by the men’s nicknames.']
   }},
  {id:'eetu',name:'Eetu Virtanen',sex:'m',age:39,trade:'saw-filer',looks:'magnifying loupe around his neck, neat blond beard, sawdust in his eyebrows',temper:'steady',
   day:[[7,'sawyard','saws planks'],[10,'logs','splits birch'],[12,'sawyard','shapes ribs'],[15,'grind','turns iron'],[18,'sawyard','whittles pegs'],[21,'bunk2']],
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
   day:[[6,'dockbarrels','checks rings'],[9,'dockbarrels','coils chain'],[12,'yardbench','eats'],[15,'logs','cuts splints'],[18,'jetty','lights lamps'],[22,'jetty','keeps watch']],
   home:'cab2',
   lines:{
    hello:['Keep your lantern low near the water or you will blind every boat coming through the pinch.','Forty years on the rivers and my left knee tells the weather better than the glass in Simone’s shop.','Who goes there? Speak plain; my ears are full of cataract water from seventy-nine.'],
    again:['Still awake at this hour? Good. Somebody ought to watch the timbers besides me and the mink.','The water drops two inches when the wind backs east. Watch your keel off the far rock.'],
    evening:['Night is when the narrows come alive. Owls, muskrats, and men who do not want their names known.'],
    rain:['My knee warned me at noon. Nobody listens to an old man’s knee until their roof leaks.'],
    winter:['When the ice locks in, I watch for wolves crossing the boom-sticks after Brigid’s chickens.'],
    known:['You walked right into the fog and sorted that mess out. Sit by my brazier anytime.'],
    trouble:['The night the boom went loose, I heard steel scraping on the ring. Thought it was ice till the logs moved.','A dark skiff slipped east toward Kestrel Ferry ten minutes after. Never showed a lamp.'],
    about:['Hector Roy at Kestrel Ferry keeps his cable oiled so quiet you could float a ghost past him.','In ninety-one we caught a forty-pound pike right off this pier. Hormidas still insists it was thirty-nine.']
   }},
  {id:'celeste',name:'Céleste Ouellet',sex:'f',age:19,trade:'store clerk',looks:'charcoal smudge on her nose, apron pockets full of pencils, quick dark eyes',temper:'curious',
   day:[[7,'yardbench','sweeps porch'],[10,'slip','sketches tug'],[12,'pump','draws water'],[15,'jetty','watches boats'],[18,'yardbench','draws map'],[21,'store']],
   home:'store',
   lines:{
    hello:['Aunt Simone says I am supposed to be weighing salt, so if she looks out, pretend you are buying ten pounds.','Look at that alligator winch gear. Whoever cast it put the pawls backward and somehow it works better.','Have you come from the east? Do the big steamers really have brass railings on the upper deck?'],
    again:['I sketched the Crawling Pike while Angus ate. Do not tell him; he swears drawings steal luck.','Two cents for a stick of licorice, or free if you tell me what is past the Big Cut.'],
    evening:['When the store shuts I practice perspective by candle. Mostly crooked chimneys so far.'],
    rain:['Rain ruins charcoal paper. Today I am stuck sorting shingle nails by size.'],
    winter:['In winter I sketch the frost ferns on the store glass before the stove melts them.'],
    known:['Wait till you see my sketch of the Granite Bench bell. Well, from Callum’s description anyway.'],
    trouble:['Aunt Simone hid my sketchbook behind the flour bins. Found her thumbprint in the meal in three minutes.','I want to row to Ochre Ledge and ask that Toronto painter how he mixes pine-green without muddying it.'],
    about:['There is a real painter camped out on Ochre Ledge island! Rémi says his guide is losing his mind waiting for the clouds to match.','My cousin went to North Bay and wrote back that they have electric lamps on Main Street. I do not believe half of it.']
   }},
  {id:'tobias',name:'Tobias Marsh',sex:'m',age:45,trade:'ice-man',looks:'sawdust in his cuffs, canvas vest, unhurried blink',temper:'slow',
   day:[[7,'logs','packs sawdust'],[10,'jetty','loads fish'],[12,'logs','chops blocks'],[15,'mess','eats'],[18,'cookfire','warms hands'],[21,'bunk2']],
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
   day:[[6,'wash','airs coat'],[9,'gantry','checks cables'],[12,'mess','eats stew'],[14,'tote','greases axle'],[17,'wash','mends wool'],[21,'bunk1']],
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
   offer:'Forty white-pine logs drifted out in Tuesday’s fog. Paddy swears he heard a file on the chain-ring before a dark skiff slipped east toward Kestrel Ferry. Check the boom slip, ask Hector two and a half miles east-southeast at Kestrel Ferry who passed, and check with Gérard nearly five miles west-northwest at Amateewakea.',
   ask:'Look into the cut boom',
   steps:[
    {do:'find',at:'boom-narrows',x:14,z:12,label:'Inspect the filed boom pin',text:'The iron shackle pin has bright fresh file marks on one cheek and a smear of pine tar on the collar.',log:'Fresh file marks on the boom shackle pin, with pine tar from a patched skiff.'},
    {do:'ask',who:'kestrel-ferry.hector',text:'Hector wipes his palms on his trousers. “Aye, a patched cedar skiff slid under my cable after midnight, heading west-northwest toward Amateewakea. No lamp, rowing with wrapped oars. Looked like young Gilles, the fellow Gérard docked three weeks’ wages.”',log:'Hector saw a tar-patched skiff heading west-northwest toward Amateewakea after midnight.'},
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
   offer:'Think you can beat the company mail-canoe clock? From our pier two and a third miles south-southeast through the channels to Chanter Reach wharf in eight minutes flat. Eighteen crowns if you touch their landing before the sand runs out.',
   ask:'Take Rémi’s channel wager',
   steps:[
    {do:'reach',x:-34720,z:5000,r:35,within:480,log:'Touch Chanter Reach wharf within eight minutes.'}
   ],
   reward:{gold:18,oatcakes:2},after:'Under eight minutes? Either you found a cleaner cut through the rocks or Aldéric’s boat is getting old. Fair coin, well won.'}
 ]
}

const graniteBench={
 id:'granite-bench',size:'village',kind:'Quarry village',on:'road',
 name:'Granite Bench',x:-29618,z:1397,yaw:-1.11,r:52,
 text:'A dry granite terrace off the Veilwater to Thornweir road, rung round with cut blocks and cedar shavings. Right in the front yard hangs a four-ton carved keystone with a foundry bell swinging inside it.',
 buildings:[
  {id:'inn',type:'inn',x:-11,z:6,a:.4,name:'The Split Wedge Inn',paint:0x844734,seed:21,open:true},
  {id:'store',type:'store',x:11,z:6,a:-.4,name:'Dunn & Quarry Supply',paint:0x6d5841,seed:22,open:true},
  {id:'smithy',type:'smithy',x:15,z:-6,a:-.7,name:'Bench Forge',paint:0x4c4743,seed:23,open:true},
  {id:'chapel',type:'chapel',x:-15,z:-6,a:.7,name:'St. Jude of the Rock',paint:0xd8d0be,seed:24,open:true},
  {id:'school',type:'school',x:-8,z:-16,a:.15,name:'Bench School',paint:0x8a4236,seed:25},
  {id:'mill',type:'mill',x:8,z:-16,a:-.2,name:'Cedar Shingle Mill',paint:0x685440,seed:26},
  {id:'stable',type:'stable',x:19,z:15,a:-1.1,name:'Freight Barn',paint:0x773e2e,seed:27},
  {id:'cab1',type:'cabin',x:-19,z:-15,a:.45,paint:0x645443,seed:28},
  {id:'cab2',type:'cabin',x:0,z:-21,a:0,paint:0x705d49,seed:29},
  {id:'cab3',type:'cabin',x:-19,z:14,a:.95,paint:0x5f503f,seed:30}
 ],
 props:[
  {id:'derrick',type:'stones',x:4,z:14,a:.2},
  {id:'keystone-bell',type:'stones',custom:'keystone-bell',x:0,z:14,a:0},
  {id:'blocks',type:'stones',x:-4,z:12,a:-.3},
  {type:'stones',x:4,z:7,a:.4},
  {id:'well',type:'well',x:0,z:1,a:0},
  {type:'trough',x:13,z:17,a:.2},
  {type:'hitch',x:-8,z:14,a:0},
  {id:'wagon',type:'cart',x:11,z:19,a:.5},
  {id:'sledge',type:'sledge',x:11,z:-11,a:-.4},
  {type:'woodpile',x:-9,z:-9,a:.2},
  {id:'cedar',type:'woodpile',x:2,z:-11,a:1.1},
  {id:'shingles',type:'sawhorse',x:5,z:-9,a:.3},
  {id:'grind',type:'grindstone',x:10,z:-4,a:.2},
  {id:'storecrates',type:'barrels',x:7,z:11,a:0},
  {id:'freight',type:'crates',x:11,z:13,a:.3},
  {id:'innbenches',type:'bench',x:-5,z:9,a:.3},
  {id:'storebench',type:'bench',x:4,z:3,a:-.3},
  {id:'squaretable',type:'table',x:-5,z:3,a:.1},
  {id:'yardfire',type:'fire',x:-3,z:-3,a:0},
  {id:'wash',type:'washing',x:-14,z:11,a:.8},
  {type:'sign',x:4,z:28,a:0},
  {type:'lantern',x:-4,z:18,a:0},
  {type:'lantern',x:5,z:11,a:0},
  {type:'lantern',x:-9,z:1,a:0},
  {type:'lantern',x:9,z:-1,a:0},
  {type:'fence',x:-14,z:22,a:0},
  {id:'herbs',type:'garden',x:-20,z:4,a:.2},
  {type:'flag',x:-4,z:22,a:0},
  {type:'swing',x:-13,z:-16,a:.3}
 ],
 paths:[
  [0,-20,0,54,2.2],[-14,-4,14,-4,1.8],[-11,6,11,6,1.8],[-15,-6,-11,6,1.4],
  [11,6,15,-6,1.4],[11,6,19,15,1.5],[-8,-16,8,-16,1.4],[0,14,0,54,2.2]
 ],
 beasts:[
  {kind:'horse',x:15,z:22,n:2},
  {kind:'ox',x:22,z:9,n:1},
  {kind:'dog',x:-5,z:8,n:1},
  {kind:'hen',x:-14,z:19,n:4},
  {kind:'cat',x:-8,z:9,n:1}
 ],
 finds:[
  {id:'quarry-wedge',x:5,z:16,y:.5,label:'Check the quarryman’s tool box',text:'Two feathers and a splitting wedge wrapped in oily burlap wait beside the derrick foot.',give:{wedge:1,tools:1}},
  {id:'inn-cookie-tin',x:-9,z:10,y:.8,label:'Peek inside the inn window-box',text:'Lucie set out a warm oatcake for the mail driver who never stopped.',give:{oatcakes:2}},
  {id:'chapel-shingles',x:-14,z:-10,y:.6,label:'Gather the spare cedar pins',text:'Paavo left a neat bundle of hand-riven pins under the chapel eaves.',give:{peg:5}}
 ],
 people:[
  {id:'gordon',name:'Gordon Fraser',sex:'m',age:58,trade:'quarrymaster',looks:'stone dust in his grey brows, brass calipers in his breast pocket, stout boots',temper:'stubborn',
   day:[[6,'derrick','checks hoist'],[9,'derrick','dresses stone'],[12,'derrick','tests bell'],[15,'blocks','trues arch'],[18,'innbenches','drinks'],[21,'cab2']],
   home:'cab2',
   lines:{
    hello:['Mind where you stand under that arch. Four tons of Nipissing granite does not forgive daydreaming.','We cut the keystone before the parish checked its purse. Best bell-tower on the road, walls or no walls.','Granite splits where the grain says, not where a Toronto contractor draws a pencil line.'],
    again:['That bell sounded dull as a pewter mug this morning. Somebody has been at it with cold iron.','Look at the tooling on that arch. Lorenzo has hands like a watchmaker.'],
    evening:['Stone holds the sun’s heat till nine o’clock. Sit on a dressed block if your back aches.'],
    rain:['Wet granite shows every hairline seam. Best day to inspect blocks, worst day to haul them.'],
    winter:['Frost splits stone cheaper than black powder if you fill the drill holes at dusk and walk away.'],
    known:['You have an eye for straight dealing. If you ever need a foundation laid, ask for Fraser.'],
    trouble:['Somebody knocked my mark off the ridge boulder and deadened the bell. Rival contractor’s trick, mark me.','My nephew Sam at Chanter Reach says granite cracks like pie crust. Wait till he pays for his own chimney.'],
    about:['Lorenzo Conti came off the railway tunnels and stayed for the quiet. Best stone-dresser north of Parry Sound.','Paavo has been framing the chapel roof since April. Good man, takes his time like cedar takes rain.']
   }},
  {id:'delphine',name:'Delphine Caron',sex:'f',age:44,craft:'innkeeper',looks:'starched white apron over dark wool, quick warm smile, keys jingling at her hip',temper:'warm',
   day:[[6,'yardfire','bakes bread'],[9,'squaretable','serves tea'],[12,'innbenches','clears plates'],[15,'well','draws water'],[18,'squaretable','sets supper'],[21,'inn']],
   home:'inn',
   trade:{sells:{tourtiere:3,venison:3,bannock:4,sprucebeer:3,grunt:2},buys:{meat:5,berries:5,grain:4,sugar:3}},
   lines:{
    hello:['Stamp the quarry grit off on the scraper before you cross my threshold. Soup is hot and the stove is drawing.','The Split Wedge Inn. Six beds upstairs, and only one of them slopes toward the wall.','Sit down, catch your breath. You look like you walked all the way from Veilwater against the wind.'],
    again:['More pie? Aristide swears the crust was thinner in eighty-seven, and he still eats two slices.','Leave your wet coat by the pipe. Just do not hang it over Eino’s mittens or you will smell of horse liniment.'],
    evening:['Lantern stays in the front pane till midnight for late teamsters. After that you sleep in the hay with the bay gelding.'],
    rain:['A wet road fills my parlour faster than a fair day. Half the mud on the Veilwater-Thornweir track ends up on my broom.'],
    winter:['In January we stack firewood to the porch ceiling and keep venison stew on the back burner round the clock.'],
    known:['You looked after my uncle like one of our own. Your bowl never goes empty in this house.'],
    trouble:['Uncle Aristide is seventy-four and bound to walk three miles to Bouchard’s with his fiddle and a grudge.','Teamsters leave granite dust in every teacup. I swear I could build a chimney from my dishwater.'],
    about:['Old Jean-Louis Bouchard down on the Thornweir road has been arguing with Aristide about a fiddle tune since Confederation.','Maeve across the yard sells everything from lamp glass to horse liniment, and remembers what you owed her grandfather.']
   }},
  {id:'aristide',name:'Aristide Caron',sex:'m',age:74,trade:'retired fiddler',looks:'silver hair under a woollen cap, green baize fiddle bag, cane he refuses to lean on',temper:'cranky',
   day:[[7,'innbenches','tunes fiddle'],[10,'well','critiques work'],[12,'well','gossips'],[15,'innbenches','plays reel'],[18,'yardfire','warms hands'],[21,'inn']],
   home:'inn',
   lines:{
    hello:['Keep your arm! I carried pork barrels up the French River when your father was still in short pants.','Delphine hides my walking boots every Tuesday. Jokes on her, I keep a second pair behind the flour chest.','You know the old tune for La Bastringue? Jean-Louis Bouchard plays the third bar sharp just to ruin my summer.'],
    again:['Still here? If you are walking east toward Thornweir, say so. I have a fiddle to settle.','My cane is for poking stubborn mules, not propping me up.'],
    evening:['Fiddle wood likes dry evening air. Damp mornings make the E-string whine like a taxman.'],
    rain:['Delphine locks the porch door when it rains. Calls it mercy; I call it mutiny.'],
    winter:['Give me a frozen swamp and snowshoes. Summer bush is all roots and advice from nieces.'],
    known:['We made good time on that road, did we not? Told Delphine I still had legs on me.'],
    trouble:['Nobody here will walk me past the wolf ridge to Bouchard’s without trying to shove me in a potato cart.','Léopold down at Chanter Reach stole my best rosin cake last autumn and left me pine pitch.'],
    about:['Jean-Louis Bouchard built his first cabin when there were no roads at all, only blazes and mud.','Lucie is a good girl, even if she sides with her mother about my boots.']
   }},
  {id:'eino',name:'Eino Mäkinen',sex:'m',age:37,trade:'freight teamster',looks:'heavy canvas jacket, knitted mittens tucked in his belt, windburned jaw',temper:'blunt',
   day:[[6,'wagon','harnesses'],[9,'wagon','loads blocks'],[12,'wagon','greases hubs'],[15,'freight','lashes load'],[18,'wagon','unhitches'],[21,'cab1']],
   home:'cab1',
   lines:{
    hello:['Stand clear of the bay mare’s heels. She only kicks men who walk up behind her whistling.','Two tons of curbstone on iron tyres, and the east road still has culverts tied with alder poles.','Talk fast. Horses hate standing in harness while men chew the fat.'],
    again:['Wagon grease costs less than a new axle. Tell that to the boys on the Veilwater road.','Seen any wolf tracks west of the shingle mill? My foal has not stopped shaking since Tuesday.'],
    evening:['Unhitch, water, rub down, oats. After that I think about my own supper.'],
    rain:['Clay ruts suck a wheel down to the spokes. Double-team weather.'],
    winter:['Winter hauling is honest work. Snow fills every hole the township forgot.'],
    known:['Good shooting on that ridge. The mares walked past the mill without laying their ears back once.'],
    trouble:['Two timber wolves came right down to the pasture rail last dusk and chased my yearling foal into the fence.','The corduroy culvert east of Thornweir dropped a plank under my rear wheel yesterday.'],
    about:['Red Shaw at the forge shoes a draft horse faster than any smith between here and Sturgeon Falls.','Baptiste over at Boom Narrows knows how to balance a sledge load, I will give him that.']
   }},
  {id:'lorenzo',name:'Lorenzo Conti',sex:'m',age:35,trade:'stone-dresser',looks:'chalked apron, wooden mallet tucked under one arm, steady brown eyes',temper:'precise',
   day:[[7,'blocks','drills wedge'],[10,'blocks','splits granite'],[12,'blocks','chisel work'],[15,'derrick','sets slings'],[18,'grind','sharpens bits'],[21,'cab2']],
   home:'cab2',
   lines:{
    hello:['A wooden mallet on a chisel, never an iron hammer. Iron mushrooms the head and sends splinters into your eye.','Look at the mica flecks in this block. Pink feldspar, black hornblende, hard as a landlord’s heart.','Granite remembers every bad blow. Take three light taps instead of one proud swing.'],
    again:['Tomasz holds the jumper-bar steadier every week. Soon I can trust him with a sill corner.','Find a chisel on the road? Look at the tang; every smith punches his own mark near the collar.'],
    evening:['My hands ring for an hour after I lay the mallet down. Hot tea takes the buzz out.'],
    rain:['I rig a canvas fly over the keystone when it pours. Wet chalk lines vanish in two minutes.'],
    winter:['Too cold to dress fine edges in January; the stone snaps off like glass. We split rough blocks instead.'],
    known:['You brought truth to a crooked deal. Gordon will not say thank you loud, so I will say it for him.'],
    trouble:['Somebody struck Gordon’s bell with a flat cold-chisel and notched the rim. Not a quarryman’s hand, too hasty.','A stranger in a torn company wool coat asked me last week where Gordon kept the boundary survey notes.'],
    about:['My cousin Pietro is laying branch-line ballast up in the northwest bush with the navvies. Sends me news on tobacco paper.','Gordon Fraser is hard as the rock he quarries, but his word weighs exact.']
   }},
  {id:'maeve',name:'Maeve Dunn',sex:'f',age:49,craft:'storekeeper',looks:'plaid shawl pinned with brass, sharp green eyes, tidy shelves behind her',temper:'shrewd',
   day:[[7,'storecrates','opens shutters'],[9,'storebench','weighs flour'],[12,'storecrates','sorts stock'],[15,'storebench','trades goods'],[18,'storecrates','tallies'],[21,'store']],
   home:'store',
   trade:{sells:{cloth:3,oil:3,tools:2,peg:6,powder:4,shot:8,food:4,sugar:3,grain:3},buys:{stone:6,wood:5,furs:4,berries:4,maple:3}},
   lines:{
    hello:['Everything on the shelf has a price, and the price on the wall is for cash, not promises.','Need lamp oil, shot, or a stout canvas patch? Step up before the freight wagon takes the last of it.','Mind that mitten barrel. My brother bought twenty dozen left-handed ones in Montreal; still moving them.'],
    again:['Back again? If you have a left-handed cousin with twelve hands, I can make you a bargain.','Coal oil went up two cents because the barge scraped a shoal off Oakmere.'],
    evening:['I count the till once by daylight and once by lamp. Never trust a copper coin in dusk light.'],
    rain:['Dry boots sell themselves on a wet Tuesday. I keep the oiled leather up front.'],
    winter:['Salt, tea, and woollen socks. Nobody buys lace when the thermometer drops below zero.'],
    known:['For you I will pull from the good bolts under the counter. None of the mildewed yardage.'],
    trouble:['That tin-peddler north on the road undercuts my dippers by a penny. Half of his leak at the seam anyway.','Freight from Veilwater is crawling because two planks are missing off the south culvert.'],
    about:['Delphine’s stew keeps half the road drivers sane. I supply her flour and she supplies my gossip.','Vi Sands down at Thornweir Exchange mixes up half the mail sacks between us and Elmwatch.']
   }},
  {id:'clara',name:'Clara MacLeod',sex:'f',age:26,trade:'schoolmistress',looks:'neat navy skirt, chalk dust on her cuffs, bundle of slates',temper:'brisk',
   day:[[7,'well','rings bell'],[9,'squaretable','checks slates'],[12,'squaretable','teaches'],[15,'herbs','gathers leaves'],[18,'innbenches','reads aloud'],[21,'cab3']],
   home:'cab3',
   lines:{
    hello:['Fourteen scholars, four readers, and one chimney that smokes whenever the wind blows west.','Mind the step by the school porch. The boys tried to jump five at once and took the riser with them.','If you know long division better than Émile’s saw knows how to keep quiet, step inside.'],
    again:['Spelling went better today. Only three children spelled granite with two n’s.','I found a painted turtle in my desk drawer this morning. Nobody confessed, though everybody grinned.'],
    evening:['I grade slates before supper so the chalk dust does not season my tea.'],
    rain:['On wet days the whole school smells of wet wool and pine-pitch boots.'],
    winter:['Half my class arrives on one toboggan behind Eino’s hay sledge.'],
    known:['The children asked if you chased the wolves off the ridge. I told them to finish their sums first.'],
    trouble:['Émile starts the shingle saw during arithmetic. Try asking seven times eight over a screaming cedar bolt.','Short three ink bottles and two maps. Ontario keeps growing on the wall while my paper shrinks.'],
    about:['Have you seen St. Roch’s church on the West Reach road? Big enough for a cathedral, and six people sit in the front pew while hay sits in the back.','Mabel Vance taught me which bog plants cure a winter cough when the doctor cannot reach us.']
   }},
  {id:'emile',name:'Émile Tremblay',sex:'m',age:41,trade:'shingle sawyer',looks:'cedar shavings clinging to his woollen vest, missing the tip of one little finger',temper:'cheerful',
   day:[[6,'shingles','oils saw'],[9,'cedar','splits bolts'],[12,'shingles','bundles shakes'],[15,'sledge','stacks cedar'],[18,'cedar','sweeps chips'],[21,'cab1']],
   home:'cab1',
   lines:{
    hello:['Smell that cedar? Keeps moths out of blankets and keeps a roof dry for thirty years.','Keep your fingers clear of the carriage. I left half an inch of my pinky in a bolt back in eighty-nine.','Two hundred and fifty shingles to a bundle, tapered true. No spoons leaving my mill.'],
    again:['Miss MacLeod sent a boy over to ask if I could saw quieter. I told him cedar does not whisper.','Need dry shavings for tinder? Scoop a sack off the south heap before Gordon complains.'],
    evening:['I shut the belt off at six sharp. My ears need an hour to stop humming.'],
    rain:['Rain lays the sawdust down. Only good thing about a drizzle.'],
    winter:['Frozen cedar splits crisp as a biscuit. Best shingles come off a frosty morning.'],
    known:['Good straight timber you brought past earlier. Anytime you need roof bundles, sing out.'],
    trouble:['Gordon will not let me stack green bolts near the chapel. Says cedar resin stains his stonework.','Belting slips whenever the creek damp rises off the peat bog.'],
    about:['Ernie Sawtell down at The Little Saw makes decent shingles, though he talks twice as fast as his blade turns.','Paavo uses my clear-heart bundles for the chapel eaves.']
   }},
  {id:'hector-s',name:'Hector Shaw',sex:'m',age:52,craft:'blacksmith',looks:'reddish beard streaked white, soot-blackened arms, leather apron',temper:'booming',
   day:[[6,'grind','stokes'],[9,'grind','points drills'],[12,'grind','tempers steel'],[15,'wagon','checks tyres'],[18,'grind','banks coals'],[21,'cab3']],
   home:'cab3',
   trade:{sells:{bar:3,wedge:3,tools:2,ore:2},buys:{ore:6,wood:4}},
   lines:{
    hello:['Speak up! Bellows and hammer take the edge off a whisper.','Bring a drill at noon and it is sharp by one. Bring it at ten to six and you hear my sermon on planning.','Red Shaw, thirty years at the anvil. Shoe a horse, weld a tyre, temper a cold-chisel so it bites granite.'],
    again:['Step out of the doorway, lad, you are blocking my light on the colour of the heat.','Cherry-red for bending, straw-yellow for an edge. Anything hotter and you burned your supper.'],
    evening:['Forge settles to a red eye at dusk. Best chair in the village is that stump by my door.'],
    rain:['Steam off a wet horse smells like old wool and pennies.'],
    winter:['Ice-calks on every shoe from November on. Slippery road costs a good gelding a leg.'],
    known:['You handle iron like you know which end gets hot. Always welcome at my door.'],
    trouble:['Quarry hands think a dull chisel fixes itself if you hit harder. All it does is ruin my afternoon.','Short on good Swedish steel billets since the last steamer skipped Veilwater.'],
    about:['Mikko over at Boom Narrows does tidy chain work. Quiet fellow; we got along grand for three hours without saying twelve words.','Eino takes better care of his team’s hooves than half the men take of their own boots.']
   }},
  {id:'lucie',name:'Lucie Caron',sex:'f',age:20,trade:'inn helper',looks:'braided brown hair, sleeves rolled high, bright teasing eyes',temper:'lively',
   day:[[6,'yardfire','heats kettles'],[9,'wash','hangs linen'],[12,'yardfire','serves soup'],[15,'wash','folds sheets'],[18,'innbenches','serves'],[21,'inn']],
   home:'inn',
   lines:{
    hello:['If Uncle Aristide asks you where his walking boots went, you never saw me carry them to the woodshed.','Tell me something from the lake! All I hear all week is granite prices and how crooked the culverts are.','Watch the grey cat by the hearth. She trips anyone carrying a full tray.'],
    again:['Did you see the hanging bell? When the wind blows hard out of the north it gives one little hum all by itself.','Mother says I talk too fast for country folk. I say country folk listen too slow.'],
    evening:['Once the supper dishes dry I sit on the porch rail and listen for stage bells down the Thornweir road.'],
    rain:['Wet evenings mean Uncle Aristide plays two reels before Mother takes his bow away.'],
    winter:['Last winter a snowdrift buried the porch window to the sill. We handed Eino his tea straight out the sash.'],
    known:['Uncle Aristide has not stopped bragging about his walk to Bouchard’s. Thanks for bringing him back whole.'],
    trouble:['Uncle Aristide sneaks his spare boots out the pantry window every time Mother turns her back.','The grey cat stole half a cold trout off my counter and hid under the derrick stones.'],
    about:['Céleste at Boom Narrows sent me a pencil sketch of the alligator tug. Looks like a stove on a raft.','Tomasz tries to whistle Polish dances while carrying water buckets. Spills half of every pail on the beat.']
   }},
  {id:'paavo',name:'Paavo Laine',sex:'m',age:46,trade:'carpenter',looks:'broad-axe over his shoulder, clean pine shavings on his boots, calm eyes',temper:'calm',
   day:[[7,'cedar','hefts rafters'],[10,'sledge','measures sill'],[12,'cedar','fits joints'],[15,'shingles','cuts pegs'],[18,'yardfire','whittles'],[21,'cab1']],
   home:'cab1',
   lines:{
    hello:['Square timber, tight mortise, oak peg. No iron nail holds like dry wood pinned into dry wood.','They bought the granite bell arch first and rafters second. Backwards, yes, but the roof will outlast us.','Step over the chalk line. I have three tenons cut to the hair.'],
    again:['Wood breathes with the rain. Leave room for it to move or it breaks your frame.','A sharp adze leaves a board smoother than a plane if your ankles stay out of the way.'],
    evening:['Good daylight leaves by seven in autumn. I lay out tomorrow’s cuts before the lamp comes on.'],
    rain:['Green pine swells tight in the wet. I keep my dry maple pins under an oilcloth.'],
    winter:['Winter is best for felling straight spruce. Sap is down and the grain dries without twisting.'],
    known:['Clean work helps the whole ridge. Stop by when the rafters go up.'],
    trouble:['Running short of seasoned white pine for the nave collar-beams. Half the mill run went east to the railway.','Every boy in Miss MacLeod’s school tries to climb my sawhorses at recess.'],
    about:['My countrymen up at Branch-Line Navvies are cutting rock for a spur line that may never see an engine. Good bread oven there, though.','St. Roch’s down the road built twice the chapel they needed; here we built half and stopped for breath.']
   }},
  {id:'mabel',name:'Mabel Vance',sex:'f',age:63,craft:'herbalist',looks:'grey hair in a wool net, woven willow basket on her arm, sharp observant eyes',temper:'dry',
   day:[[7,'herbs','cuts yarrow'],[10,'herbs','washes roots'],[12,'herbs','ties bundles'],[15,'yardfire','brews salve'],[18,'herbs','waters rows'],[21,'cab3']],
   home:'cab3',
   trade:{sells:{poultice:3,salve:3,willowtea:3,cordial:2,yarrow:4,willow:4},buys:{yarrow:5,willow:5,juniper:5,gum:4,berries:4}},
   lines:{
    hello:['Men laugh at yarrow poultices until a granite block rolls onto their instep. Then they knock politely.','Willow bark for aches, spruce gum for cuts, juniper for a chill. Just keep hemlock out of my basket.','You look whole enough today. Come back when the bush argues with your shins.'],
    again:['Need salve for the road? One dab seals a thorn scratch before the blackflies find it.','Do not crush my drying bunches. Three days of sun went into that yarrow.'],
    evening:['I steep willow bark after dusk. Smells bitter, sleeps you like a stone.'],
    rain:['Damp weather brings out every stiff knee from here to Veilwater. Busy afternoons for me.'],
    winter:['Juniper berries keep under snow if you know which granite ledges hold the sun.'],
    known:['You have good sense about the woods. Take an extra twist of yarrow next time you head northwest.'],
    trouble:['Bears tore up my favourite juniper patch north of the road. Left nothing but chewed branches and attitude.','Tomasz keeps wrapping his scraped knuckles in dirty quarry rags. I told him I will stitch his pockets shut.'],
    about:['Up on the sunny ledges north of Veilwater there are flat drying stones where yarrow grows thick as clover.','Miss MacLeod keeps a clean schoolhouse, which saves me half my winter calls.']
   }},
  {id:'tomas',name:'Tomasz Kowalski',sex:'m',age:29,trade:'apprentice driller',looks:'thick wrists, bandaged knuckles, wool cap pushed back, eager grin',temper:'eager',
   day:[[6,'freight','turns drill'],[9,'freight','packs wedges'],[12,'freight','sorts iron'],[15,'blocks','sets feathers'],[18,'grind','hauls bits'],[21,'cab2']],
   home:'cab2',
   lines:{
    hello:['Quarter turn every blow! Miss the twist and Lorenzo’s sledge bounces straight into my thumbs.','Two feet into solid granite since breakfast. My arms feel like boiled turnips, but the seam is opening clean.','Think I can buy a cedar skiff by next summer? I want to see the far end of the West Arm.'],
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
   offer:'Somebody took a cold-chisel to my ridge boundary mark and deadened the hanging arch bell in the night. Check the split-boulder stop half a mile south-southeast down the road for a dropped tool, show it to Lorenzo, and find who paid for the mischief.',
   ask:'Trace the sabotaged bell',
   steps:[
    {do:'find',at:'split-boulder-tally',x:0,z:0,label:'Inspect the notched cold-chisel',text:'Wedged beside the split boulder sits a short steel cold-chisel stamped with a crooked V, still dusted with fresh brass filings from a bell rim.',log:'Found a cold-chisel stamped V with brass filings beside the split boulder.'},
    {do:'ask',who:'granite-bench.lorenzo',text:'Lorenzo turns the chisel in his fingers. “Crooked V. That belongs to a Thornweir timber contractor’s man, Benoît, who used to work our pits before he fled debt into the bush. Check Hollow Rock Hideout, a little over two miles southwest of Chanter Reach beside a dark forest tarn.”',log:'Lorenzo traced the chisel mark to Benoît, hiding in Hollow Rock Hideout.'},
    {do:'ask',who:'hollow-rock-fugitive.benoit',text:'Benoît lowers his oar slowly. “Alright, keep your voice down. A Thornweir buyer paid me ten dollars to spoil Fraser’s stone test so he could buy the bench cheap. I never wanted to break the bell, only quiet it. If you tell Fraser, I am finished. Offer the buyer’s name instead, or make him pay for the chapel rafters.”',log:'Benoît confessed a Thornweir buyer paid him to sabotage Gordon Fraser’s bell and stone mark.'},
    {do:'choose',text:'You hold the buyer’s chisel and Benoît’s confession. Expose the buyer and Benoît straight to Gordon Fraser for full quarry pay, or bargain quietly so the buyer pays for St. Jude’s unfinished chapel roof?',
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
   offer:'My seventy-four-year-old uncle Aristide insists on walking nearly three miles southeast along the Thornweir road to Bouchard’s Three-Roof Farm to argue a fiddle tune with old Jean-Louis. Walk him there in one piece so I do not lose my mind.',
   ask:'Escort Aristide to Bouchard’s farm',
   steps:[
    {do:'escort',who:'granite-bench.aristide',to:'bouchard-homestead',log:'Escort Aristide Caron safely to Bouchard’s Three-Roof Farm.'}
   ],
   reward:{gold:20,tourtiere:2,bannock:2},after:'He made it all the way there without dropping his fiddle or insulting a horse? Bless you. Sit down and eat.'},
  {id:'granite-bench.wolves-at-the-pit',giver:'eino',title:'Wolves on the Shingle Ridge',kind:'hunt',
   offer:'Two bold timber wolves came right to my pasture rail at dusk and drove my bay yearling into the wire. Track them on the granite ridge less than half a mile west-northwest of Granite Bench and drive them off for good.',
   ask:'Hunt the ridge wolves',
   steps:[
    {do:'hunt',animal:'wolf',n:2,x:-30200,z:1100,r:240,log:'Hunt two timber wolves stalking the ridge less than half a mile west-northwest of Granite Bench.'}
   ],
   reward:{gold:24,venison:2,grease:2},after:'The horses stood quiet all night. Here is your coin, and Delphine sent two jars of venison stew for your pack.'}
 ]
}

const chanterReach={
 id:'chanter-reach',size:'village',kind:'Portage & fishing village',on:'shore',
 name:'Chanter Reach',x:-34760,z:5020,yaw:1.96,r:52,
 text:'A crescent granite cove below the Big Cut where nets dry in the wind and a forty-foot freight scow, La Marie-Jeanne, rests high on cedar cribbing as the village hall and post office.',
 buildings:[
  {id:'store',type:'store',x:-10,z:-3,a:.4,name:'Pelletier Post & Trade',paint:0x6d4f3a,seed:31,open:true},
  {id:'boathouse',type:'boathouse',x:12,z:8,a:-.45,name:'Chanter Slip',paint:0x57483a,seed:32,open:true},
  {id:'netshed',type:'netshed',x:-12,z:8,a:.45,paint:0x5d5244,seed:33},
  {id:'smokehouse',type:'smokehouse',x:-19,z:0,a:.65,paint:0x4e4338,seed:34},
  {id:'chapel',type:'chapel',x:12,z:-7,a:-.5,name:'Ste-Anne-du-Canal',paint:0xddd6c6,seed:35,open:true},
  {id:'sugarshack',type:'sugarshack',x:17,z:-16,a:-.35,paint:0x69513a,seed:36},
  {id:'cab1',type:'cabin',x:-17,z:-13,a:.45,paint:0x725943,seed:37},
  {id:'cab2',type:'cabin',x:-3,z:-15,a:.05,paint:0x62503e,seed:38},
  {id:'cab3',type:'cabin',x:7,z:-16,a:-.2,paint:0x755d47,seed:39}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:17,to:[0,38]},
  {id:'scow',type:'bench',x:5,z:4,a:-.2},
  {id:'marie-jeanne',type:'raft',custom:'marie-jeanne',x:0,z:2,a:.52},
  {type:'canoe',x:-6,z:15,a:.3},
  {type:'canoe',x:6,z:15,a:-.4},
  {type:'rowboat',x:10,z:16,a:.2},
  {id:'netrack',type:'nets',x:-7,z:10,a:.3},
  {id:'smoke',type:'fishrack',x:-13,z:2,a:.5},
  {id:'greenfire',type:'fire',x:-4,z:6,a:0},
  {id:'maplewood',type:'woodpile',x:18,z:-11,a:.2},
  {type:'woodpile',x:-16,z:-7,a:1.1},
  {id:'postbarrels',type:'barrels',x:-5,z:-6,a:.2},
  {id:'freight',type:'crates',x:6,z:11,a:-.2},
  {id:'greentable',type:'table',x:-5,z:-1,a:.1},
  {id:'covebench',type:'bench',x:6,z:8,a:-.3},
  {id:'boatwork',type:'sawhorse',x:7,z:1,a:.4},
  {id:'wash',type:'washing',x:-11,z:-11,a:.7},
  {type:'barrels',x:-4,z:10,a:.2},
  {type:'table',x:4,z:11,a:-.15},
  {type:'sign',x:5,z:13,a:-.1},
  {type:'lantern',x:-2,z:16,a:0},
  {type:'lantern',x:-4,z:-3,a:0},
  {type:'lantern',x:6,z:6,a:0},
  {type:'lantern',x:7,z:-5,a:0},
  {id:'well',type:'well',x:-5,z:-10,a:0},
  {id:'peas',type:'garden',x:2,z:-11,a:0},
  {id:'hives',type:'beehives',x:15,z:-11,a:-.3},
  {type:'stump',x:10,z:0,a:0},
  {type:'flag',x:-4,z:12,a:0}
 ],
 paths:[
  [0,-16,0,19,3.2],[-12,8,12,8,2.2],[-10,-3,12,-7,1.5],[-10,-3,0,8,1.5],
  [12,8,0,16,1.4],[-19,0,-10,-3,1.2],[12,-7,17,-16,1.2],[-17,-13,-3,-15,1.2]
 ],
 beasts:[
  {kind:'dog',x:3,z:11,n:1},
  {kind:'cat',x:-6,z:-3,n:2},
  {kind:'duck',x:-11,z:14,n:4},
  {kind:'hen',x:4,z:-12,n:4}
 ],
 finds:[
  {id:'scow-locker',x:3,z:5,y:.8,label:'Open La Marie-Jeanne’s bow locker',text:'Tucked behind a coil of dry hemp sits an oilskin packet of ink and maple sugar.',give:{ink:1,sugar:2}},
  {id:'smoke-rafter',x:-16,z:2,y:.7,label:'Check the cold smoking rack',text:'Noémie left two strips of alder-smoked whitefish wrapped in birch bark for a hungry paddler.',give:{whitefish:2}},
  {id:'boatwright-pins',x:10,z:12,y:.6,label:'Sort the cedar offcuts',text:'Aldéric’s bench sweepings yield four straight maple pins and a lump of clean spruce gum.',give:{peg:4,gum:2}}
 ],
 people:[
  {id:'ovide',name:'Ovide Lavoie',sex:'m',age:53,trade:'freighter',looks:'weathered canvas slicker, broad river-boat hands, grey sideburns',temper:'steady',
   day:[[6,'jetty','checks lines'],[9,'jetty','loads freight'],[12,'jetty','watches water'],[15,'scow','checks manifests'],[18,'jetty','moors barge'],[21,'cab2']],
   home:'cab2',
   lines:{
    hello:['Tie off on the south cleat. The north piling moves two inches when a swell rolls down from the Cut.','Freight goes south to Monetville and east across Nipissing. Been that way since before my knees creaked.','Watch the dark rock thirty yards off the point. She hides when the water is up and bites when it drops.'],
    again:['Wind is shifting east. Good for sailing west, miserable for rowing home.','Did you check the freight board inside La Marie-Jeanne? Solange keeps every parcel listed to the ounce.'],
    evening:['I walk the wharf once after supper to test every knot. Loose boat in the dark means a long swim at dawn.'],
    rain:['Rain lays the chop flat in the Cut. Best weather to pole a loaded scow if you have oilskins.'],
    winter:['In winter we drag freight over the ice with dogs and swear we will move to Kingston. Nobody ever goes.'],
    known:['You delivered that dispatch box straight and brought the receipt back dry. Name your berth anytime.'],
    trouble:['I have a wax-sealed tin dispatch box waiting for the east mail boat, and my own skiff has a cracked rib.','East wind pushes water out of the Cut until a loaded barge scrapes paint off her keel.'],
    about:['Aldéric hauled La Marie-Jeanne up onto cedar cribs after she sprang three planks in eighty-seven. Turned her into the best hall on the West Arm.','Rémi Tanguay comes roaring down from Boom Narrows in his cedar skiff like he owns both banks.']
   }},
  {id:'solange',name:'Solange Pelletier',sex:'f',age:48,craft:'postmistress',looks:'ink-dark apron, spectacles perched on her nose, brass post stamp on a chain',temper:'brisk',
   day:[[7,'postbarrels','sorts mail'],[9,'postbarrels','weighs parcels'],[12,'postbarrels','hands out post'],[15,'scow','airs hall'],[18,'scow','sets lamps'],[21,'store']],
   home:'store',
   trade:{sells:{food:3,grain:3,sugar:3,cloth:2,oil:3,ink:2,oatcakes:3,grunt:2},buys:{fish:5,furs:5,berries:4,maple:3,whitefish:4}},
   lines:{
    hello:['Letters go in the brass slot, parcels on the scales, and wet fish stay outside on the bench.','Saturday night there is a reel inside La Marie-Jeanne, provided Léopold finds fresh horsehair for his bow.','Pelletier Post and Trade. If a letter went to Noëlville by mistake, check back Thursday.'],
    again:['Do not lean wet elbows on my post blotter. It took me two weeks to get purple ink out of the last manifest.','Bring me good cloth or clean lamp oil and I will pay fair without haggling.'],
    evening:['I trim the three wicks in the scow hall before dark. Gives the cove a warm face from the water.'],
    rain:['A damp post office turns every gummed envelope into an argument.'],
    winter:['Winter mail comes on snowshoes from Veilwater. Half the envelopes arrive smelling of pine smoke and bacon.'],
    known:['The stove hood draws clean and the hall stays warm till midnight now. Take a seat up front Saturday.'],
    trouble:['La Marie-Jeanne’s drafty stove smokes out the dancers. Needs fresh cloth and lamp oil before Saturday.','Mathieu tracked perch scales across my counter twice this morning.'],
    about:['My husband used to haul mail to Sturgeon Falls before the Big Cut was blasted. Now boats come right to our wharf.','Rosalie Lavoie grows better turnips on carried marsh dirt than half the valley farms grow on clay.']
   }},
  {id:'mathieu',name:'Mathieu Desjardins',sex:'m',age:40,craft:'fisherman',looks:'tarred canvas bibs, scarred knuckles, dark curly hair under a knit toque',temper:'fiery',
   day:[[5,'jetty','lifts nets'],[8,'netrack','cleans catch'],[12,'netrack','tars twine'],[15,'netrack','mends floats'],[18,'scow','argues'],[21,'cab1']],
   home:'cab1',
   trade:{sells:{fish:5,whitefish:4,chowder:2,mapletrout:2},buys:{wood:4,cloth:3,oil:2}},
   lines:{
    hello:['Whitefish run deep off the channel shelf. Grab a smoked fillet before my sister sells the lot.','Somebody slit forty yards of my best linen gill-net below the Cut! A knife cut, clean as a butcher’s.','Do not step on the spread twine. Jeanne already gave me ten minutes of French over one torn mesh.'],
    again:['Seen a low grey punt sneaking round the southern reeds? Those skimmers took two fur bales too.','The garrison at Thornweir never paddles south of the weir. Too busy polishing their brass buttons.'],
    evening:['I hang my nets high at dusk so the mink and the thieves have to work for their supper.'],
    rain:['Fish bite fine in rain. Men just get sourer sitting in the stern.'],
    winter:['Through two feet of ice we still pull pickerel. Cold hands, sweet supper.'],
    known:['Those Cut skimmers will not bother our nets again. You earned every crown and a seat by our fire.'],
    trouble:['Four armed skimmers camped on a point below the Cut, robbing nets and fur crates off Monetville boats.','Solange banned me from her post counter until I change out of my fish boots.'],
    about:['My sister Noémie smokes fish over green alder till the whole cove smells like Sunday morning.','Jeanne Mercier can knot a net faster in the dark than I can in noon sun.']
   }},
  {id:'alderic',name:'Aldéric Pilon',sex:'m',age:62,craft:'boatwright',looks:'wood-shavings in his beard, brass dividers in his pocket, cedar-stained hands',temper:'proud',
   day:[[7,'boatwork','planes cedar'],[10,'boatwork','steams ribs'],[12,'boatwork','caulks seams'],[15,'covebench','shapes thwarts'],[18,'scow','inspects cribs'],[21,'cab3']],
   home:'cab3',
   trade:{sells:{wood:4,peg:6,gum:3,tools:2},buys:{maple:4,wood:5,gum:4}},
   lines:{
    hello:['Call La Marie-Jeanne a shed and see how fast a sixty-two-year-old swings a caulking mallet.','White cedar for the strakes, white oak for the ribs, and pine pitch boiled with tallow for the seams.','Every boat on this reach carries my chisel mark under the bow seat. Even the ones that beat me to port.'],
    again:['Mind the steam box. Boiling cedar smells sweeter than church incense and burns twice as fast.','Rémi’s skiff up at Boom Narrows? Built her light for speed. Told him not to hit rocks; he hits them anyway.'],
    evening:['I sweep cedar curls into a sack at dusk. Makes fine kindling for the chapel stove.'],
    rain:['Good day to bend ribs inside the shed. Damp air keeps the wood willing.'],
    winter:['I build three skiffs every winter while the lake sleeps. By ice-out they are spoken for.'],
    known:['You respect a straight keel. Come by the slip whenever your planking needs pine pitch.'],
    trouble:['A North Bay fellow asked why we roofed a horse-trough. Nearly tossed him straight into the cove.','Hard maple for stems is getting scarce near the shore; have to fetch it back from the ridges now.'],
    about:['Ovide has sailed forty thousand miles of narrow rock without sinking a cargo. Well, except La Marie-Jeanne, and she sank polite, right beside my rollers.','Henri Dagenais still knows how to stitch birchbark tight enough to hold tea.']
   }},
  {id:'jeanne',name:'Jeanne Mercier',sex:'f',age:56,trade:'net-mender',looks:'wooden netting shuttle dancing in her fingers, grey shawl, dry smile',temper:'dry',
   day:[[7,'wash','airs nets'],[10,'wash','mends mesh'],[12,'wash','knots twine'],[15,'jetty','checks reels'],[18,'scow','knits'],[21,'cab1']],
   home:'cab1',
   lines:{
    hello:['Keep your boots off the lead-line. A tangled net takes three hours of patience and I only brought two today.','Loons dive right through my mesh after suckers and look insulted when I shout at them.','Cotton twine rots if you leave it bunched wet. Hang it high in the breeze or buy new mesh every month.'],
    again:['Mathieu rips them, I sew them. Been the same bargain for twenty years.','Watch the shuttle, not my tongue, if you want to learn a proper sheet-bend.'],
    evening:['My eyes give out by eight in autumn. After that I knit mittens by feel.'],
    rain:['I move my stool inside the shed door and listen to the drops drum on the cedar shakes.'],
    winter:['Winter is when we knit brand-new trap nets from scratch. Half a mile of knots before April.'],
    known:['You cleared those thieves off the point. My fingers thank you; knife cuts mend twice as slow as pike tears.'],
    trouble:['Skimmers below the Cut slashed Mathieu’s best whitefish net across the floats. Waste of good linen.','A cormorant sat on my drying reel all morning and refused to move until I threw an old boot.'],
    about:['My cousins live near the Douglas and Purcell lots up toward North Monetville. Fine granite country if you like moving rocks before you plant oats.','Fiona buys clean furs, and never cheats a widow on the grade.']
   }},
  {id:'fiona',name:'Fiona Campbell',sex:'f',age:33,craft:'fur-buyer',looks:'tartan wool jacket, brass spring-scale in her coat, keen blue eyes',temper:'sharp',
   day:[[7,'freight','checks scales'],[10,'freight','meets canoes'],[12,'freight','packs bales'],[15,'postbarrels','grades pelts'],[18,'covebench','writes'],[21,'cab2']],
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
  {id:'leopold',name:'Léopold Fortin',sex:'m',age:46,craft:'sugar-maker & fiddler',looks:'maple-syrup stain on his cuff, fiddle case slung over his back, merry eyes',temper:'cheerful',
   day:[[7,'maplewood','stacks maple'],[10,'hives','checks hives'],[12,'hives','smokes bees'],[15,'scow','tunes fiddle'],[18,'scow','plays reels'],[21,'cab3']],
   home:'cab3',
   trade:{sells:{sugar:4,maple:3,sprucebeer:3},buys:{wood:5,berries:4}},
   lines:{
    hello:['Ninety hard maples stand on the rise behind the chapel. In April the cove smells like butter and smoke.','Come Saturday after dark! Twenty boots stomping inside La Marie-Jeanne make her rock like she is afloat.','Careful with that fiddle bow; half the horsehair snapped in yesterday’s lake fog.'],
    again:['Still humming the reel? Good tune sticks to your ribs better than pea soup.','My maple sugar cakes travel clean in a pocket. Sweetens cold water on a long portage.'],
    evening:['I try new jigs on the scow deck at twilight. The ducks quack along when I hit a flat note.'],
    rain:['Rain ruins fiddle glue and waters down sap buckets. Only good for the turnips.'],
    winter:['By late March we break trail to the sugarshack on snowshoes and boil night and day till the buckets run dry.'],
    known:['Next Saturday I am calling a reel in your name! Hope your boots have stout heels.'],
    trouble:['My bow-hair snapped before Saturday’s dance, and Aristide Caron still blames me for his missing rosin.','A red squirrel chewed my sugar-house shutter and drank half a pan of syrup. Walked sideways two days.'],
    about:['Aristide up at Granite Bench plays a fine reel when his joints warm up, though he still argues over the third bar of La Bastringue.','Sam Fraser soldered my evaporator pan so clean it has not leaked a drop in three springs.']
   }},
  {id:'noemie',name:'Noémie Desjardins',sex:'f',age:22,trade:'smoke-house keeper',looks:'alder smoke in her braids, rolled wool sleeves, quick practical hands',temper:'practical',
   day:[[6,'smoke','lights alder'],[9,'smoke','hangs whitefish'],[12,'smoke','checks racks'],[15,'greenfire','tends embers'],[18,'jetty','washes trays'],[21,'cab1']],
   home:'cab1',
   lines:{
    hello:['Green alder and a slow coal. Pine wood turns good whitefish bitter as quinine.','Hook the smokehouse latch behind you. Local raccoons learned to lift a wooden bar last autumn.','Want fish that keeps two weeks in a saddlebag? Dry-salted and smoked twelve hours right here.'],
    again:['I smell like an old campfire even in church on Sunday. Father never minds when I bring him a trout.','Mathieu brings them in faster than I can split them when the north wind blows.'],
    evening:['I bank the alder chips low at sunset so the smoke creeps slow till dawn.'],
    rain:['Wet weather holds the smoke down inside the crib. Best flavour of the month.'],
    winter:['We smoke half the autumn catch so nobody starves when the ice stays thin in December.'],
    known:['Mathieu finally slept through the night after you chased those skimmers off. Take a warm fillet for the trail.'],
    trouble:['A fat masked raccoon figured out my smokehouse latch again and carried off three salted herring in its teeth.','Running low on dry salt barrels because the freight scow waited out Tuesday’s blow.'],
    about:['My brother Mathieu shouts loud, but he has the softest heart on the cove. He still feeds three stray ducks off his transom.','Rosalie taught me how to cure trout brine so it tastes of the lake, not the salt mine.']
   }},
  {id:'henri-d',name:'Henri Dagenais',sex:'m',age:67,trade:'retired voyageur guide',looks:'silver braid tucked into his collar, scarred canoe paddle used as a staff, quiet eyes',temper:'reflective',
   day:[[7,'covebench','watches mist'],[10,'covebench','mends paddles'],[12,'covebench','carves ash'],[15,'boatwork','talks canoes'],[18,'jetty','sits'],[21,'cab2']],
   home:'cab2',
   lines:{
    hello:['Sit a bit. The Big Cut helped steamboats, but old portages taught a man where every granite ledge hides.','Two ninety-pound packs on a tumpline over wet rock. That was a morning’s work before breakfast.','Keep your paddle blade vertical and your mouth shut in fast water.'],
    again:['Still running the channels? Watch old shoreline cedars; two racers wired copper tubes there in eighty-nine.','Young Marcel complains about a half-mile carry. I let him complain; his shoulders will learn.'],
    evening:['At dusk you can still hear where the water drops out toward the French River if the wind dies.'],
    rain:['Birchbark sings in the rain. Cedar skiffs only drum.'],
    winter:['When the channels freeze I carve ash paddles by the hearth. Five days to balance one blade right.'],
    known:['You travel light and pay attention. You would have kept up with the brigades.'],
    trouble:['Folks forget the ledges south of Shanty Bay now. Three skiffs tore their bottoms out there last summer.','My hands stiffen in the damp, so Aldéric helps me heat the pine pitch now.'],
    about:['In eighty-nine two Montreal clerks bet thirty gold crowns on a four-portage canoe race from Amateewakea to Shanty Bay. Left copper message tubes wired to cedars all along the route.','Keep well clear of Dokis land to the southeast and French River reserve down south. Those waters belong to their people.']
   }},
  {id:'marcel',name:'Marcel Aubin',sex:'m',age:27,trade:'portage runner',looks:'canvas tump-pack by his heel, mud on his gaiters, restless energy',temper:'restless',
   day:[[6,'scow','packs mail'],[9,'scow','sorts letters'],[12,'scow','seals pouch'],[15,'freight','loads canoe'],[18,'scow','plays cards'],[21,'cab3']],
   home:'cab3',
   lines:{
    hello:['Going south toward Noëlville? Carry high boots; the alder swale after Monetville is shin-deep in black mud.','Sixty pounds of flour, twelve letters, and a box of corset stays for a storekeeper’s wife. All in one pack.','Do not slow down in the spruce hollows or the mosquitoes carry you off by the ears.'],
    again:['Back from the south carry? Tell me if the creek footlog held or if I am wading tomorrow.','Henri says I complain too much. Henri does not carry iron frying pans up granite ledges anymore.'],
    evening:['Best thing about finishing a twelve-mile run is pulling off wet socks by Solange’s stove.'],
    rain:['Wet tump-strap cuts into your forehead like dull rope. Still beats waiting till Thursday.'],
    winter:['Snowshoes turn every bog into a highway. I make Noëlville an hour faster in January.'],
    known:['You cover ground fast. Ever want a partner on the French River trail, give a shout.'],
    trouble:['The blackflies in the south swales are thick enough to chew.','Heard a family with a split wagon wheel is stuck on the Veilwater road bound for Noëlville.'],
    about:['The McBride family up near West Reach bought a lot near Noëlville sight unseen. Hope they brought a stout crowbar for the boulders.','Shanty Bay Portage Guides down the shore know every dry rock between here and the river.']
   }},
  {id:'rosalie',name:'Rosalie Lavoie',sex:'f',age:44,craft:'gardener & baker',looks:'earth on her apron hem, woven market basket, bright warm eyes',temper:'warm',
   day:[[6,'greenfire','bakes loaves'],[9,'peas','weeds garden'],[12,'peas','picks pods'],[15,'greentable','sets loaves'],[18,'greenfire','stirs stew'],[21,'cab2']],
   home:'cab2',
   trade:{sells:{bannock:4,tourtiere:2,berries:4,pemmican:2},buys:{grain:4,meat:4,sugar:3}},
   lines:{
    hello:['Every spadeful of soil here came up from the marsh in baskets. Keep your boots clear of my peas!','Ovide brings home fish; I turn them into chowder and keep the crows off my turnips.','Take a warm loaf for the boat. Cold lake air makes a hungry belly twice as loud.'],
    again:['Those black crows sat on my scarecrow’s hat and ate two rows of sweet peas while I fetched water.','Fresh blueberries are ripening on the burnt ridges west of here.'],
    evening:['Garden smells sweetest after sundown when the granite gives back its warmth.'],
    rain:['Rain saves me hauling twenty buckets from the well. I never complain at a gentle shower.'],
    winter:['Root cellar holds cabbages, turnips, and jarred berries till May if the frost stays outside the door.'],
    known:['Ovide told me how steady you handled his mail box. Here, take a wedge of hot pie for the road.'],
    trouble:['Crows pulled half my pea shoots today. Sam made a tin windmill to scare them, and they perched right on it.','Ovide refuses to admit his bad knee hurts when he hauls wet freight crates.'],
    about:['Solange keeps the whole village organised from behind one counter. Without her we would forget what Tuesday it is.','Noémie is the best fish-smoker on Nipissing, even if she chases raccoons with a broom at two in the morning.']
   }},
  {id:'sam',name:'Sam Fraser',sex:'m',age:31,trade:'tinsmith',looks:'tin snips stuck in his pocket, bright solder drops on his boots, wry grin',temper:'witty',
   day:[[7,'greentable','solders tin'],[10,'greentable','shapes pails'],[12,'greentable','checks stove'],[15,'maplewood','cuts tin'],[18,'scow','jokes'],[21,'cab3']],
   home:'cab3',
   lines:{
    hello:['Leaky kettle, busted lantern, crooked stovepipe? Hand it over; tin forgives faster than granite.','I soldered the chimney hood on La Marie-Jeanne out of six biscuit tins and a prayer. Still draws in a gale.','Uncle Gordon at Granite Bench thinks tin is soft work. Wait till he tries lifting a granite teapot.'],
    again:['Need a patched mug or a tin whistle? I made a windmill for Rosalie’s crows and they held a town meeting on it.','Solder runs clean when you scrape the grease off first. Same rule works for gossip.'],
    evening:['I hammer out lantern reflectors by firelight. Brighter than store-bought and half the price.'],
    rain:['Rain finds every pinhole in a roof and sends three neighbours straight to my door before breakfast.'],
    winter:['Every camp stove on the arm burns through its elbow pipe by January. Keeps me in bacon all winter.'],
    known:['Solange’s new stove curtains fit my tin hood like they were born together. Good work.'],
    trouble:['Uncle Gordon wrote me a two-page letter because I joked his hanging arch bell sounded like a cowbell.','Half my solder tin went into patching Aldéric’s steam box before he noticed the hole was in the lid.'],
    about:['Gordon Fraser up at Granite Bench is the finest stubborn Scotsman on the lake. Do not tell him I said finest.','The travelling tin-peddler on the Veilwater-Thornweir road sells cheap soldered pails that split on the first boil. Keeps me busy fixing them.']
   }}
 ],
 jobs:[
  {id:'chanter-reach.cut-poachers',giver:'mathieu',title:'The Cut Skimmers',kind:'bandits',
   offer:'Four armed skimmers have been slashing gill-nets and lifting fur bales below the Big Cut. Check my rifled crate on the shore below the wharf, then drive them off the rocky point less than half a mile south-southwest of our wharf.',
   ask:'Drive off the Cut skimmers',
   steps:[
    {do:'find',at:'chanter-reach',x:-16,z:14,label:'Inspect the rifled fur crate',text:'The lid is pried off with a boat-hook, leaving a scrap of tarred sailcloth and boot-tracks heading south-southwest toward the rocky point.',log:'Found tarred sailcloth and tracks leading south-southwest of our wharf.'},
    {do:'clear',x:-35100,z:5620,n:4,grade:2,who:'the Cut skimmers',log:'Drive off the four armed skimmers camped on the rocky point south-southwest of Chanter Reach.'}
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
   offer:'My skiff sprang a rib, and this wax-sealed tin dispatch box from the French River portages has to reach Clara Finch at Pike’s Narrows across West Bay before the packet leaves. Carry it east and bring back her tally.',
   ask:'Carry the dispatch box to Clara Finch at Pike’s Narrows',
   steps:[
    {do:'carry',parcel:'a wax-sealed tin dispatch box',to:'pikes-narrows.clara',text:'Clara Finch checks the wax seal on Ovide’s dispatch box at Pike’s Narrows, inks the date in her tally book, and hands you the stamped receipt.',log:'Delivered the dispatch box to Clara Finch at Pike’s Narrows.'},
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
  {id:'house',type:'cabin',x:-7,z:-6,a:.2,name:'Roy Cabin',paint:0x6b513c,seed:41,open:true},
  {id:'shed',type:'hut',x:7,z:-5,a:-.25,name:'Waiting Shed',paint:0x76624d,seed:42,open:true},
  {id:'winch',type:'boathouse',x:10,z:7,a:-.85,name:'Cable House',paint:0x57483a,seed:43}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:18,to:[0,36]},
  {id:'cable',type:'stump',x:4,z:14,a:0},
  {type:'raft',x:-6,z:16,a:.1},
  {id:'ferrybench',type:'bench',x:4,z:2,a:-.1},
  {id:'soupkettle',type:'kettle',x:-2.5,z:3.5,a:0},
  {type:'sawhorse',x:-2,z:7,a:.25},
  {type:'crates',x:3,z:6,a:-.2},
  {type:'cart',x:-8,z:5,a:.4},
  {type:'woodpile',x:-11,z:-1,a:.8},
  {type:'sign',x:-5,z:12,a:.15},
  {type:'lantern',x:2,z:16,a:0},
  {type:'barrels',x:5,z:1,a:.3},
  {type:'barrels',x:4.5,z:11.5,a:.2}
 ],
 paths:[[0,-8,0,20,2.6],[-7,-6,7,-5,2.2],[0,4,10,7,2.0],[-8,5,0,6,1.8]],
 beasts:[{kind:'dog',x:-6,z:0,n:1},{kind:'hen',x:-12,z:-12,n:3}],
 finds:[
  {id:'toll-jar',x:8,z:-1,y:.7,label:'Peek behind the waiting bench',text:'A chipped stoneware jar holds ferry change and a dry stick of maple sugar.',give:{gold:3,sugar:1}}
 ],
 people:[
  {id:'hector',name:'Hector Roy',sex:'m',age:56,trade:'ferryman',looks:'thick leather gloves, grey walrus moustache, shoulder leaned forward from years on the crank',temper:'dry',
   day:[[6,'cable','greases wire'],[9,'jetty','cranks ferry'],[12,'jetty','watches channel'],[15,'ferrybench','eats'],[18,'cable','locks drum'],[21,'house']],
   home:'house',
   lines:{
    hello:['Five cents a boot, fifteen for a horse, and double if your horse kicks my gunwale.','Stand back from the guide-sheave. Wire rope takes a thumb faster than a snapping turtle.','Quiet channel today. Half the time the west wind blows straight down my wire like a fiddle bow.'],
    again:['Waiting on a ride? My cable is down to three sound strands; no heavy carts till it is mended.','Everything that floats past the narrows at night leaves a wake against my scow. I hear plenty.'],
    evening:['I pin the drum at sundown. If you shout from the far shore after nine, bring a blanket.'],
    rain:['Wet hemp slips, wet wire bites. I wear double cowhide till the sun comes back.'],
    winter:['When the ice thickens to ten inches I haul the scow up and charge nothing for walking. Nobody thanks me anyway.'],
    known:['New wire pulls smooth as melted lard. Cross anytime on the house.'],
    trouble:['Three strands parted on the main winding cable Tuesday. One more loaded wagon and we all swim to Veilwater.','A patched cedar skiff slid right under my wire after midnight last week with wrapped oars and no lantern.'],
    about:['My sister Odette sells hot pea soup to anyone stuck waiting on the wind. Half the time I think she prays for gales.','Simone up at Boom Narrows sends her mail through here when the big tug is down.']
   }},
  {id:'odette',name:'Odette Roy',sex:'f',age:52,craft:'soup seller',looks:'copper ladle hooked on her apron string, braided silver hair, amused eyes',temper:'warm',
   day:[[6,'soupkettle','boils soup'],[9,'soupkettle','stirs pot'],[12,'soupkettle','ladles broth'],[15,'ferrybench','serves'],[18,'soupkettle','banks coals'],[21,'house']],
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
   day:[[7,'ferrybench','waits'],[10,'ferrybench','checks wind'],[12,'ferrybench','eats soup'],[15,'jetty','argues'],[18,'ferrybench','naps'],[21,'shed']],
   home:'shed',
   lines:{
    hello:['Two days waiting on a cable! My steer eats borrowed hay while Hector just stares at frayed wire.','Never try to drive a red bull-calf across a narrow channel. They smell wet planks and turn to granite.','If you are heading to Thornweir, tell the butcher Wilfrid Bernier is still alive and still dry.'],
    again:['Odette’s soup is the only thing keeping me from swimming the beast over by his horns.','Look at that water. Flat as a plate, and still Hector says the strand is too thin.'],
    evening:['Sleeping on a waiting-shed bench teaches a man which ribs are sharpest.'],
    rain:['Rain runs straight down my collar and pools in my left boot. Grand trip.'],
    winter:['Next year I drive my cattle over the February ice and keep both feet off ferries.'],
    known:['At last the drum turns! If that steer jumps off mid-channel I am buying a pig farm.'],
    trouble:['Hector refuses to take my beast across until somebody fixes that frayed cable.','My dog ran off chasing a muskrat an hour ago and came back smelling of bog mud.'],
    about:['The Bouchards east of Thornweir raise calmer oxen than this stubborn red calf.','Hector is right not to sink us, though I will never say so while he is holding the crank.']
   }},
  {id:'martin',name:'Martin Roy',sex:'m',age:17,trade:'ferry boy',looks:'tallow smears on both elbows, oversized wool cap, quick grin',temper:'cheeky',
   day:[[6,'cable','melts tallow'],[9,'cable','greases sheaves'],[12,'cable','tightens turnbuckle'],[15,'jetty','coils line'],[18,'ferrybench','whittles'],[21,'house']],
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
  {id:'presbytery',type:'cabin',x:-11,z:2,a:.4,name:'Sexton’s Cabin',paint:0x6b5642,seed:45,open:true},
  {id:'stable',type:'stable',x:11,z:-2,a:-.45,name:'Horse Shed',paint:0x764332,seed:46}
 ],
 props:[
  {id:'porch',type:'bench',x:0,z:2,a:0},
  {type:'sign',x:5,z:13,a:-.1},
  {type:'hitch',x:8,z:10,a:.2},
  {type:'woodpile',x:-9,z:8,a:.4},
  {type:'sawhorse',x:5,z:6,a:-.2},
  {id:'follybarrels',type:'barrels',x:-6,z:6,a:0},
  {id:'follycart',type:'cart',x:9,z:7,a:-.5},
  {id:'follywell',type:'well',x:-5,z:10,a:0},
  {type:'lantern',x:2,z:4,a:0},
  {type:'fence',x:-10,z:16,a:0}
 ],
 paths:[[0,-6,0,38,2.2],[-11,2,0,4,1.5],[11,-2,0,8,1.5]],
 beasts:[{kind:'horse',x:16,z:12,n:1},{kind:'hen',x:-10,z:-2,n:4}],
 finds:[
  {id:'hymnal-box',x:-12,z:6,y:.6,label:'Check the choir crate',text:'Inside a cedar choir crate sits an unused bottle of iron-gall ink and a clean linen altar cloth.',give:{ink:1,cloth:1}}
 ],
 people:[
  {id:'clement',name:'Clément Ouellet',sex:'m',age:63,trade:'sexton',looks:'patched black waistcoat, hammer tucked in his belt, earnest pale eyes',temper:'stubborn',
   day:[[6,'porch','opens shutters'],[9,'porch','patches steps'],[12,'porch','reads breviary'],[15,'follywell','draws water'],[18,'porch','sits'],[21,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Mind the third pew from the back. My brother Barnabé stacked June timothy there while my back was turned.','Framed three hundred seats in eighty-four, then the timber boss moved camp. Still a proper house of God.','If you have dry boards and patience, we can keep the rain off the harmonium one more year.'],
    again:['Barnabé says tear down the back thirty feet for a hay-barn. I told him he can sleep in the rain first.','Miss Tremblay comes every second week to pump the little organ. Plays loud enough to fill every empty bench.'],
    evening:['When the red sun hits the west panes, you forget nobody is sitting in the back twenty rows.'],
    rain:['Three buckets under the north valley flashing, and a fourth right over the bass pedals.'],
    winter:['We heat only the first four rows with a box stove and hang wool blankets behind the fifth.'],
    known:['Whatever you choose with that timber, at least somebody finally picked up a hammer instead of arguing.'],
    trouble:['Our flashing tin fell off a freight sledge east on the road, and we need four timbers for the roof valley.','Barnabé keeps smuggling hay bales through the vestry door at twilight.'],
    about:['My cousin Simone runs the store out at Boom Narrows. She says I am too stubborn to give up a roof; runs in the Ouellet blood.','Clara MacLeod over at Granite Bench laughs kindly at our big nave, then borrows our extra benches for her school picnic.']
   }},
  {id:'barnabe',name:'Barnabé Ouellet',sex:'m',age:59,trade:'farmer',looks:'hay stalks in his suspender buckles, weathered straw hat, wry squint',temper:'practical',
   day:[[6,'follycart','feeds mare'],[9,'follycart','forks hay'],[12,'follycart','mends harness'],[15,'porch','argues'],[18,'follycart','checks tack'],[21,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Sixty feet of roof for six souls! My hay needed dry planks and the Lord had forty feet to spare.','Clément thinks three hundred loggers will march out of the spruce tomorrow. I prefer oats in the manger.','Good road outside, though the teamsters slow down just to count how many windows we have for one stove.'],
    again:['Bring four straight timbers to me and I will build a hay-crib out back so my clover leaves the pews.','Clément still owes me twelve dollars for the ridge tin from eighty-five. He pays me in sermons.'],
    evening:['I fork down two armfuls for the mare and listen to Clément hammering shingles in the dark.'],
    rain:['My hay stays bone-dry behind row ten. Best barn on the West Reach road, just do not call it that inside earshot.'],
    winter:['In winter half the squirrels in Nipissing attend Sunday service in our hayloft.'],
    known:['A proper hay-crib out back and peace in the family at last. Well, till Sunday anyway.'],
    trouble:['Clément dragged three of my best timothy bales back out into the drizzle yesterday out of pure principle.','The horse-shed sill is rotting because every cent goes into church shingles.'],
    about:['Old Jean-Louis Bouchard on the south road had the sense to build his barn first and his porch second.','McBride’s wagon family stopped down the road yesterday with a cracked wheel. Nice folk, terrible luck.']
   }},
  {id:'eugenie',name:'Eugénie Tremblay',sex:'f',age:38,trade:'visiting organist',looks:'black wool cape, rolled music sheets tied with red ribbon, brisk posture',temper:'spirited',
   day:[[7,'follywell','draws water'],[9,'follywell','airs scores'],[12,'follywell','tunes reeds'],[15,'porch','sings hymns'],[18,'follybarrels','packs music'],[21,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Pump both pedals steady or the B-flat reed wheezes like an asthmatic goat.','Folks laugh at a bush cathedral till they hear a hymn echo off sixty feet of bare spruce walls.','Mind the tin pail beside the bench; it catches the drip right on the treble clef.'],
    again:['I brought an umbrella to choir Tuesday. Clément blushed and Barnabé offered to hold it for a dime.','Nothing clears the mind like Bach played at full bellows with a red squirrel listening from the rafter.'],
    evening:['Twilight through tall windows turns plain pine boards to honey. Best hour to play.'],
    rain:['Rain on a tin roof keeps better time than half my choir.'],
    winter:['I wear fingerless wool mittens to play in January. Makes the trills heroic.'],
    known:['Listen to that harmonium breathe dry air! Not one bucket on the pedals today.'],
    trouble:['The roof leak drips straight onto the ivory keys whenever the wind shifts northwest.','Clément and Barnabé argue over the roof nails so loud I have to pull out every stop just to drown them out.'],
    about:['I travel between Veilwater, Granite Bench, and here in my pony trap. Never a dull mile on the granite road.','Léopold down at Chanter Reach plays fine country reels, though he refuses to learn four-part harmony.']
   }},
  {id:'philemon',name:'Philémon Gauthier',sex:'m',age:71,trade:'retired teamster',looks:'knotted maple walking stick, thick spectacles, quiet chuckle',temper:'mild',
   day:[[8,'follybarrels','sits in sun'],[11,'follybarrels','watches road'],[14,'porch','chats'],[18,'follybarrels','rests'],[21,'presbytery']],
   home:'presbytery',
   lines:{
    hello:['Sit on the porch rail. Best free theatre on the road is watching two Ouellet brothers fight over a nail.','I hauled these chapel sill beams in eighty-four with four grey Percherons through hub-deep mud.','Nobody hurries past St. Roch’s without looking twice at the steeple.'],
    again:['Counted three wagons and one wandering cow since noon. Busy Tuesday.','Eugénie plays sweet enough to make Barnabé forget he is angry about his hay.'],
    evening:['I watch the road dust turn gold at sunset and thank my knees I no longer climb onto wagon boxes.'],
    rain:['Sitting under a wide porch listening to rain beat the road is an old man’s wages.'],
    winter:['In winter I sit right beside the vestry stove and mend harness straps for tobacco money.'],
    known:['You handled those two stubborn brothers smoother than the bishop could have.'],
    trouble:['Saw a bright bundle of roof tin bounce off a freighter’s tailboard east by the painted watch rock.','My left knee hates east wind almost as much as Barnabé hates sermons.'],
    about:['I remember when Veilwater was three tents and a leaky scow. Time moves quick when you are watching trees grow back.','Down by Quitting Time Rock somebody painted a giant pocket watch on granite. Made me laugh till my pipe went out.']
   }}
 ],
 jobs:[
  {id:'st-rochs-folly.pipe-organ',giver:'clement',title:'Too Much Roof for Six Pews',kind:'collection',
   offer:'A bundle of flashing tin bounced off a freight wagon a third of a mile east down the road by Quitting-Time Rock, and we need four straight timbers besides. Fetch the tin and bring four timber, then help us settle whether it goes onto St. Roch’s leaking roof or Barnabé’s hay-crib.',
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
  {id:'cookhouse',type:'cookhouse',x:-11,z:2,a:.35,name:'Mill Kitchen',paint:0x78593f,seed:48,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:11,z:2,a:-.35,name:'Sawyer’s Bunk',paint:0x5d4b3a,seed:49}
 ],
 props:[
  {id:'yard',type:'sawhorse',x:0,z:6,a:.2},
  {type:'woodpile',x:9,z:-9,a:.1},
  {type:'woodpile',x:-9,z:-9,a:1.2},
  {type:'woodpile',x:8,z:8,a:.35},
  {type:'crates',x:4,z:5,a:-.2},
  {type:'table',x:-3,z:7,a:.15},
  {id:'millsledge',type:'sledge',x:5,z:11,a:-.3},
  {id:'millgrind',type:'grindstone',x:-4,z:11,a:.2},
  {type:'barrels',x:-10,z:10,a:0},
  {id:'millfire',type:'fire',x:-5,z:2,a:0},
  {id:'millbench',type:'bench',x:-7,z:9,a:.3},
  {type:'lantern',x:2,z:2,a:0},
  {type:'stump',x:11,z:11,a:0},
  {type:'stump',x:-2.5,z:13.5,a:0},
  {type:'woodpile',x:2.5,z:13,a:-.25}
 ],
 paths:[[0,-8,0,22,3.8],[-11,2,11,2,3.2],[0,6,11,11,3.2],[-11,11,0,6,3.0]],
 beasts:[{kind:'ox',x:14,z:-8,n:2},{kind:'dog',x:-8,z:8,n:1}],
 finds:[
  {id:'slab-pile',x:12,z:-6,y:.6,label:'Sort the clear pine slabs',text:'Under the bark slabs lie three straight heart-pine boards and an iron splitting wedge.',give:{wood:3,wedge:1}}
 ],
 people:[
  {id:'martha',name:'Martha Doyle',sex:'f',age:46,craft:'mill cook',looks:'rolled gingham sleeves, floury apron, iron skillet never far from reach',temper:'fierce',
   day:[[5,'millfire','stokes pit'],[8,'millfire','cooks stew'],[12,'millfire','dishes bowls'],[15,'millfire','bakes pies'],[18,'millbench','checks larder'],[21,'cookhouse']],
   home:'cookhouse',
   trade:{sells:{stew:4,bannock:4,bearstew:2,grunt:2},buys:{meat:5,berries:5,sugar:4,grain:4}},
   lines:{
    hello:['Shut that screen tight! A black bear walked through my mesh Tuesday and left with a whole smoked ham.','Brigid at Boom Narrows calls my clove venison stew fancy; her boys still walk six miles to eat it.','Sit down, keep your elbows off the pie-board, and tell me if you carry a rifle.'],
    again:['That bear left maple-sugar pawprints all the way down to the cedar alders. No shame in the beast.','Want hot bannock? Fresh out of the iron Dutch oven.'],
    evening:['I bar the pantry shutter with a birch pole every night now. Let him chew on birch instead of my lard.'],
    rain:['Wet sawdust tracks in like yellow paste. Scrape your heels on the axe-head outside.'],
    winter:['Winter is peaceful. Bears sleep, flies freeze, and men eat twice as much without complaining.'],
    known:['You ended my uninvited dinner guest! Take a pot of stew and come back whenever you smell fresh crust.'],
    trouble:['A bold black bear tore my larder screen off and dragged a ham and maple sugar toward the northwest creek.','Caleb keeps sharpening his saw teeth right outside my open window while the dough is rising.'],
    about:['Brigid Kerr at Boom Narrows and I traded recipes in ninety-one. She never forgave me for winning the pie bet.','Walter can fix a waterwheel with one oak peg and a pocket knife.']
   }},
  {id:'walter',name:'Walter McKay',sex:'m',age:55,craft:'millwright',looks:'leather tool pouch, wood-dust in his white beard, measuring square on his hip',temper:'steady',
   day:[[6,'yard','checks flume'],[9,'yard','oils gears'],[12,'yard','scales beams'],[15,'millsledge','checks stock'],[18,'yard','locks gate'],[21,'bunkhouse']],
   home:'bunkhouse',
   trade:{sells:{wood:6,peg:8,maple:3},buys:{tools:2,oil:3}},
   lines:{
    hello:['Water turns the wheel, saw drops clean through sixteen feet of pine. No steam boiler to blow up on you.','Check the dam level before you open the sluice. Too much head splits a dry crank-arm.','Straight boards stacked on stickers to breathe. That is how you build a house that stays square.'],
    again:['Martha’s bear shook the flour barrel right off the porch. Even the oxen hid behind the slab pile.','Need hard maple or seasoned pins? I keep the best billets under the mill rafters.'],
    evening:['I drop the sluice gate at six sharp. Quiet creek sounds strange after ten hours of up-and-down iron.'],
    rain:['A good bush rain fills my millpond for a week. I never curse wet weather.'],
    winter:['Once the flume freezes solid we haul finished boards out on ox-sledges to Veilwater.'],
    known:['Quiet woods and a happy cook make a fast mill. Thank you for settling that bear.'],
    trouble:['Beavers rebuild my milldam two feet higher every night. Admirable engineers, terrible neighbours.','A wooden cog cracked on the crown wheel; took all morning to carve a hard-maple tooth to match.'],
    about:['Aldéric at Chanter Reach buys my clear white-cedar cants whenever he can spare a boat crew.','The hemlock-bark peelers two miles northeast of here send us their stripped logs after they take the tanbark.']
   }},
  {id:'caleb',name:'Caleb Finch',sex:'m',age:33,trade:'sawyer',looks:'sawdust-dusted cap, sharp squint, strong forearms',temper:'dry',
   day:[[6,'millgrind','files blade'],[9,'millgrind','sets teeth'],[12,'millgrind','hones saw'],[15,'yard','saws pine'],[18,'millbench','smokes'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Watch the carriage track. A twelve-inch log does not stop for sightseeing.','Every log hides one rock or one old iron spike waiting to ruin my afternoon.','Straight pine makes a saw sing; twisted hemlock makes it swear.'],
    again:['Martha chased me off her porch for filing near the bread dough. Fair enough, iron filings crunch funny.','Counted twelve hundred board feet before dinner. Good morning’s run.'],
    evening:['My shoulders hum till bedtime. Hot tea and dry socks fix everything.'],
    rain:['Slippery bark makes turning logs on the deck a circus act.'],
    winter:['I spend February felling up by the creek head so the pond stays full of pine come May.'],
    known:['Glad you took care of that larder bear. Martha was starting to eye my boots as suspects.'],
    trouble:['Hit a surveyor’s iron nail buried four inches inside a hemlock log. Cost me two hours on the file.','Beavers plugged the tailrace again Tuesday morning.'],
    about:['Eetu at Boom Narrows taught me how to set teeth without kinking the steel.','Old Antoine’s oxen pull straighter than half the horses on the lake.']
   }},
  {id:'antoine',name:'Antoine Pelletier',sex:'m',age:49,trade:'ox teamster',looks:'goad stick worn shiny, broad straw hat, quiet patient voice',temper:'calm',
   day:[[6,'millsledge','yokes oxen'],[9,'millsledge','skids logs'],[12,'millsledge','hauls slabs'],[15,'yard','mends yokes'],[18,'millfire','warms hands'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Easy, Buck. Easy, Bright. Oxen do not like men who wave their arms or shout.','A horse quits on a root; an ox leans into the yoke till the root snaps or the earth moves.','Stay clear of the chains when we skid down from the granite slope.'],
    again:['My team smelled that bear half an hour before Martha saw him. Refused to pass the cookhouse corner.','Good cedar pole road keeps the wheels out of the black muck.'],
    evening:['I brush the burrs out of their tails and give each a pinch of salt before supper.'],
    rain:['Oxen do not mind rain. Flies hide when it pours, so they pull twice as willing.'],
    winter:['Winter skidding over frozen moss is half the work and twice the load.'],
    known:['Buck and Bright walked right past the pantry porch today without snorting once. Good job.'],
    trouble:['One of the chain-hooks bent on a sunken granite knob down the skid trail.','That black bear spooked my off-ox right into a raspberry tangle.'],
    about:['My cousin Solange keeps the post office down at Chanter Reach. Sends me newspaper clippings whenever a boat comes up.','The Bouchards on the south road have a young yoke that matches mine for grit.']
   }},
  {id:'dennis',name:'Dennis Kearns',sex:'m',age:21,trade:'slab piler',looks:'bark-scraped palms, red wool cap, easy grin',temper:'cheerful',
   day:[[7,'millbench','piles slabs'],[10,'millbench','clears edgings'],[12,'millbench','eats stew'],[15,'millsledge','loads sled'],[18,'millbench','plays harmonica'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Slab-wood makes fine cabin walls if you do not mind looking like a corduroy road.','I have stacked enough pine edgings since April to fence in Lake Nipissing twice.','Watch your shins on the bark pile. Pine bark slides when it is green.'],
    again:['Martha gave me extra biscuits for chasing the bear with a broom. Well, I waved it from the roof.','Want to hear a tune on the mouth-organ after Walter shuts the sluice?'],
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
   offer:'A shameless black bear walked straight through my kitchen screen, grabbed a cured ham and three tins of maple sugar, and trotted a quarter mile northwest up the cedar creek. Follow the sticky trail behind the cookhouse and hunt the thief before he comes back for my pies.',
   ask:'Hunt the larder-raiding bear',
   steps:[
    {do:'find',at:'vermilion-sawmill',x:-14,z:-2,label:'Check the sticky pawprints',text:'Broad black-bear tracks coated in maple sugar and crushed ham rind lead northwest along the cedar creek bed.',log:'Followed sticky bear tracks northwest along Vermilion Creek.'},
    {do:'hunt',animal:'bear',n:1,x:-31450,z:-3950,r:200,log:'Hunt the larder-raiding black bear a quarter mile northwest up Vermilion Creek.'}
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
  {id:'oldcab',type:'cabin',x:-13,z:-3,a:.3,name:'Old Log Cabin',paint:0x5e4a37,seed:51,open:true},
  {id:'barn',type:'barn',x:13,z:-7,a:-.35,name:'Stone-Foot Barn',paint:0x7b3b2c,seed:52},
  {id:'henhouse',type:'henhouse',x:-12,z:9,a:.45,paint:0x6d5843,seed:53}
 ],
 props:[
  {id:'yard',type:'well',x:-4,z:6,a:0},
  {id:'farmgarden',type:'garden',x:-10,z:4,a:0},
  {type:'fence',x:10,z:12,a:0},
  {id:'farmcart',type:'cart',x:9,z:7,a:-.45},
  {type:'trough',x:9,z:3,a:.2},
  {type:'woodpile',x:-17,z:2,a:.8},
  {id:'farmwash',type:'washing',x:-6,z:-14,a:.2},
  {id:'farmtable',type:'table',x:4,z:6,a:0},
  {id:'farmbench',type:'bench',x:-8,z:1,a:.2},
  {type:'barrels',x:-5,z:10,a:.2},
  {type:'sawhorse',x:6,z:10,a:-.2},
  {type:'scarecrow',x:-9,z:14,a:.1},
  {type:'lantern',x:2,z:4,a:0},
  {type:'stones',x:18,z:6,a:0}
 ],
 paths:[[0,-6,0,39,2.2],[-13,-3,0,6,1.5],[13,-7,0,6,1.5],[-12,9,-4,6,1.3]],
 beasts:[{kind:'ox',x:18,z:2,n:2},{kind:'cow',x:12,z:14,n:2},{kind:'hen',x:-12,z:12,n:6},{kind:'dog',x:2,z:10,n:1}],
 finds:[
  {id:'churn-crock',x:-13,z:-1,y:.7,label:'Lift the cool cellar cloth',text:'Grand-mère Marguerite tucked two fresh bannock rounds and a crock of wild berries in the porch shade.',give:{bannock:2,berries:3}}
 ],
 people:[
  {id:'jeanlouis',name:'Jean-Louis Bouchard',sex:'m',age:76,trade:'patriarch',looks:'white woollen beard, cedar walking staff, hands knotted from fifty years of stone-prying',temper:'proud',
   day:[[6,'farmbench','sits on stoop'],[9,'farmbench','tunes fiddle'],[12,'farmbench','watches field'],[15,'farmtable','eats'],[18,'farmbench','tells stories'],[21,'oldcab']],
   home:'oldcab',
   lines:{
    hello:['Every boulder in that wall came off our turnip patch. We grew rocks ten years before we grew oats.','Came here in sixty-five when there was only a blazed trail and wolves answering each other across the bay.','If Aristide Caron sent you, tell him the third bar of La Bastringue is sharp and always has been.'],
    again:['My son built the red frame house; I still sleep in the log cabin I notched myself. Warmer in a gale.','See that rock pile by the fence? There is enough Nipissing granite there to build a fort.'],
    evening:['I sit on the old cabin stoop at sunset and listen for wheels on the Thornweir road.'],
    rain:['Rain washes the dust off my oats and softens the clay around the stubborn boulders.'],
    winter:['In winter we sit round the stove, three generations deep, and argue who clears the snow drift first.'],
    known:['You walked Aristide here without losing his fiddle! Sit down; we have a tune to settle properly.'],
    trouble:['Aristide swears he is walking from Granite Bench over a fiddle bar. Hope somebody watches the old goat.','My grandson Luc wants a North Bay railway job. Too much coal smoke and no good soil under his boots.'],
    about:['My wife Marguerite has ruled the butter churn since sixty-six. Even the rooster waits for her nod before crowing.','Baptiste at Boom Narrows bought his best winter hay off our meadow last year.']
   }},
  {id:'marguerite',name:'Marguerite Bouchard',sex:'f',age:72,craft:'grandmother',looks:'crisp linen cap, butter-paddle held steady, sharp merry eyes',temper:'brisk',
   day:[[6,'farmgarden','feeds hens'],[9,'farmgarden','weeds garden'],[12,'farmgarden','picks beans'],[15,'farmbench','knits'],[18,'farmgarden','waters rows'],[21,'oldcab']],
   home:'oldcab',
   trade:{sells:{bannock:4,tourtiere:2,food:4,grain:4},buys:{berries:5,sugar:4,cloth:3}},
   lines:{
    hello:['Wipe your boots, say your name, and keep out of my pole-beans.','I have fed three generations off granite dirt and never once bought salt pork from a company clerk.','Butter is cool in the stone trough if you want a fresh loaf to carry down to Thornweir.'],
    again:['Jean-Louis and Aristide have fought over one fiddle bar thirty years. If they agreed they would go mute.','Counted nine eggs from six hens today. Somebody is trying to earn her winter grain.'],
    evening:['I knit socks for six pair of feet before November. Never catch up, never stop trying.'],
    rain:['Rain keeps the garden green and chases the men indoors where I can make them shell peas.'],
    winter:['We pack snow round the cabin sills in December to keep the frost out of the root floor.'],
    known:['Thanks for bringing Aristide safe. Now two old fiddlers are tapping heels on my kitchen floor!'],
    trouble:['A fox has been eyeing my brown laying hens from the stone wall every dusk since Monday.','Luc hides railway timetables under his pillow like I do not fold his laundry.'],
    about:['Delphine at Granite Bench bakes a fine meat pie, though she puts half the thyme I use.','My granddaughter Claire trains those young oxen better than her father ever did.']
   }},
  {id:'henri-b',name:'Henri Bouchard',sex:'m',age:48,craft:'farmer',looks:'sunburned neck, heavy canvas braces, soil on his boots',temper:'steady',
   day:[[6,'yard','draws water'],[9,'yard','mends fence'],[12,'yard','splits wood'],[15,'farmcart','feeds stock'],[18,'yard','checks gate'],[21,'house']],
   home:'house',
   trade:{sells:{grain:5,wood:4,food:4},buys:{tools:2,wedge:2,peg:6}},
   lines:{
    hello:['Good day on the road? Pull your wagon into the shade if your team needs water from the trough.','Built the frame house so Father could keep his log cabin in peace. Best choice I ever made.','Farming east of Thornweir means picking stones every May like they are a cash crop.'],
    again:['Need dry grain or cordwood? Fair weight, no gravel at the bottom of the sack.','My boy Luc wants city wages; my girl Claire wants forty more acres of bush. Keeps supper lively.'],
    evening:['Last bucket to the cows, latch the barn door, then sit down with cold cider.'],
    rain:['Best day to mend trace-leather inside the barn and let the hayfields drink.'],
    winter:['We haul cordwood to Thornweir fort on runners when the swamps freeze hard.'],
    known:['Old Aristide is grinning like a boy on my porch. Much obliged for walking him past the ridge.'],
    trouble:['That corduroy culvert east of here is sinking fast. Nearly snapped my axle hauling oats Tuesday.','Every spring frost pushes ten fresh boulders straight up through my south meadow.'],
    about:['My father Jean-Louis still swings a crowbar like a man of thirty when nobody is watching.','Over at Thornweir Exchange Vi Sands holds our mail, though half the time it smells of peppermint from the grocer’s end.']
   }},
  {id:'celine',name:'Céline Bouchard',sex:'f',age:45,trade:'farmwife',looks:'blue checked apron, woven basket on her hip, calm warm smile',temper:'warm',
   day:[[6,'farmtable','kneads dough'],[9,'farmwash','hangs wash'],[12,'farmtable','serves dinner'],[15,'farmwash','folds linen'],[18,'farmtable','sews'],[21,'house']],
   home:'house',
   lines:{
    hello:['Step up to the porch if you want cold spring water from the well. Best water between Thornweir and Elmwatch.','Three roofs, six appetites, and one washing line that never stays empty longer than twenty minutes.','Did you pass any wagons heading west? We heard a family from the east was bound for Noëlville.'],
    again:['Grand-mère says bread rises better when I hum, though I think dry birch in the stove does the work.','Luc left his good boots in the garden again. Boys grow tall faster than they grow tidy.'],
    evening:['Supper smells of baked turnips and salt pork; brings everybody in from the fences without ringing a bell.'],
    rain:['Just hung six clean sheets on the line when the grey cloud rolled off the bay. Always the way.'],
    winter:['Winter evenings we quilt and listen to Grand-père play reels till the stove cools.'],
    known:['Delphine will sleep easy tonight knowing her uncle arrived without mud on his fiddle case.'],
    trouble:['A stray red ox ate two pies right off my windowsill last week and trotted southwest into the bush!','Crows keep pecking holes in my dish-towels on the drying line.'],
    about:['If you find a fat ox wearing a brass bell somewhere in the granite hollows southwest of here, ask him for my pie tin back!','Claire has a steadier hand with the oxen than any grown teamster on the road.']
   }},
  {id:'luc',name:'Luc Bouchard',sex:'m',age:21,trade:'farmhand',looks:'clean Sunday cap tilted back, restless hands, scuffed work boots',temper:'restless',
   day:[[7,'farmcart','loads cart'],[10,'farmcart','greases wheels'],[12,'farmcart','checks harness'],[15,'yard','chops wood'],[18,'farmcart','watches road'],[21,'house']],
   home:'house',
   lines:{
    hello:['Been east to North Bay? Tell me true, do railway engines really pull thirty cars up the grade?','Prying granite from oat-furrows suits Grandfather, but I want to see iron rails before I turn thirty.','Watch the little red cabin someone built for a squirrel down the road west. Best carpentry in the township.'],
    again:['Grand-mère found my railway timetable under my pillow and used it to line a cake tin.','Claire says I will miss the quiet if I leave. I told her I can listen to granite anytime.'],
    evening:['I sit by the road gate at dusk watching the stage dust settle and wondering where every rider is bound.'],
    rain:['Mud turns the barnyard into glue. One more reason to work on steel tracks instead of clay.'],
    winter:['Come winter I am taking a job hauling ties for the branch survey if Pa lets me go.'],
    known:['You brought Aristide all the way from Granite Bench? Wish I had half that excuse to see the road.'],
    trouble:['Pa thinks working for the railway means forgetting how to swing an axe. Half the navvies swing axes all day!','Broke two shovel handles on the same stubborn boulder behind the barn.'],
    about:['My sister Claire loves every horn and hoof on this lot. She can have my share of the boulders gladly.','Heard there is a crew of Italian and Finnish navvies cutting a test grade way up in the northwest bush.']
   }},
  {id:'claire',name:'Claire Bouchard',sex:'f',age:19,trade:'ox trainer',looks:'braid tucked under a felt hat, leather harness strap over her shoulder, bright grin',temper:'capable',
   day:[[6,'farmwash','feeds calves'],[9,'farmwash','airs wool'],[12,'farmwash','trains pup'],[15,'farmgarden','gathers eggs'],[18,'yard','checks coop'],[21,'house']],
   home:'house',
   lines:{
    hello:['Step wide of the young steers. They know gee and haw fine, except when a bluejay scolds them from the fence.','Luc wants steam engines; I want a matched pair of two-year-old brindle oxen that can turn on a plank.','Every stone in our wall has a name if you ask Grand-père. The biggest one by the gate is called Taxes.'],
    again:['A horse panics when a log catches; my young steer just drops his head and waits for my voice.','Want to see my new cedar yoke? Carved the bows smooth with glass so they never gall the neck.'],
    evening:['I rub the steers’ polls behind the horns at dusk. Makes them follow me like hound pups.'],
    rain:['Wet leather stains your palms brown, so I oil the yokes inside the barn when it pours.'],
    winter:['First real snow I am hitching the young pair to a light stone-boat to teach them straight lines.'],
    known:['Aristide promised to play a reel for me after supper if I show him my new ox-bows. Good trade.'],
    trouble:['That runaway red ox chewed through a cedar rail before bolting southwest. Wish I had caught him!','A red fox tried digging under the henhouse sill last night. My hound chased him clear to the culvert.'],
    about:['Antoine up at Vermilion Creek Mill gave me my first lesson in yoking calves without twisting their horns.','Grand-père built that log cabin with an adze and a broad-axe. Not a milled board in it, and it still stands plum.']
   }}
 ]
}

const meridianCamp={
 id:'baseline-survey-depot',size:'cluster',kind:'Crown survey depot',on:'bush',
 name:'Base-Line Survey Depot',x:-38600,z:-7000,yaw:-2.7,r:28,
 text:'A provincial Crown-land and railway reconnaissance party camped by a cold beaver tarn in the northwest burn, with a brass transit tripod aimed down a freshly blazed meridian line.',
 buildings:[
  {id:'draft',type:'bigtent',x:0,z:-6,a:0,name:'Drafting Tent',paint:0xd8cfb8,seed:54,open:true},
  {id:'supply',type:'cabin',x:-11,z:2,a:.35,name:'Instrument Cabin',paint:0x66523e,seed:55,open:true},
  {id:'cook',type:'leanto',x:10,z:2,a:-.4,name:'Camp Kitchen',paint:0x5f4e3c,seed:56}
 ],
 props:[
  {id:'transit',type:'telescope',x:2,z:10,a:.2},
  {id:'campkettle',type:'kettle',x:5,z:4,a:0},
  {id:'maptable',type:'table',x:-4,z:6,a:0},
  {id:'gearbox',type:'crates',x:-8,z:8,a:.3},
  {type:'barrels',x:8,z:8,a:.1},
  {type:'woodpile',x:12,z:-4,a:.9},
  {type:'flag',x:-6,z:12,a:0},
  {type:'lantern',x:0,z:4,a:0},
  {id:'campbench',type:'bench',x:0,z:6,a:0}
 ],
 paths:[[0,-8,0,18,2.8],[-11,2,10,2,2.4],[0,6,2,12,2.0]],
 beasts:[{kind:'dog',x:-4,z:10,n:1}],
 finds:[
  {id:'brass-plumb',x:-8,z:9,y:.6,label:'Check the surveyor’s crate',text:'Packed in dry cedar shavings sit a bottle of waterproof drawing ink and a spare brass rule.',give:{ink:2,gold:4}}
 ],
 people:[
  {id:'arthur-m',name:'Arthur MacAllister',sex:'m',age:51,trade:'chief surveyor',looks:'brass-buttoned tweed coat, grey muttonchops, leather notebook strapped to his belt',temper:'exact',
   day:[[6,'transit','sights meridian'],[9,'transit','checks level'],[12,'transit','logs bearings'],[15,'maptable','inks maps'],[18,'campkettle','eats'],[21,'supply']],
   home:'supply',
   lines:{
    hello:['Mind the tripod! Half an inch off plumb puts our township line straight through a barn ten miles east.','Running a true east-west base line across the burn. Granite ridges make honest geometry sweat.','Crown Survey, Division Four. Spot two stray chainmen south of Thornweir, tell them I am docking pay.'],
    again:['Compass jumps three degrees by the rust ridges west of here. Iron or nickel underneath, mark me.','Keep your hands dry near the linen map rolls.'],
    evening:['I ink our day’s angles by lantern light before the pencil smudges in the dew.'],
    rain:['Canvas tents hold off a drizzle fine; mist on the transit lens stops the whole meridian cold.'],
    winter:['Winter is prime survey weather. Frozen swamps carry a chain straight as a ruled line.'],
    known:['You have a sharp eye for terrain. Ever run a chain for the province?'],
    trouble:['Two chainmen wandered off the south spur three days ago. Probably still arguing which rock is north.','Magnetic ore seams north of here pull our needles wild; we have to sight everything by solar noon.'],
    about:['Our young draughtsman Leo keeps sketching red foxes and loons in the margins of official Crown maps. Ottawa will have a fit, though I secretly like them.','The rust-seam prospectors northwest of here keep asking where our needles dip hardest.']
   }},
  {id:'leo',name:'Léonard "Leo" Girard',sex:'m',age:24,craft:'draughtsman',looks:'india ink under his nails, folded linen map under his arm, bright observant eyes',temper:'whimsical',
   day:[[7,'maptable','rules grids'],[10,'maptable','draws maps'],[12,'maptable','letters chart'],[15,'transit','sketches ridge'],[18,'campbench','sketches'],[21,'draft']],
   home:'draft',
   trade:{sells:{ink:3},buys:{berries:4,gum:3}},
   lines:{
    hello:['Look in the margin: three turtles on a log, drawn to scale. Just do not tell Chief MacAllister.','Burnt ridges look empty till you sit ten minutes and count four woodpeckers and a red fox.','Mind the wet india ink on the corner of the table.'],
    again:['I drew a tiny crown on that east beaver pond; the beaver built a straighter dam than our crew.','Got any clean spruce gum? Keeps my pencil lead from snapping in the case.'],
    evening:['Lantern light makes the linen paper glow gold. Best hour to hatch contour lines.'],
    rain:['One drip through the tent ridge turned Casimir Township into an inland sea yesterday.'],
    winter:['I trace winter fair copies in Toronto while my boots thaw out. Still prefer the bush.'],
    known:['Wait till you see how I drew the West Arm narrows on sheet six. Put a tiny moose waving from the bank.'],
    trouble:['The chief caught me drawing a bear holding a transit rod on the map. Made me scrape it off.','Running low on clean nibs and dry ink; the damp turns iron-gall muddy.'],
    about:['There is a real landscape painter out on Ochre Ledge island. I would walk ten miles to see how he paints wet granite.','We bolted four brass survey benchmarks across the northern ridges last summer. One of the old chainmen left a cheeky rhyme on each plate.']
   }},
  {id:'gideon',name:'Gideon Shaw',sex:'m',age:34,trade:'chainman',looks:'sixty-six-foot steel chain coiled across his shoulder, scuffed gaiters, dry grin',temper:'dry',
   day:[[6,'gearbox','checks chain'],[9,'gearbox','packs stakes'],[12,'gearbox','oils links'],[15,'transit','drives stakes'],[18,'campkettle','rests'],[21,'draft']],
   home:'draft',
   lines:{
    hello:['Sixty-six feet, one hundred links, and every link catches on a different juniper root.','Tell the chief our line is straight; skip the part where we waded chest-deep through a beaver pond.','Brass pins count ten chains to a tally. Lose one pin in moss and you spend an hour crawling on your nose.'],
    again:['Watch the steel coils; they spring open like a coiled snake if you slip the leather strap.','Seen my two missing mates south of Thornweir? One has my spare woollen socks.'],
    evening:['My legs feel ten chains longer by suppertime.'],
    rain:['Wet steel chain freezes your fingers blue even in September.'],
    winter:['On snowshoes you step straight over the windfalls that chew your shins raw in July.'],
    known:['You move quiet through bush. Come hold the rear chain next time somebody gets lost.'],
    trouble:['Lost two brass tally pins in a berry patch today. Ten cents each, and the chief guards them like gold.','Our other two chainmen marched south of Thornweir on a spur check and vanished into the bush.'],
    about:['Hugh swings the cleanest clearing-axe in the province. Cuts a six-foot sightline through spruce without breaking sweat.','Those nickel prospectors up near Casimir follow our blazes like hounds on a rabbit.']
   }},
  {id:'hugh',name:'Hugh MacLeod',sex:'m',age:39,trade:'axeman',looks:'double-bit axe gleaming razor-sharp, cedar pitch on his sleeves, calm stare',temper:'steady',
   day:[[6,'campbench','hones axe'],[9,'campbench','whittles pickets'],[12,'campbench','eats pork'],[15,'gearbox','blazes pines'],[18,'campkettle','splits wood'],[21,'supply']],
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
  {id:'nellie',name:'Nellie Vance',sex:'f',age:41,craft:'camp cook',looks:'soot-streaked canvas apron, tin whistle hung round her neck, lively wit',temper:'witty',
   day:[[5,'campkettle','fires kettle'],[8,'campkettle','bakes bannock'],[12,'campkettle','stews beans'],[15,'maptable','serves'],[18,'campkettle','cleans'],[21,'supply']],
   home:'supply',
   trade:{sells:{bannock:4,peasoup:3,pemmican:2,grunt:2},buys:{meat:4,berries:5,fish:4}},
   lines:{
    hello:['One whistle is supper, two is a bear in the pork, three means the chief lost his spectacles again.','Cooking for four surveyors on one open fire. Tell Ottawa to send a copper kettle before I strike.','Blueberries grow thick as gravel on the burn behind camp. Bring a pail and leave with hot grunt.'],
    again:['Leo traded me a drawing of my terrier for an extra corner of gingerbread. Fair exchange.','Keep your shadow off my baking lid; I judge the coals by colour.'],
    evening:['Once the tin plates stack clean, I boil juniper needles and listen to the owls answer from the burn.'],
    rain:['Canvas fly keeps the rain off my griddle, mostly, except when Hugh forgets to tighten the corner peg.'],
    winter:['When we break camp in November I pack five cast-iron pots on one toboggan and pray the ice holds.'],
    known:['Stop by the kettle anytime you cross the burn. Hot food beats cold pemmican.'],
    trouble:['A bold red fox stole two rashers of salt pork right off my cooling stone while I turned to stir the beans.','Chief MacAllister wants tea at four sharp even when we are camped on bare granite six miles from a spring.'],
    about:['My aunt Mabel is the herbalist down at Granite Bench. She taught me to boil spruce tips for scurvy before I could reach the stove.','The Finnish loggers built a stone choir stage northwest of here in the burn. On still Sundays you can hear them singing clear across the tarn.']
   }}
 ]
}

const amateewakeaDepot={
 id:'amateewakea-depot',size:'cluster',kind:'Timber boom-head depot',on:'shore',
 name:'Amateewakea Boom-Head',x:-42250,z:-2220,yaw:1.18,r:32,
 text:'The farthest west supply depot on Lake Nipissing, where the drowned Amateewakea river feeds booms of white pine into the narrow head of the West Arm.',
 buildings:[
  {id:'depot',type:'depot',x:-3,z:-6,a:.05,name:'Amateewakea Supply',paint:0x684b36,seed:57,open:true},
  {id:'bunkhouse',type:'bunkhouse',x:11,z:-5,a:-.4,name:'Boom-Head Bunk',paint:0x5b4a3a,seed:58,open:true},
  {id:'stable',type:'stable',x:-14,z:2,a:.45,name:'Haul Barn',paint:0x724331,seed:59},
  {id:'boathouse',type:'boathouse',x:11,z:9,a:-.75,name:'Boom Shed',paint:0x554739,seed:60}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:16,to:[0,32]},
  {type:'canoe',x:-8,z:16,a:.3},
  {type:'rowboat',x:8,z:16,a:-.2},
  {id:'depotcrates',type:'crates',x:-7,z:-1,a:.1},
  {id:'depotcasks',type:'barrels',x:4,z:-1,a:.4},
  {id:'depotsledge',type:'sledge',x:-10,z:7,a:.6},
  {type:'sawhorse',x:-5,z:9,a:.25},
  {type:'crates',x:5,z:10,a:-.2},
  {type:'woodpile',x:14,z:2,a:.2},
  {id:'depotfire',type:'fire',x:4,z:6,a:0},
  {type:'bench',x:-2,z:4,a:0},
  {type:'sign',x:4.5,z:13,a:-.45},
  {type:'lantern',x:-6,z:12,a:0},
  {type:'hitch',x:-12,z:12,a:.4}
 ],
 paths:[[0,-6,0,20,2.2],[-14,2,11,-5,1.8],[11,9,0,14,1.6]],
 beasts:[{kind:'horse',x:-16,z:10,n:2},{kind:'dog',x:4,z:10,n:1}],
 finds:[
  {id:'manifest-box',x:-6,z:2,y:.7,label:'Check the broken freight crate',text:'Packed in dry straw sit a coil of tools, two tins of rations, and a company chits stub.',give:{tools:1,food:2}}
 ],
 people:[
  {id:'gerard',name:'Gérard Villeneuve',sex:'m',age:49,craft:'depot clerk',looks:'green eyeshade pushed onto his brow, ink-stained cuffs, tidy ledger',temper:'fussy',
   day:[[7,'depotcrates','checks stock'],[10,'depotcrates','keeps books'],[12,'depotcrates','weighs furs'],[15,'jetty','counts bales'],[18,'depotcrates','locks bins'],[21,'depot']],
   home:'depot',
   trade:{sells:{food:4,grain:4,cloth:3,oil:3,powder:4,shot:8,wood:5},buys:{furs:6,maple:4,ore:5,wood:5}},
   lines:{
    hello:['Every barrel coming west gets weighed on my beam, and every pine log heading east gets chalked in triplicate.','Far as any steamer reaches on Nipissing. Past our weir it is drowned timber and portage trails.','Do not tell Simone at Boom Narrows my flour barrels are light. Mice swim faster than she thinks.'],
    again:['Looking for Gilles? Docked his pay for a snapped chain and he vanished with forty feet of company rope.','Prices run higher out here because every sack rides thirty miles of rock channel to reach my door.'],
    evening:['I bar the depot loft at dusk. Porcupines eat straight through pine boards to lick salt-pork brine.'],
    rain:['Damp weather turns my freight manifests into limp cabbage leaves.'],
    winter:['In winter this whole yard fills with fifty sledges waiting to haul bacon up into the bush camps.'],
    known:['Clean work on that Boom Narrows trouble. Maybe Simone will stop sending me sour letters in red ink now.'],
    trouble:['My riverman Gilles swore I owed him forty dollars and slipped east in a tarred skiff two nights ago.','Two crates of blasting powder sat on the pier in fog because the tug pilot refused to run the narrows blind.'],
    about:['Henriette at Boom Narrows jokes that I file men by their nicknames. Half of them do not spell their own surnames the same twice!','Just south of our point someone wired an old copper tube to a shoreline cedar back in eighty-nine. Part of some fool canoe wager.']
   }},
  {id:'narcisse',name:'Narcisse Roy',sex:'m',age:43,trade:'storeman',looks:'broad wool belt, barrel hook hung at his waist, easy grin',temper:'easygoing',
   day:[[6,'depotcasks','rolls casks'],[10,'depotcasks','stacks flour'],[12,'depotcasks','hoops kegs'],[15,'jetty','unloads boats'],[18,'depotfire','plays cards'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Careful where you lean. That cask is molasses and the hoop has been singing since noon.','Roll a pork barrel on its chime and it behaves; lift it straight and your back leaves camp without you.','Welcome to the far end of the lake. Nothing west of here but moose, beaver, and drowned pine stumps.'],
    again:['Gérard counts every raisin twice, then forgets where he put his pencil.','Need dry pork, flour, or shot for the bush? We keep the loft full till freeze-up.'],
    evening:['I sit on the pier edge at dusk and watch pickerel swirl under the shadow of the pilings.'],
    rain:['Canvas tarps over the flour sacks first, then I worry about my own hat.'],
    winter:['Best time at the boom-head is February: crisp air, hard trails, and hot beans in the bunkhouse.'],
    known:['Good to see a face that knows its way past the narrows without scraping paint.'],
    trouble:['A porcupine chewed halfway through my best wooden barrel-skid last night. Left quills in the handle too.','The north warehouse roof needs ten bundles of cedar shingles before November snow hits.'],
    about:['My cousin Hector runs Kestrel Cable Ferry back east. Tell him Narcisse still owes him a pipeful of tobacco.','Stranded on the granite reef a mile southeast of our bay sits a whole wooden piano crate. Nobody knows whose parlour missed it.']
   }},
  {id:'duncan',name:'Duncan Fraser',sex:'m',age:52,trade:'tug pilot',looks:'oilskin cap, squint from reading channel ripples, briar pipe clenched tight',temper:'gruff',
   day:[[6,'jetty','checks hull'],[9,'jetty','reads water'],[12,'jetty','caulks launch'],[15,'depotcasks','patches planking'],[18,'jetty','smokes'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Watch the drowned stumps outside the cove. Nobody pulled the cedar knees when they flooded this river.','Three feet of water over flat granite looks deep till your keel rings like a dinner bell.','Keep the white pine on the north point lined up with the cleft rock and you clear every shoal.'],
    again:['Fog in the upper arm sticks like wet wool till ten in the morning. Better to drink tea than chew rocks.','Angus’s Crawling Pike is the only tug ugly enough to bully these drowned channels.'],
    evening:['I listen to the wind in the jack pines before turning in. Tells me whether tomorrow is a tow day or a patching day.'],
    rain:['Rain hides the colour of the shoals. Run slow or run aground.'],
    winter:['When the booms freeze fast I mend steering chains and argue politics with Gérard.'],
    known:['You handle narrow water better than half the paid skippers out of Sturgeon Falls.'],
    trouble:['A sunken pine deadhead drifted into the bend off our pier Tuesday. Nearly tore my rudder off.','Gérard keeps ordering heavier freight barges for a river that drops six inches every August.'],
    about:['Gordon Fraser at Granite Bench is my second cousin. Same stubborn forehead, different trade: he breaks rocks, I try not to hit them.','The cedar point trappers east of here trade fresh venison for my tobacco plugs.']
   }},
  {id:'yvon',name:'Yvon Martel',sex:'m',age:35,craft:'depot smith',looks:'scorched wool sleeves, soot across his brow, stout arms',temper:'blunt',
   day:[[7,'depotsledge','fires brazier'],[10,'depotsledge','mends chains'],[12,'depotsledge','greases runners'],[15,'depotcrates','checks harness'],[18,'depotfire','rests'],[21,'bunkhouse']],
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
  {id:'louis-v',name:'Louis-Marie Beaulieu',sex:'m',age:65,trade:'retired riverman',looks:'silver hair under a wool toque, pipe carved of maple burl, calm wrinkled smile',temper:'reflective',
   day:[[7,'depotfire','boils tea'],[10,'depotfire','carves paddles'],[12,'depotfire','stirs beans'],[15,'jetty','watches ducks'],[18,'depotfire','tells tales'],[21,'bunkhouse']],
   home:'bunkhouse',
   lines:{
    hello:['Before the weir backed it up, Amateewakea ran narrow enough to leap in dry moccasins.','They drowned the river to float pine down to Nipissing. Pike love it; old cedars stand grey in the water.','Sit a minute. The loons out past the stumps talk louder than Gérard’s clerks.'],
    again:['Exploring the far west? An old tug boiler lies rolled up on a granite point east of here.','Every bend here has two names: the chart name, and the one rivermen gave it after losing a boat.'],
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
  {id:'cabin',type:'cabin',x:-10,z:1,a:.4,name:'Miners’ Cabin',paint:0x6e5540,seed:62,open:true},
  {id:'boathouse',type:'boathouse',x:10,z:3,a:-.65,name:'Ore Slip',paint:0x52453b,seed:63}
 ],
 props:[
  {id:'jetty',type:'jetty',x:0,z:16,to:[0,30]},
  {id:'cores',type:'crates',x:4,z:4,a:.2},
  {type:'barrels',x:-5,z:5,a:.1},
  {type:'table',x:-3,z:7,a:.15},
  {type:'sawhorse',x:4,z:8,a:-.25},
  {type:'stones',x:-4,z:10,a:0},
  {type:'rowboat',x:-8,z:16,a:.3},
  {type:'canoe',x:8,z:15,a:-.4},
  {type:'woodpile',x:-10,z:-8,a:.5},
  {id:'assayfire',type:'fire',x:4,z:-1,a:0},
  {id:'assaybench',type:'bench',x:-5,z:1,a:0},
  {type:'lantern',x:2,z:14,a:0},
  {id:'outcrop',type:'stones',x:8,z:-5,a:0}
 ],
 paths:[[0,-6,0,18,2.2],[-10,1,10,3,2.0]],
 beasts:[{kind:'dog',x:-4,z:8,n:1}],
 finds:[
  {id:'ore-tray',x:5,z:4,y:.6,label:'Inspect the core-sample tray',text:'Wrapped in numbered canvas tags lie two chunks of rust-red nickel ore and a steel billet.',give:{nickel:2,bar:1}}
 ],
 people:[
  {id:'pekka',name:'Pekka Salonen',sex:'m',age:44,craft:'assayer',looks:'acid-stained wool apron, brass balance case, calm sharp blue eyes',temper:'focused',
   day:[[6,'cores','crushes ore'],[10,'assayfire','runs furnace'],[12,'assayfire','melts sample'],[15,'cores','tags samples'],[18,'assayfire','writes notes'],[21,'cabin']],
   home:'cabin',
   trade:{sells:{nickel:2,bar:3,nsteel:1,ore:4},buys:{nickel:4,ore:6,garnet:3,soapstone:4}},
   lines:{
    hello:['Mind the clay crucibles. They still scorch leather an hour after the coal turns black.','See that rust-red streak in dark rock? Sudbury nickel did not stop at the railway tracks.','Speak plain. My balance weighs grains of metal, not investor promises.'],
    again:['Somebody slipped onto my jetty in the dark Tuesday and lifted my best core-bag and assay notebook.','Bring clean nickel ore or garnet rock and I will pay honest coin without blinking.'],
    evening:['I weigh the cooled buttons by lantern light while the island goes quiet.'],
    rain:['Wet granite shows the red gossan stain twice as clear. Good day for prospecting, miserable day for dry powder.'],
    winter:['We haul our rich bags across the frozen bay to Thornweir before ice-out.'],
    known:['You put the ledger back where honest work put it. Take that nickel steel with my respect.'],
    trouble:['Three claim jumpers in an unmarked grey skiff stole my sealed nickel-assay bag off the pier Tuesday night.','Arthur’s Toronto nephew wore patent-leather boots onto a granite island and complained of damp moss.'],
    about:['My cousin Mikko swings the hammer at Boom Narrows. He forged my crushing mortar out of scrap steel.','The painter over on Ochre Ledge sits up late watching channel reflections; he sees every boat that sneaks across West Bay after dark.']
   }},
  {id:'trevor',name:'Trevor Penhallow',sex:'m',age:51,trade:'Cornish miner',looks:'candle-wax drips on his felt hat, short-handled rock hammer, square chin',temper:'blunt',
   day:[[6,'cores','sorts rock'],[9,'outcrop','drills ledge'],[12,'outcrop','splits core'],[15,'cores','labels ore'],[18,'assaybench','smokes'],[21,'cabin']],
   home:'cabin',
   lines:{
    hello:['Thirty years underground from Cornwall to Bruce Mines, now chipping island rock while gulls judge my swing.','Watch for rusty cap-rock. Where iron stains granite brown, dig three feet and see what lives underneath.','Never trust a rock that glitters too loud. Fool’s gold shouts; good nickel whispers.'],
    again:['Those claim jumpers dropped a canvas bag-tag right beside our pier planks. Sloppy thieves.','Nigel asked if nickel comes out shaped like five-cent coins. I walked away before I sinned.'],
    evening:['Quiet island dusk beats a wet shaft any night of the week.'],
    rain:['Wet rock hammer slips if you do not wrap the hickory with friction tape.'],
    winter:['We cap the test pits with cedar poles before snow so nobody walks down a six-foot hole in February.'],
    known:['Clean work clearing those rats off the neighbouring rock. Cornish handshake to you.'],
    trouble:['Claim jumpers think stealing a man’s assay book saves them twenty years of blistered hands.','Short on dry blasting caps since the freighter passed us in the fog.'],
    about:['Pekka knows more chemistry in his little finger than half the professors in Toronto.','If you run into the three prospectors up near Rust-Seam in the northwest bush, tell them Trevor says stop boiling beans in their assay kettle.']
   }},
  {id:'nigel',name:'Nigel Finch-Smythe',sex:'m',age:26,trade:'investor’s nephew',looks:'scuffed patent-leather boots, rumpled linen waistcoat, perplexed squint',temper:'flustered',
   day:[[8,'assaybench','polishes boots'],[10,'assaybench','writes letters'],[12,'assaybench','checks ledger'],[15,'jetty','checks horizon'],[18,'assaybench','swats flies'],[21,'cabin']],
   home:'cabin',
   lines:{
    hello:['My Toronto uncle promised a steamer with brass tea service. I have eaten fried pickerel four days straight.','Would you happen to have dry boot-blacking? Granite moss leaves the most stubborn green rim on leather.','Mr. Salonen says the vein is promising, though he refused to let me name the island after my aunt.'],
    again:['Is it normal for blackflies to crawl straight through a woollen cravat?','Trevor forbids leaning on rock piles; Rory forbids standing in the skiff. Where am I meant to stand?'],
    evening:['The loons sound remarkably like my uncle’s solicitor when a dividend is missed.'],
    rain:['I brought a fine silk umbrella from King Street. The west wind turned it inside out before I left the pier.'],
    winter:['Good heavens, I intend to be safely back beside a coal fireplace well before November!'],
    known:['You truly drove off armed claim jumpers? My uncle will scarcely believe a word of my letter!'],
    trouble:['My spare collars fell out of my valise into the bilge of Rory’s rowboat. They now smell strongly of whitefish.','Every mosquito on West Bay appears to prefer Toronto ankles to Finnish ones.'],
    about:['Rory is an excellent boatman, though he laughs far too readily when my hat blows off.','There is a gentleman from Toronto painting landscapes on Ochre Ledge! At least somebody else west of Veilwater owns a clean waistcoat.']
   }},
  {id:'rory',name:'Rory MacDougall',sex:'m',age:38,craft:'cook & boatman',looks:'knit wool jersey, patched canvas breeches, broad mischievous grin',temper:'cheerful',
   day:[[6,'jetty','bails skiff'],[9,'jetty','fishes'],[12,'jetty','cleans trout'],[15,'assayfire','fries trout'],[18,'jetty','tends line'],[21,'cabin']],
   home:'cabin',
   trade:{sells:{spitfish:3,chowder:2,fish:4},buys:{grain:3,food:3,sugar:2}},
   lines:{
    hello:['Step light on the pier; Nigel dropped his silk umbrella between the planks and it is catching minnows.','Fresh pickerel off the drop-off twenty yards east, and strong tea boiled till a horseshoe floats on it.','Good deep cove on our east flank if you are bringing a sailboat in out of a blow.'],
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
   offer:'Three claim jumpers landed on my pier in the dark and stole my sealed nickel-ore samples and assay ledger. Check the tag they dropped by the jetty, ask the painter five miles west on Ochre Ledge which way the boat went, then clear them off the west island.',
   ask:'Track the stolen nickel assays',
   steps:[
    {do:'find',at:'copper-narrows',x:4,z:14,label:'Pick up the torn ore-bag tag',text:'Hooked on a pier nail hangs a waxed canvas tag marked SALONEN #14, streaked with fresh grey skiff paint.',log:'Found a torn assay tag smeared with grey hull paint on Pekka’s jetty.'},
    {do:'ask',who:'ochre-ledge-painters.arthur-v',text:'Arthur taps his brush against his easel. “Grey skiff, three rough men, rowing hard without a lamp? Passed my southern ledge an hour before dawn heading for the flat pine island three-quarters of a mile west of Red-Rock.”',log:'Arthur Vance saw the grey skiff land on the island west of Red-Rock.'},
    {do:'clear',x:-26499,z:2879,n:3,grade:2,who:'the claim jumpers',log:'Drive off the three claim jumpers camped on the pine island three-quarters of a mile west of Red-Rock.'},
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
 id:'cedar-point-trappers',size:'camp',kind:'Trappers’ camp',on:'shore',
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
  {id:'trapcrates',type:'crates',x:4,z:-2,a:.1},
  {type:'lantern',x:-2,z:0,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'trapper-grease',x:-6,z:-1,y:.4,label:'Check the cedar stretching rack',text:'Tucked behind a weathered mink board sit a tin of waterproofing tallow and two fine pelts left to air.',give:{grease:2,pelt:2}}
 ],
 people:[
  {id:'toussaint',name:'Toussaint Beaudoin',sex:'m',age:53,craft:'winter trapper',looks:'smoked deerskin vest, scarred knuckles, quiet patient eyes',temper:'calm',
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
    about:['Gérard at Amateewakea Depot weighs furs honest, though he bargains like every penny comes out of his own teeth.','Do not go poking into the bush west of Shanty Bay; saw a nervous fellow hiding under a rowboat there last week.']
   }},
  {id:'emile',name:'Émile Beaudoin',sex:'m',age:21,trade:'apprentice trapper',looks:'oversized wool cap, quick smile, birchbark whistle on a cord',temper:'eager',
   day:[[6,'canoe','checks sets'],[10,'trapcrates','oils traps'],[12,'trapcrates','eats bannock'],[15,'stretchers','scrapes hides'],[18,'fire','tells yarns'],[21,'leanto']],
   home:'leanto',
   lines:{
    hello:['Uncle says a noisy trapper comes home to thin soup. I am still learning the quiet part.','That cedar canoe weighs forty-two pounds dry! I carried her across three portages without stopping once.','We saw a lynx track big as my palm on the frozen creek behind Boom Narrows in March.'],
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
 id:'rust-seam-prospectors',size:'camp',kind:'Prospectors’ camp',on:'bush',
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
  {id:'prospbench',type:'bench',x:-2,z:5,a:.1},
  {type:'lantern',x:0,z:-1,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'rust-ore-sack',x:-6,z:4,y:.5,label:'Heft the split canvas ore sack',text:'Inside the double-stitched sack sit three heavy lumps of rust-coated nickel ore and a hand-forged wedge.',give:{nickel:2,wedge:1}}
 ],
 people:[
  {id:'seppo',name:'Seppo Korhonen',sex:'m',age:41,craft:'prospector',looks:'iron-grey beard, compass strapped to wrist, leather rock-pouch',temper:'stubborn',
   day:[[6,'fire','boils coffee'],[9,'samples','hammers outcrop'],[13,'kettle','eats beans'],[15,'samples','logs dips'],[19,'fire','reads compass'],[22,'tent1']],
   home:'tent1',
   trade:{sells:{nickel:2,ore:5,garnet:3,wedge:2},buys:{food:4,bannock:3,tools:2,oil:2}},
   lines:{
    hello:['Watch my dip-needle pull straight down! There is nickel-iron under this burnt ridge, sure as stone.','Three summers tramping black spruce swamps eating salt beans and reading rust stains on bare rock.','If Toronto sent you to buy our claim for twenty dollars and a handshake, walk straight back south.'],
    again:['Got spare wedges or flour? Hauling fifty pounds of ore back to the lake eats boots fast.','Every time we chip a promising gossan cap, the vein ducks under ten feet of muskeg.'],
    evening:['I lay the fresh rock chips around the fire at dusk so the orange flame catches the brassy sulphide glint.'],
    rain:['Rain washes the grey lichen dark and makes the red iron-cap shine from a hundred yards off.'],
    winter:['In February we drag our heavy bags out on toboggans before the crust goes rotten.'],
    known:['You stood square by working prospectors. Take a seat by our kettle anytime you cross the burn.'],
    trouble:['Trevor on Red-Rock tells folks we boil beans in our assay kettle. It is a fine cast-iron pot!','Claim jumpers from down the bay have been sniffing around the north ridges with fresh blaze-axes.'],
    about:['Pekka Salonen over on Red-Rock Island has the best assay furnace west of Sudbury, even if he guards his bearings like gold.','Follow the brass survey discs east-to-west across the high burn if you want to see where an old prospector hid his sample stash.']
   }},
  {id:'ilmari',name:'Ilmari Mäkinen',sex:'m',age:35,trade:'prospector',looks:'red flannel shirt, soot-streaked forehead, chipped rock-pick',temper:'wry',
   day:[[6,'kettle','stirs oats'],[9,'samples','cracks boulders'],[13,'fire','eats'],[15,'samples','pans creek'],[19,'fire','plays harmonica'],[22,'tent1']],
   home:'tent1',
   lines:{
    hello:['We call this Rust-Seam because everything turns orange: the granite, the creek, and our wool socks.','Seppo thinks we are inches from a mine; Graham thinks we are inches from cold beans. Both are right.','Hear singing off west in the bush? That is the fieldstone choir stage Finnish loggers stacked up.'],
    again:['Do not lean on the sample crates; Seppo has every chip numbered by pace and compass bearing.','I would trade two pounds of pretty pink garnet for a warm loaf of bread right now.'],
    evening:['When the blackflies drop at sundown I blow an old Finnish tune on my tin mouth-organ.'],
    rain:['Canvas tent leaks right over my left boot every storm, no matter how many times I move my bunk.'],
    winter:['Snow covers the rock ledges, which finally forces Seppo to stop chipping granite and cook a proper stew.'],
    known:['Good work out on West Bay! Honest men can sleep easier knowing those skiff thieves are gone.'],
    trouble:['A porcupine chewed halfway through my pick-handle last night just for the salt sweat on the hickory.','We are down to our last tin of lamp oil and ten miles from the nearest store.'],
    about:['Our countrymen clearing the railway test grade northwest of here built a real stone bread-oven in the middle of the bush.','Arthur MacAllister’s survey crew south of us keeps yelling that our iron seams pull their compasses five degrees off north.']
   }},
  {id:'graham',name:'Graham Reid',sex:'m',age:48,trade:'camp cook & packer',looks:'greasy canvas apron, crooked pipe, thick forearms',temper:'practical',
   day:[[6,'samples','crushes quartz'],[10,'samples','pans dust'],[12,'prospbench','logs assays'],[15,'samples','labels bags'],[18,'fire','smokes'],[21,'tent2']],
   home:'tent2',
   lines:{
    hello:['Beans at dawn, beans at noon, salt pork when we shoot a grouse. Still beats hauling ore underground.','A prospector’s boots wear out before his pick. I always carry leather patches and copper rivets.','Keep your pack off the damp moss unless you enjoy sleeping in a cold puddle.'],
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
 id:'chainmen-flycamp',size:'camp',kind:'Survey fly-camp',on:'bush',
 name:'Lost Chainmen’s Fly-Camp',x:-28980,z:6380,yaw:1.82,r:16,
 text:'A hastily pitched survey tent beside a mossy granite shelf south of Thornweir, surrounded by tangled brass measuring chains, red rag blazes, and damp field notebooks.',
 buildings:[
  {id:'tent',type:'tent',x:0,z:-4,a:0,name:'Fly-Camp Tent',paint:0x9d9078,seed:74}
 ],
 props:[
  {id:'fire',type:'fire',x:0,z:3,a:0},
  {id:'gear',type:'crates',x:-5,z:0,a:.3},
  {id:'chainbench',type:'bench',x:4,z:2,a:-.2},
  {type:'woodpile',x:6,z:-3,a:.4},
  {type:'lantern',x:-2,z:2,a:0},
  {type:'stones',x:-6,z:-5,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'survey-pegs',x:-5,z:1,y:.5,label:'Gather the dropped cedar line-pegs',text:'Beside a tangled steel tape sit a bundle of pointed cedar survey pegs and a spare bottle of waterproof ink.',give:{peg:3,ink:1}}
 ],
 people:[
  {id:'percy',name:'Percy Halloway',sex:'m',age:23,trade:'head chainman',looks:'muddy riding breeches, brass plumb-bob on belt, anxious brow',temper:'flustered',
   day:[[6,'gear','checks compass'],[9,'fire','reads notes'],[13,'fire','eats'],[15,'gear','coils chain'],[19,'fire','argues bearing'],[22,'tent']],
   home:'tent',
   lines:{
    hello:['Hold on! Does that north ridge look familiar, or did we cross the exact same beaver swamp twice?','Mr. McKinnon ordered a straight south line to Thornweir. Three days south and we just found more bush.','My needle swung twelve degrees west! Either the pole moved or we are standing on a mountain of iron.'],
    again:['Tell me straight: how far north is Thornweir? Alec refuses to let me climb another pine to look.','I broke three pencil points trying to reconcile Tuesday’s chained footage with Wednesday’s swamp detour.'],
    evening:['We light a tall birch fire every night hoping somebody on the Thornweir road spots the smoke.'],
    rain:['All our red linen line-ribbons bled pink straight into my field ledger.'],
    winter:['If we are still lost in November I am marrying a beaver and living in a lodge.'],
    known:['Thank heavens you know these hills! Mr. MacAllister will skin us, but we will arrive before our boots rot.'],
    trouble:['Lost our brass tally-pin in an alder swamp two miles back and counted chains with pinecones.','Down to six stale oatcakes and half a tin of lukewarm tea.'],
    about:['Arthur MacAllister runs Base-Line Survey Depot way up northwest of the lake. Brilliant engineer, terrifying temper.','Alec swears he heard an ox-bell ringing in the granite hollow east of here last night, though there is not a farm for two miles.']
   }},
  {id:'alec',name:'Alec MacPherson',sex:'m',age:27,trade:'rear chainman',looks:'rolled shirt-sleeves, bush hat full of spruce needles, dry grin',temper:'dry',
   day:[[6,'gear','checks tape'],[10,'gear','drives pickets'],[12,'chainbench','eats pork'],[15,'gear','coils chain'],[18,'fire','rests'],[21,'tent']],
   home:'tent',
   lines:{
    hello:['Percy says we are not lost, just misplaced from the meridian. Same thing when the bacon runs dry.','Told him circling a beaver pond clockwise is not due south. He had the compass, so I swung the axe.','Sit down if you want bitter tea. At least the moss here is dry enough to sit on.'],
    again:['Pass Meridian Depot, tell Nellie we did not drown; we just took the scenic bush route.','Caught a fat grouse with a thrown spruce knot this morning, so nobody starves tonight.'],
    evening:['Best part of being lost in the shield is nobody can hand you another hundred-foot chain to drag through alder brush.'],
    rain:['I cut cedar boughs three inches thick under the tent floor so Percy stops floating away in his sleep.'],
    winter:['Survey pay is fine until your brass chain freezes straight to your bare thumb.'],
    known:['Much obliged for the bearing north. I might even let Percy keep his compass till we hit the road.'],
    trouble:['My axe helve split right below the eye chopping dry tamarack for the fire.','Percy stepped in a hornets’ nest yesterday and sprinted two hundred yards still clutching his notebook.'],
    about:['There is a tall beaver dam reinforced with cut cedar poles east of us where walkers cross the creek dry-shod.','Bouchard’s farm lies two miles northeast along the Thornweir road if you want real bread and fresh milk.']
   }}
 ]
}

const ochreLedgePainters = {
 id:'ochre-ledge-painters',size:'camp',kind:'Painters’ island camp',on:'island',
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
  {type:'table',x:3,z:5,a:-.2},
  {type:'woodpile',x:-5,z:6,a:.3},
  {id:'paintbench',type:'bench',x:1,z:4,a:0},
  {type:'lantern',x:2,z:-1,a:0}
 ],
 paths:[[0,-4,0,12,1.6],[-4,3,4,2,1.4]],
 finds:[
  {id:'linseed-box',x:-5,z:0,y:.5,label:'Peek inside the varnished paintbox',text:'Between squeezed tubes of yellow ochre and Prussian blue lie a fresh bottle of lamp oil and fine ink.',give:{oil:2,ink:1}}
 ],
 people:[
  {id:'arthur-v',name:'Arthur Vance',sex:'m',age:39,trade:'landscape painter',looks:'paint-daubed linen smock, round wire spectacles, ochre on his thumb',temper:'absorptive',
   day:[[6,'easel','mixes ochre'],[9,'easel','paints pines'],[12,'easel','glazes sky'],[15,'paintbench','sketches shore'],[18,'fire','boils tea'],[21,'leanto']],
   home:'leanto',
   lines:{
    hello:['Step clear of that jackpine! Ten minutes left before the cloud shadow kills the cobalt on the water.','Toronto critics call shield rock grey. Look at this ledge at dawn: ochre, umber, violet in every crack!','My canvas boards smell of pine smoke and fried whitefish now, which frankly improves the varnish.'],
    again:['Hold still a moment; the silhouette of a traveler against West Arm granite has splendid weight.','Félix thinks I am mad sitting still in blackflies, yet he keeps paddling me to better islands.'],
    evening:['I stay up late on this south ledge watching the moonlight cut silver across West Bay. Nothing passes on the water without my seeing it.'],
    rain:['A rain squall over wet granite is the finest subject in Ontario, provided my oilcloth stays tied down.'],
    winter:['I take my oil sketches back to my King Street studio in November and paint big six-foot canvases from them while snow hits the skylight.'],
    known:['So the thieves really hid west of Red-Rock! Glad my late-night watching helped Mr. Salonen.'],
    trouble:['Wind tipped my wet oil sketch into the moss yesterday; now it has real lichen in the foreground.','Almost out of turpentine and clean linen rags.'],
    about:['Young Nigel over at Red-Rock Assay Landing waved at us from his rowboat wearing a stiff collar in this steaming July calm. Brave soul.','The timber-tug steam winch up at Boom Narrows would make a magnificent industrial study if the smoke ever cleared.']
   }},
  {id:'felix',name:'Félix Desrosiers',sex:'m',age:34,trade:'canoe guide',looks:'red sash, sun-darkened forearms, amused half-smile',temper:'impatient',
   day:[[6,'fire','stokes kettle'],[9,'canoe','checks light'],[12,'paintbench','eats cheese'],[15,'easel','studies rock'],[18,'paintbench','cleans brushes'],[21,'leanto']],
   home:'leanto',
   lines:{
    hello:['Four dollars a day to paddle a man between crooked pines! Easy pay, if my legs did not fall asleep.','Watch your footing stepping off the water onto this ochre rock; wet lichen is slicker than tallow.','Mr. Vance pays fair, though once he leaned out sketching a loon and dunked all his blue paint.'],
    again:['Want fried pickerel? Caught two off the drop-off while Mr. Vance was arguing with a cloud.','We move camp south-southwest toward Chanter Reach once he finishes this red sunset study.'],
    evening:['Once the light dies Mr. Vance finally puts down his brushes and listens to me play cards by the lantern.'],
    rain:['I keep the canoe pulled high and tied to a cedar root before a west blow rolls up the Arm.'],
    winter:['Come freeze-up I drop Mr. Vance at the North Bay train and go back to guiding trappers on the French River.'],
    known:['Good job clearing those claim jumpers off the bay. Thieves in unlit skiffs give honest boatmen a bad name.'],
    trouble:['Blackflies chewed my ankles raw while I held the canoe dead still in a crosswind for his sketch.','Broke my spare ash paddle blade levering us off a hidden boulder in Big Cut.'],
    about:['My cousins Alcide and Gaston run freight canoes out of Shanty Bay south of here; nobody knows the French River rapids better.','If you paddle east past the narrows, shout toward the curved granite cliff at Echo Amphitheatre and hear yourself answer back twice.']
   }}
 ]
}

const stumpRoadLoggers = {
 id:'stump-road-loggers',size:'camp',kind:'Logging camp',on:'road',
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
  {id:'logsaw',type:'sawhorse',x:-6,z:-9,a:.1},
  {id:'logbarrels',type:'barrels',x:8,z:1,a:0},
  {type:'trough',x:-5,z:8,a:.1},
  {type:'lantern',x:2,z:1,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 beasts:[{kind:'ox',x:-6,z:6,n:2}],
 finds:[
  {id:'loggers-wedges',x:-7,z:2,y:.6,label:'Check the notched pine butt-log',text:'Driven into a pitchy stump sit two forged felling wedges and a spare timber peg.',give:{wedge:2,peg:1}}
 ],
 people:[
  {id:'big-dan',name:'“Big Dan” MacIntyre',sex:'m',age:46,trade:'camp boss',looks:'broad wool suspenders, red beard, thick calloused fists',temper:'commanding',
   day:[[6,'sledge','checks runners'],[10,'sledge','yokes team'],[12,'sledge','loads pine'],[15,'woodpile','scales logs'],[18,'fire','smokes'],[21,'leanto']],
   home:'bigtent',
   lines:{
    hello:['Watch the brindle ox’s hind legs if you like your knees. He kicks first and asks names second.','Finished the winter haul a week early; stopped here to grease runners before the spring drive.','Four hundred white-pine logs skidded out without one snapped chain. Not bad for five men.'],
    again:['Seen a company scaler from Veilwater? My crew wants winter wages in coin, not store script.','Watch the road north of here; frost heaves popped half the cedar corduroy clean out of the ditch.'],
    evening:['Once the oxen are watered and rubbed down, we sit around the spruce blaze and argue who cut the fattest pine.'],
    rain:['Wet clay turns this tote-road into axle-deep soup. Better to sit under canvas and grind axes.'],
    winter:['At twenty below you pour boiling water over the iced ruts at midnight so the sled runners glide like glass at dawn.'],
    known:['Heard you lent a steady hand down at Boom Narrows. Any friend of timber crews gets hot tea at my fire.'],
    trouble:['One of our sled runners cracked a beech shoe hitting a hidden granite knob above the mile-rock.','Company clerk shorted us half a keg of molasses and swore the ledger balanced.'],
    about:['Just south down this tote-road sits the painted Three-Way Mile-Rock. Somebody wrote “Nowhere 0 mi” at the bottom and nobody ever painted it out.','Oskari here swings an axe faster than two ordinary men, and he does not waste six words a day doing it.']
   }},
  {id:'eugene',name:'Eugène Lépine',sex:'m',age:32,trade:'ox teamster',looks:'braided leather goad, sheepskin vest, easy whistling grin',temper:'easygoing',
   day:[[6,'logsaw','files crosscut'],[10,'logsaw','sets teeth'],[12,'logsaw','sharpens axe'],[15,'sledge','chains load'],[18,'fire','plays cards'],[21,'leanto']],
   home:'bigtent',
   lines:{
    hello:['These red oxen pull truer than steam, long as you speak French and feed them turnip peels Sunday.','Horses panic when logs jam on a hill; an ox just leans into the yoke and waits for the chain.','Step up if you want a mug of spruce tea. Sammy boiled it strong enough to tan cowhide.'],
    again:['Keep your boots dry; the mud hollow south of here eats rubber overshoes whole.','My off-ox Barnabé likes his ears scratched right behind the brass horn-knobs.'],
    evening:['After dark I sing the old Ottawa Valley shanty ballads while the oxen chew their cud behind the tent.'],
    rain:['I throw oiled canvas over the ox yokes in rain so wet wood does not gall their necks come morning.'],
    winter:['You see steam rising ten feet off an ox team’s backs on a crisp January morning. Finest sight in the woods.'],
    known:['Safe road, friend. Pass a stray red ox near Veilwater, tell him Barnabé sends regards.'],
    trouble:['Need two yards of stout hemp rope to replace a frayed trace-line before we pull out.','Young Sammy tried to yoke the off-ox backwards yesterday and nearly got launched into the woodpile.'],
    about:['Down the Veilwater-Thornweir road some poor farmer’s ox bolted last month and left a trail of chewed wood and spilled cider all the way into the bush.','If you need dry split birch charcoal, there is an old burner’s ring a mile north up this tote-road.']
   }},
  {id:'oskari',name:'Oskari Virtanen',sex:'m',age:38,trade:'feller',looks:'double-bit axe gleaming like silver, shaved chin, calm stare',temper:'taciturn',
   day:[[6,'woodpile','bucks birch'],[10,'woodpile','splits stovewood'],[12,'woodpile','stacks cords'],[15,'logsaw','cuts skids'],[18,'fire','whittles'],[21,'leanto']],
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
   day:[[6,'logbarrels','checks pork'],[10,'logbarrels','sorts tack'],[12,'logbarrels','mends traces'],[15,'woodpile','piles brush'],[18,'fire','sings'],[21,'leanto']],
   home:'bigtent',
   lines:{
    hello:['Swampers clear every stub and boulder off the skidway so the teamster takes all the glory!','Watch your step by the cook-fly; kick dirt in Sammy’s buried bean pot and he turns murderous.','Raced a birch log down the north slope in February and beat it by three yards. Only lost one boot-heel.'],
    again:['Got any tobacco or fresh news from Veilwater? Big Dan only lets us into town when the ice breaks.','Oskari spoke nine whole words at breakfast today; we figured it must be his birthday.'],
    evening:['I keep the evening yarn going till Big Dan throws a pine knot at my shins and tells us to turn in.'],
    rain:['Nothing wets a man faster than brushing wet spruce boughs with your shoulders all morning.'],
    winter:['My wool mitts froze into two solid lobster claws after a January thaw. Had to thaw them over Sammy’s stove.'],
    known:['Pull up a stump! Any bushman who knows these back roads is welcome at the Cutters’ fire.'],
    trouble:['Snapped two links off our best skidding chain hauling out a forty-inch butt log.','Mice ate straight through my Sunday socks inside the big tent.'],
    about:['There is a fine cedar shaving-horse left standing half a mile up the tote-road where old fence-makers used to split rails.','Down south past Veilwater sits Granite Bench; those quarrymen swing heavier hammers than we do, God bless them.']
   }},
  {id:'sammy',name:'Sammy Tremblay',sex:'m',age:17,craft:'cookee',looks:'flour-dusted apron, horn bugle at hip, bright energetic eyes',temper:'lively',
   day:[[5,'fire','boils beans'],[9,'fire','bakes biscuits'],[12,'fire','dishes stew'],[15,'logbarrels','slices salt pork'],[18,'fire','brews tea'],[21,'leanto']],
   home:'leanto',
   trade:{sells:{bannock:4,peasoup:3,sprucebeer:2},buys:{meat:4,berries:4,wood:4}},
   lines:{
    hello:['Hands off the tins till the horn blows! Oh, a traveler? Then you are welcome to buy hot bannock.','I feed five shantymen over an open birch pit and have not scorched the pea soup since Tuesday.','When I save forty dollars I am buying a proper sheet-iron stove and opening a cook-shack on the river.'],
    again:['Fresh split-pea soup with salt pork bubbling in the kettle right now if you are hungry!','Do not let Pat tell you I put sawdust in the gingerbread. That was ginger root!'],
    evening:['Once the tin plates are scoured with sand and ash, I finally get ten minutes to sit down and eat my own supper.'],
    rain:['Trying to bake raised biscuits under a canvas fly in a gale teaches a boy fast footwork.'],
    winter:['In January the molasses barrel turns thick as tar and you have to slice it with a butter knife.'],
    known:['Here, friend, take the crisp corner piece off the bannock pan!'],
    trouble:['A bold raccoon figured out how to lift the stone off my dried-apple bucket last night.','Running low on fresh venison or grouse; the crew is starting to glare at the salt-pork barrel.'],
    about:['Old Pierre’s farm down the Thornweir road makes the best maple sugar west of Veilwater.','Sometimes a peddler’s tin cart rattles past the south junction selling brass ladles and cinnamon drops.']
   }}
 ]
}

const ballastNavvies = {
 id:'ballast-navvies',size:'camp',kind:'Railway navvy camp',on:'bush',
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
  {type:'sawhorse',x:-5,z:7,a:.3},
  {type:'barrels',x:-8,z:1,a:.2},
  {id:'navvycrates',type:'crates',x:6,z:3,a:-.2},
  {id:'woodpile',type:'woodpile',x:8,z:-1,a:.3},
  {id:'navvybench',type:'bench',x:-2,z:1,a:0},
  {type:'lantern',x:0,z:-2,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'navvy-bread-tin',x:2,z:4,y:.5,label:'Open the warm tin beside the stone oven',text:'Wrapped in a clean cotton cloth sit two crusty hearth loaves and a spare iron wedge.',give:{bannock:2,wedge:1}}
 ],
 people:[
  {id:'pietro',name:'Pietro Bellini',sex:'m',age:36,craft:'stone-oven baker & navvy',looks:'flour on dark moustache, corduroy cap, warm lively hands',temper:'warm',
   day:[[5,'oven','fires stone dome'],[9,'oven','bakes loaves'],[12,'oven','pulls crusty bread'],[15,'navvycrates','checks flour'],[18,'fire','shares wine'],[21,'tent1']],
   home:'tent1',
   trade:{sells:{bannock:5,stew:3,oil:2},buys:{grain:5,meat:4,berries:3}},
   lines:{
    hello:['Smell that? Real wheat crust baked on hot granite stone, forty miles from the nearest locomotive!','Railway bosses forgot our cook-car on this test grade, so I built an Italian bread-oven from shield rock.','Sit by the hearth, friend. Anyone who walks this far into the northwest bush deserves warm bread.'],
    again:['Enzo and Mikkel argue blasting all day, then go dead silent when I pull fresh loaves from the ash.','Bring flour or grain anytime and I will trade you hot bread straight off the paddle.'],
    evening:['We rake out the birch coals at dusk and roast salt beef and wild onions inside the warm stone mouth.'],
    rain:['Good clay chinking keeps the oven dry inside even in a cloudburst. Better roof than our tents!'],
    winter:['In snow you cannot dig ballast, so we pile dry birch four cords high and bake for every trapper who passes on snowshoes.'],
    known:['Welcome back, friend! Wait two minutes and the second batch comes out golden brown.'],
    trouble:['That granite knob on the north stake-line ate four steel drill points before we cracked a yard of grade.','Our freight wagon from Sudbury got stuck in the spring thaw and left us short on lamp oil.'],
    about:['Seppo’s Finnish prospectors camp two miles southeast of here; they smell our bread on a northwest wind and come running with nickel ore to trade.','Way down south at Finnish Choir Stage our friends stacked fieldstones so their singing carries across the spruce hollow.']
   }},
  {id:'enzo',name:'Enzo Conti',sex:'m',age:25,trade:'drill runner',looks:'dusty wool scarf, sledgehammer over shoulder, bright dark eyes',temper:'boisterous',
   day:[[6,'cart','loads ballast'],[9,'cart','shovels stone'],[12,'cart','oils axle'],[15,'oven','stacks wood'],[18,'navvybench','sings'],[21,'tent1']],
   home:'tent1',
   lines:{
    hello:['Boom goes the powder, clink goes the bar, and one more foot of granite yields to the railway!','Pietro says my singing scares the moose away. Good! More blueberries for us!','You ever swing an eight-pound hammer all morning on hard pink gneiss? Builds arms like oak stumps.'],
    again:['Watch the wheel-barrow by the cart; I cracked the left spoke hauling wet trap-rock.','Tell me the truth: is Pietro’s stone-oven bread better than anything in Veilwater? Of course it is!'],
    evening:['After supper we play scopa on an upturned dynamite crate by lantern light.'],
    rain:['Wet rock makes the drill steel stick in the bore-hole. Nasty work.'],
    winter:['When frost locks the ground solid we pack our drills and head south to the rail yards until April.'],
    known:['Ah, our road-friend returns! Pull up a crate and share our wine-water and bread!'],
    trouble:['I tore the sole clean off my left hobnail boot kicking a jammed crowbar loose.','Blackflies up here must be cousins to the hornets back in Calabria.'],
    about:['Mikkel hardly talks while working, yet he spots a natural rock seam ten seconds before anyone else lifts a sledge.','If you head south toward the lake, Amateewakea Depot has dry boats and strong rope.']
   }},
  {id:'mikkel',name:'Mikkel Laine',sex:'m',age:42,trade:'rock blaster',looks:'heavy canvas mittens, neat iron-grey hair, steady squinting eyes',temper:'measured',
   day:[[6,'navvycrates','sorts drills'],[9,'navvycrates','checks powder'],[12,'navvycrates','sharpens picks'],[15,'cart','levels grade'],[18,'fire','smokes'],[21,'tent2']],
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
   day:[[6,'fire','boils coffee'],[9,'navvybench','fits handles'],[12,'navvybench','eats bread'],[15,'navvybench','hones wedges'],[18,'fire','whittles'],[21,'tent2']],
   home:'tent2',
   lines:{
    hello:['Stumps out, boulders rolled, ties stacked neat! By the time surveyors finish, we will have a highway!','I taught Pietro three Finnish words; he taught me to knead dough without gluing my elbows. Fair trade!','Watch the burnt jackpine snags north of camp; wind brings them down without warning.'],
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
 id:'pickerel-shoal-camp',size:'camp',kind:'Fishing island camp',on:'island',
 name:'Pickerel Shoal Camp',x:-26315,z:1886,yaw:3.53,r:16,
 text:'A breezy West Bay fishing island lined with cedar net-reels, salted fish barrels, and tarred rowboats pulled up on pale granite slabs.',
 buildings:[
  {id:'leanto',type:'leanto',x:-3,z:-4,a:.1,name:'Salting Shelter',paint:0x6b5c49,seed:80},
  {id:'tent',type:'tent',x:5,z:-4,a:-.25,name:'Fishers’ Tent',paint:0x8c816d,seed:81}
 ],
 props:[
  {id:'nets',type:'nets',x:-6,z:4,a:.65},
  {id:'rack',type:'fishrack',x:5,z:3,a:-.2},
  {id:'boat',type:'rowboat',x:0,z:11,a:.15},
  {id:'fire',type:'fire',x:0,z:2,a:0},
  {type:'barrels',x:-4,z:1,a:0},
  {type:'crates',x:4,z:0,a:.2},
  {type:'bench',x:-4,z:7,a:.2},
  {type:'crates',x:4,z:7,a:-.25},
  {type:'lantern',x:1,z:0,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'pickerel-keg',x:-4,z:2,y:.6,label:'Lift the loose lid on the brine keg',text:'Packed cleanly on birch bark inside lie two smoked whitefish fillets and a fresh coil of fishing twine.',give:{whitefish:2,fish:2}}
 ],
 people:[
  {id:'angus',name:'Angus MacLeod',sex:'m',age:52,craft:'net captain',looks:'tarred oilskin trousers, silver beard, weathered salt-squint',temper:'crusty',
   day:[[5,'boat','lifts gillnets'],[9,'nets','picks pickerel'],[12,'nets','mends corks'],[15,'boat','bails skiff'],[18,'fire','fries fish'],[21,'leanto']],
   home:'tent',
   trade:{sells:{whitefish:4,fish:6,spitfish:3,chowder:2},buys:{wood:4,bannock:3,oil:3,cloth:2}},
   lines:{
    hello:['Mind the drying gill-nets; a boot spur tears thirty minutes of honest knotting in half a second.','Best pickerel and sturgeon shoal on the west side of Lake Nipissing lies forty fathoms off our lee rocks.','We salt whitefish in hardwood barrels and ship them straight to Thornweir before the ice-house runs warm.'],
    again:['Want fresh lake whitefish or a bowl of hot chowder? Caught off the shoal at sunrise.','West wind chops nasty between here and Red-Rock; wait for sunset calm if you paddle light.'],
    evening:['I sit by the net-reel at sunset tying lead sinkers while the gulls fight over fish heads on the flat rock.'],
    rain:['Fish do not care a fig about rain, and neither does good linseed oilskin.'],
    winter:['We haul our shanty sled out across the frozen bay and set nets right under three feet of blue ice.'],
    known:['Good work driving off those unlit skiff rats west of Red-Rock. They cut two of my buoy lines last week too.'],
    trouble:['Sturgeon six feet long rolled straight through my best linen gill-net at dawn and took forty meshes with him.','Running low on dry white-oak barrel hoops since the cooper at Veilwater raised his price.'],
    about:['Rory MacDougall over on Red-Rock Island trades us salt pork for smoked sturgeon every Friday.','The ice-cutters over on the inner shore north of here store winter blocks we buy in July to keep our fish firm.']
   }},
  {id:'rejean',name:'Réjean Gagné',sex:'m',age:30,trade:'boatman & salter',looks:'rolled wool sleeves, broad wooden salting scoop, lively eyes',temper:'brisk',
   day:[[6,'rack','fillets catch'],[9,'rack','salts fish'],[12,'rack','tends smoke'],[15,'nets','knots twine'],[18,'rack','packs crates'],[21,'leanto']],
   home:'tent',
   lines:{
    hello:['Salt first, split flat, pack tight, head the cask before noon! Keeps whitefish sweet all summer.','Never buy fish from a man who hides his barrels in the sun. Ours stay under cedar shade and wet burlap.','We pulled a forty-pound sturgeon off the south drop-off Tuesday; took both of us and an oar to boat him!'],
    again:['Step careful around the smoking rack unless you want your coat smelling like alder smoke for a week.','Got any fresh bannock or sugar? Living on fish chowder makes a man dream of pie.'],
    evening:['I saw a quick reel on my tin fiddle after supper while Boyd argues with the loons.'],
    rain:['Rain keeps the flies off the fish rack, which is the one mercy it brings.'],
    winter:['Winter ice fishing pays double, though your knuckles crack open hauling wet twine at ten below.'],
    known:['Glad to see a straight shooter stepping ashore. Grab a smoked whitefish for the boat!'],
    trouble:['A bold mink swam out from the mainland shore and stole three dressed pickerel right off my salting plank.','One of our tarred skiffs sprung a garboard seam bumping a sunken timber crib south-southwest of here.'],
    about:['Look south-southwest across the water toward Submerged Crib Isle; old boom-men built a timber pier there twenty years ago and the ice pushed half of it under.','You can hear the quarry bells from Granite Bench carrying right across the water on a still foggy morning.']
   }},
  {id:'boyd',name:'Boyd Henderson',sex:'m',age:22,trade:'net mender',looks:'bone netting shuttle behind ear, freckles, torn straw hat',temper:'chatty',
   day:[[6,'fire','brews tea'],[9,'boat','scales boat'],[12,'fire','cooks chowder'],[15,'rack','turns fillets'],[18,'boat','checks mooring'],[21,'tent']],
   home:'leanto',
   lines:{
    hello:['Watch a bone shuttle fly once your fingers learn the knot! Half a mile of net mended by supper.','Angus says if I drop one more cork float overboard he is tying me to the anchor stone as a channel buoy.','See that osprey nest across the channel? That bird fishes better than all three of us combined.'],
    again:['Want to buy fresh pickerel? Or swap news from Thornweir? We have not seen a newspaper in three weeks.','Do not sit on the tarred float bucket; Réjean sat on it Sunday and left half his trousers behind.'],
    evening:['I keep the birch smudge burning low so the mosquitoes stay out on the water where they belong.'],
    rain:['Mending dry nets under the cedar lean-to while rain hammers the lake keeps a man dry and cheery.'],
    winter:['Last January I hooked a twelve-pound lake trout through an eight-inch ice hole and nearly lost my mittens pulling him out.'],
    known:['Hey! Heard you sorted out those claim jumpers for Pekka Salonen! Good riddance to them.'],
    trouble:['Out of clean linen repair twine; had to unravel an old flour sack to patch the trap-net pocket.','My rowlock pin dropped straight through ten feet of clear water onto a granite ledge just out of arm’s reach.'],
    about:['If you sail east past Heron Shelf you will hit the Thornweir road landings in no time.','Nigel over on Red-Rock Island tried rowing our flat-bottomed skiff once and spun in circles for twenty minutes shouting about rudder trim.']
   }}
 ]
}

const wagonFamilyCamp = {
 id:'wagon-family-camp',size:'camp',kind:'Homesteader wagon camp',on:'road',
 name:'McBride’s Wagon Camp',x:-24738,z:-920,yaw:-2.79,r:16,
 text:'A homesteading family’s canvas-covered wagon jacked up on cedar blocks beside the west tote-road, with a cracked rear wheel rim, two grazing horses, and a tidy cooking fire.',
 buildings:[
  {id:'tent',type:'tent',x:-4,z:-4,a:.15,name:'Family Tent',paint:0x9c8f78,seed:82},
  {id:'leanto',type:'leanto',x:5,z:-4,a:-.25,name:'Wagon Fly',paint:0x7d6b52,seed:83}
 ],
 props:[
  {id:'wagon',type:'cart',x:0,z:3,a:.25},
  {id:'fire',type:'fire',x:-5,z:3,a:0},
  {id:'campcrates',type:'crates',x:5,z:2,a:-.1},
  {id:'campbarrels',type:'barrels',x:6,z:-1,a:0},
  {type:'trough',x:-9,z:8,a:.2},
  {type:'woodpile',x:-7,z:-1,a:.4},
  {type:'lantern',x:1,z:0,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 beasts:[{kind:'horse',x:-9,z:7,n:2},{kind:'dog',x:2,z:4,n:1}],
 people:[
  {id:'thomas',name:'Thomas McBride',sex:'m',age:38,trade:'homesteader',looks:'rolled gingham shirt, spoke-shave in hand, tired determined eyes',temper:'steadfast',
   day:[[6,'wagon','checks spokes'],[9,'wagon','jacks axle'],[12,'wagon','fits iron tire'],[15,'campbarrels','greases hub'],[18,'fire','rests'],[21,'leanto']],
   home:'tent',
   lines:{
    hello:['Mind the propped axle. Hit a frost-heaved rock east of here and split our rear wheel felloe clean through.','Packed our whole farm from Renfrew bound for Noelville clay. Not quitting four days short of home.','Our two mares are calm as sheep, long as Toby keeps them out of the wild clover.'],
    again:['Got spare wood or stout pegs? Give me sound timber and I will dress a new felloe arc in an hour.','Marta says if we sit by this road one more day she is planting turnips in the wheel ruts.'],
    evening:['Once the children are tucked under the quilts I smoke a pipe by the wagon tongue and listen to the frogs down in the creek.'],
    rain:['Wet clay turns every rut into a trap, so mending the wheel right here on high ground is the smart play.'],
    winter:['God willing, we will have tight cedar walls and a stone chimney built on our Noelville lot long before first snow.'],
    known:['You saved our whole move, friend! That wheel rolls truer now than the day it left Renfrew.'],
    trouble:['Split two oak wheel felloes and sheared the pegs on a frost-heaved rock east along the road.','Only brought one spare wheel-wright auger and the tip chipped on a hidden nail.'],
    about:['Folks coming up from Veilwater say there is a half-finished church down the road called St. Roch’s Folly with walls twice as wide as its congregation.','Just west of us sits a big boulder somebody painted like a pocket watch stuck at quarter past four. Made the children laugh all morning.']
   }},
  {id:'marta',name:'Marta McBride',sex:'f',age:35,craft:'homesteader',looks:'blue calico apron, braided brown hair, calm resourceful gaze',temper:'warm',
   day:[[6,'fire','boils oats'],[9,'fire','mends linen'],[12,'fire','stirs stew'],[15,'campcrates','packs jars'],[18,'fire','serves supper'],[21,'tent']],
   home:'tent',
   trade:{sells:{bannock:3,salve:2,oatcakes:3},buys:{wood:4,peg:3,berries:4}},
   lines:{
    hello:['Warm yourself by the kettle. Being stuck on the road is no excuse to forget good hospitality.','Between my iron stove, seed potatoes, and Clara’s flower jars, this wagon weighs half a mountain.','Thomas hates asking anyone for a hand, though he cannot conjure seasoned oak and pegs out of spruce scrub.'],
    again:['Try a warm oatcake off the griddle; they travel better than bread in a saddlebag.','Keep an eye on our spotted hound Shep if you open your pack; he has a nose for smoked bacon.'],
    evening:['I hear the children’s spelling lessons by lantern light so the road does not turn them completely wild.'],
    rain:['Two layers of waxed canvas keep the bedding dry, even if the smoke blows sideways under the fly.'],
    winter:['We packed twelve jars of raspberry jam and six quilts specifically for our first northern winter.'],
    known:['Bless your good hands! Thomas is already hitching the traces. Take this salve and bannock for the road.'],
    trouble:['Broken wheel means we burned through four days of flour sitting still beside the ditch.','Toby went hunting the painted pocket-watch boulder and returned coated head to toe in pine pitch.'],
    about:['If you pass Veilwater, tell the storekeeper Mrs. McBride will be back in autumn to trade butter for coal oil.','A kind peddler stopped by yesterday morning and gave Clara a shiny tin whistle just to stop her fretting over the wagon.']
   }},
  {id:'clara',name:'Clara McBride',sex:'f',age:11,trade:'homesteader’s daughter',looks:'straw bonnet, tin whistle on a ribbon, curious bright eyes',temper:'bright',
   day:[[7,'campcrates','sorts books'],[10,'campcrates','sketches pines'],[12,'campcrates','studies map'],[15,'campbarrels','waters team'],[18,'fire','reads aloud'],[21,'tent']],
   home:'tent',
   lines:{
    hello:['A tin-peddler gave me a real whistle! Blow it twice and our dog Shep sits right up and begs!','See that boulder painted like a pocket watch? Papa says loggers painted it so nobody works past 4:15.','Pressing wild bunchberry leaves in my schoolbook to remember every camp from Renfrew to Noelville.'],
    again:['Are you going to help Papa fix our wagon wheel? Once it rolls again I get to ride up high on the seat box!','Toby says a red squirrel lives in a miniature log cabin down the Thornweir road. I want to see it!'],
    evening:['At sunset the whippoorwills start calling right behind our tent and count all the way to fifty without breathing.'],
    rain:['Rain sounds like a hundred tin spoons tapping on our canvas wagon tilt.'],
    winter:['Mama promised when we finish our new cabin I get my own shelf by the loft window.'],
    known:['Hooray! The wheel spins smooth without wobbling once! Thank you, thank you!'],
    trouble:['My arithmetic slate cracked in half when the wagon dropped into that frost rut.','Toby hid my ribbon inside the oats barrel and the mare nearly ate it.'],
    about:['Down at St. Roch’s Folly a nice lady named Eugénie let me peek through the big stone doorway while her husband argued about bells.','There is a cold spring piped into a hollow cedar trough further west where our horses drank three buckets dry.']
   }},
  {id:'toby',name:'Toby McBride',sex:'m',age:8,trade:'homesteader’s son',looks:'knickerbockers patched at both knees, slingshot in pocket, huge grin',temper:'mischievous',
   day:[[7,'campbarrels','feeds mares'],[10,'campbarrels','gathers kindling'],[12,'campbarrels','plays with pup'],[15,'wagon','hands wedges'],[18,'fire','roasts apples'],[21,'leanto']],
   home:'tent',
   lines:{
    hello:['Bet I can skip a stone six times! Well, once we hit water. Right now I am pelting that stump.','Our hound Shep chased a fat woodchuck under the wagon axle and got mud all over Papa’s good saw!','Have you ever seen a bear? Papa says if I wander off into the cedar bush a bear will trade me for two turnips.'],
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
   offer:'Hit a buried granite frost-knob on the tote-road and split our rear wagon wheel clean through the felloe. Bring me three pieces of seasoned wood and two stout pegs and help me set the rim tight so my family can roll on to Noëlville.',
   ask:'Mend the McBrides’ broken wagon wheel',
   steps:[
    {do:'mend',at:'wagon-family-camp',x:0,z:3,good:{wood:3,peg:2},label:'Fit the new felloe and drive the pegs',text:'You brace the wagon axle, fit the shaped oak arc onto the spokes, and drive the cedar locking pegs flush while Thomas tightens the iron tire.',log:'Mended the McBride family’s broken wagon wheel.'}
   ],
   reward:{gold:18,bannock:2,salve:1},after:'The McBrides’ rear wheel spins true again, and Thomas is hitching the mares for Noëlville.'}
 ]
}

const hollowRockFugitive = {
 id:'hollow-rock-fugitive',size:'camp',kind:'Bush hideout',on:'bush',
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
  {id:'stash',type:'crates',x:5,z:-1,a:.3},
  {type:'lantern',x:1,z:0,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'hidden-tin',x:6,z:1,y:.4,label:'Reach beneath the overturned rowboat’s seat',text:'Wrapped in oilcloth under the thwart sit a dried slab of pemmican and a spare tin of gunpowder.',give:{pemmican:1,powder:2}}
 ],
 people:[
  {id:'benoit',name:'Benoît Vachon',sex:'m',age:31,trade:'runaway camp-hand',looks:'torn mackinaw jacket, three-week beard, darting watchful eyes',temper:'wary',
   day:[[6,'fire','boils bark tea'],[10,'boat','checks trail'],[13,'fire','roasts hare'],[15,'stash','mends boots'],[19,'fire','banks coals'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Hold it! Hands where I can see them! Tell the company bailiff his crooked ledger can burn in hell!','They promised twelve dollars a month and billed me fourteen for mouldy beans. So I walked out in my own boots.','Keep your voice down; sound carries clear across that dark pond behind my ridge.'],
    again:['Anybody follow you through the swamp? I burn dry tamarack so no smoke plume gives me away.','I am no bandit. Just a man waiting till spring thaw lets me slip west toward the French River.'],
    evening:['I bank my embers flat under flat rock before full dark so no lantern or glow shows through the pines.'],
    rain:['An overturned rowboat with pine boughs piled along the gunwale keeps a man drier than half the bunkhouses I slept in.'],
    winter:['If I have to winter out here I will dig into the granite bank and live on snared snowshoe hares.'],
    known:['You kept my hideout quiet and spoke fair. I will not forget that kindness, stranger.'],
    trouble:['Every time a twig snaps behind the pond I expect to see company constables with debt warrants.','Before I left Granite Bench I saw a crooked buyer pay to spoil Fraser’s stone mark and deaden his bell.'],
    about:['My cousin works with the canoe guides down at Shanty Bay shore; he drops flour by the big flat stone when nobody is watching.','Do not trust company clerks who smile while adding up your winter outfit bill. Check every figure twice.']
   }}
 ]
}

const portageGuideCamp = {
 id:'portage-guide-camp',size:'camp',kind:'Canoe guides’ camp',on:'shore',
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
  {id:'guidebench',type:'bench',x:4,z:2,a:-.2}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'portage-pitch',x:-5,z:0,y:.5,label:'Open the guides’ canoe-patch tin',text:'Inside a dented syrup pail sit two cakes of pine spruce-gum and a square of oiled patching cloth.',give:{gum:2,cloth:1}}
 ],
 people:[
  {id:'alcide',name:'Alcide Desrosiers',sex:'m',age:43,craft:'head canoe guide',looks:'woven red voyageur sash, broad leather tumpline, steady dark eyes',temper:'confident',
   day:[[6,'canoe1','checks seams'],[9,'packs','lashes freight'],[13,'fire','eats pemmican'],[15,'canoe1','paddles bay'],[19,'fire','melts gum'],[22,'leanto']],
   home:'leanto',
   trade:{sells:{pemmican:3,gum:3,cloth:2,grease:2},buys:{food:4,bannock:3,furs:3,oil:2}},
   lines:{
    hello:['Ninety pounds on the tumpline and forty of canoe overhead, and we still reach French River by supper!','Shanty Bay is the freight door to Georgian Bay. Steamers stop at Big Cut; canoes go everywhere else.','Watch your step on the smooth wet shore slab; carry a dry cedar pole if you are wading a launch.'],
    again:['Need spruce gum to seal a split seam, or dry pemmican for a bush crossing? Right here.','We run dispatches and freight south whenever the wind pins the sailboats in West Bay.'],
    evening:['I melt fresh pine resin with tallow over the embers every night so our hulls stay tight as drums.'],
    rain:['A tipped birchbark canoe makes a finer rain shelter than any tent, and takes three seconds to pitch.'],
    winter:['When the bays lock solid we haul freight down the river ice on narrow ash toboggans pulled by huskies.'],
    known:['Good paddles to you, comrade. Any waterman who knows these narrows is welcome by our fire.'],
    trouble:['High water washed out our lower portage skid-logs at the rocky carry south of here.','Spotted an old copper tube wired to a cedar on the islet northeast of here; never stopped to open it.'],
    about:['My brother Félix is up on Ochre Ledge minding a Toronto painter who stares at sunsets like they owe him money.','Two miles northeast along the Big Cut shore stands the old deadman timber where the first hand-ferry tied its cable thirty years back.']
   }},
  {id:'gaston',name:'Gaston Desrosiers',sex:'m',age:37,trade:'bowman & packer',looks:'beaded moccasins, bright yellow kerchief, quick nimble stance',temper:'spirited',
   day:[[6,'canoe2','patches bark'],[10,'packs','cinches tumplines'],[12,'guidebench','eats pemmican'],[15,'canoe2','seals seams'],[18,'fire','tells stories'],[21,'leanto']],
   home:'leanto',
   lines:{
    hello:['Bowman reads the white water and picks the slot between boulders; sternman takes all the credit at the tavern!','Beat a steam launch to Chanter Reach in a headwind last month by cutting inside the reefs.','Keep your pack balanced low in the belly of the canoe, never perched on the thwarts.'],
    again:['Paddle out to the small islet in Shanty Bay, watch the sunken boulder off its southwest point.','Fresh boiled spruce tea in the billy-can if you want to rinse lake fog out of your throat.'],
    evening:['I carve spare ash paddles by the coals whenever the lake lays flat after dusk.'],
    rain:['Wet ash handle gives blisters twice as fast unless you rub a touch of mutton tallow into the grain.'],
    winter:['Nothing faster than running a crusted river trail at dawn when the snow sings under your moccasins.'],
    known:['Smooth water ahead, friend! Give us a hail if you spot us out on Big Cut.'],
    trouble:['A snapping turtle big as a wash-tub bit clean through my stringer and swam off with two fine bass.','Cousin Benoît fell crossways with a company clerk and went to ground in the bush hills west of here.'],
    about:['Out on the Shanty Bay islet sits the end of an old 1889 canoe-wager trail; old-timers used to race from Amateewakea all the way down here for thirty gold crowns.','Ovide Lavoie at Chanter Reach runs the tightest boat landing on West Arm.']
   }}
 ]
}

const hemlockPeelers = {
 id:'hemlock-peelers',size:'camp',kind:'Bark-peelers’ camp',on:'bush',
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
  {id:'peelcrates',type:'crates',x:3,z:-1,a:.2},
  {id:'peelbench',type:'bench',x:-2,z:4,a:0},
  {type:'lantern',x:1,z:0,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'hemlock-bundle',x:-6,z:4,y:.5,label:'Lift the bound tannin-bark bundle',text:'Tied neatly with basswood strips sit seasoned hemlock bark and a flask of tannin-boiled leather oil.',give:{hemlock:3,grease:1}}
 ],
 people:[
  {id:'irving',name:'Irving McAllister',sex:'m',age:49,craft:'bark-peeling boss',looks:'tannin-stained red-brown hands, iron peeling spud, bushy brows',temper:'gruff',
   day:[[6,'bark','checks cure'],[9,'horse','strips logs'],[13,'fire','eats pork'],[15,'bark','stacks cords'],[19,'fire','tallies cords'],[22,'tent']],
   home:'tent',
   trade:{sells:{hemlock:5,wood:4,leather:2},buys:{bannock:3,meat:4,tools:2,salve:2}},
   lines:{
    hello:['Smell fresh hemlock sap? May to July bark pops off clean as a peel; come August it sticks like glue.','Every boot sole from Toronto to Montreal tans in hemlock bark. Pine gets the songs; we keep shoes whole.','Stack the bark flesh-side down so a shower runs off the rough rind instead of washing the tannin out.'],
    again:['Got leather salve or bannock? Tannin stains your hands mahogany brown and cracks skin right quick.','Sixteen cords stacked dry; come winter the sled teams haul every slab out to the rail spur.'],
    evening:['Hemlock bark coals burn dull red and steady all night without throwing sparks onto the canvas.'],
    rain:['A warm spring drizzle keeps the sap running loose under the rind, long as you cover the cured stacks.'],
    winter:['In January we come back with broad sleds and iron chains to haul out every cord we peeled in June.'],
    known:['Good to see a visitor who respects honest bush work. Need hemlock or dry leather, just ask.'],
    trouble:['Three young bears keep knocking over our outer bark ricks hunting fat white grubs underneath.','Delbert left his iron spud by a felled log and either a thief took it or a porcupine ate the handle.'],
    about:['There is a quiet canoe-building bed west of here beside a small beaver pond where old-timers bent white cedar ribs.','East of us along the north bush road sits Big Dan’s logging crew; they take our peeled trunks for pulpwood come winter.']
   }},
  {id:'delbert',name:'Delbert Squires',sex:'m',age:29,trade:'bark spudder',looks:'pitch-blackened canvas trousers, broad grin, red bandanna',temper:'upbeat',
   day:[[6,'bark','spuds bark'],[10,'peelbench','hones spud'],[12,'peelbench','eats'],[15,'bark','stacks slabs'],[18,'fire','rests'],[21,'leanto']],
   home:'tent',
   lines:{
    hello:['Ring the hemlock every four feet, slit the side, slide the spud in, and peel the jacket in one sheet!','Once you get sticky hemlock pitch on your sleeves you can pick up an apple without closing your fingers.','Watch the wet peeled trunks in the woods behind us; a bare wet hemlock log is slicker than greased ice.'],
    again:['Care for a slab of fried salt pork? Irving guards the molasses jug like a banker, though.','If you step on a loose piece of curled bark, keep your balance or you will ski thirty feet downhill!'],
    evening:['I twang my iron jaw-harp beside the pit till Raymond threatens to hide it inside a hollow cedar.'],
    rain:['Rain makes the stripped white trunks shine like peeled bones all through the dark bush.'],
    winter:['Once peeling season ends in August I hire on for the autumn harvest down near Veilwater.'],
    known:['Safe footing through the blowdowns, friend!'],
    trouble:['Slipped off a peeled log yesterday and landed square in a patch of wild prickly brambles.','My whetstone broke in two right when the spud edge got nicked on a flint pebble.'],
    about:['Head two miles north-northeast past the ridges and you will find warm sun-baked granite ledges where an old herbalist used to dry yarrow and juniper.','Way north up on the high rock bluff somebody drove forged iron climbing rungs straight into the cliff for fire-spotting.']
   }},
  {id:'raymond',name:'Raymond Côté',sex:'m',age:35,trade:'cord stacker',looks:'thick leather gauntlets, quiet smile, cedar twig behind ear',temper:'steady',
   day:[[6,'horse','curries mare'],[10,'peelcrates','bundles bark'],[12,'peelcrates','loads packs'],[15,'horse','waters team'],[18,'fire','plays jawharp'],[21,'leanto']],
   home:'leanto',
   lines:{
    hello:['Any fool can peel bark; stacking four-foot ricks so wind dries them without rot takes real eye.','We peel clean and leave good brush piles for snowshoe hares. Come winter the trappers thank us.','Sit by the fire if your boots are damp; there is plenty of dry tamarack split beside the tent.'],
    again:['Tannin water dyes white shirts rusty brown on contact, so wear your oldest rags in a bark camp.','Skip puddles under fresh bark stacks unless you want your tongue puckered shut till Tuesday.'],
    evening:['Nice quiet bush once the wind drops through the hemlock boughs at sunset.'],
    rain:['I lay wide overlapping slabs across the top of every rick like roof shingles before the first drops hit.'],
    winter:['Cold air snaps dry hemlock bark crisp as soda crackers when we toss it onto the sleigh racks.'],
    known:['Glad you dropped by. Take a pinch of cured hemlock if you brew trail medicine.'],
    trouble:['A stubborn porcupine keeps gnawing the salt sweat right off our stacked leather gauntlets.','We are low on good stout canvas to patch the rain-fly over the drying rack.'],
    about:['If you swing two miles southwest toward Vermilion Creek you will hear Martha’s circular sawmill whining through pine bolts.','Old herbalists swear boiled hemlock bark stops a fresh cut bleeding faster than anything in an apothecary shop.']
   }}
 ]
}

const beaverMeadowBees = {
 id:'beaver-meadow-bees',size:'camp',kind:'Beekeeper’s camp',on:'bush',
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
  {id:'beebench',type:'bench',x:1,z:4,a:0},
  {type:'lantern',x:-1,z:0,a:0}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'beeswax-cake',x:-6,z:2,y:.5,label:'Inspect the waxed honey crate',text:'Inside a neat cedar box sit a jar of pale fireweed honey and a fresh tin of beeswax salve.',give:{sugar:2,salve:1}}
 ],
 people:[
  {id:'ezra',name:'Ezra Pettigrew',sex:'m',age:58,craft:'wandering beekeeper',looks:'rolled netting veil around straw hat, tin smoker, calm unhurried hands',temper:'gentle',
   day:[[6,'hives','checks flights'],[9,'hives','puffs smoker'],[13,'fire','eats bread'],[15,'hives','lifts frames'],[19,'fire','renders wax'],[22,'tent']],
   home:'tent',
   trade:{sells:{sugar:5,salve:3,cordial:2},buys:{wood:4,cloth:3,berries:3,bannock:3}},
   lines:{
    hello:['Walk slow and never swat! My Italian bees are gentle as kittens when you move like a tree, not a bear.','Every bush burn blooms shoulder-high in fireweed three summers later, making Canada’s palest honey.','When bloom fades we screen the hives at midnight, hitch the sledge, and follow clover ten miles north.'],
    again:['Want a jar of pale fireweed honey or fresh beeswax salve for cracked hands? Best medicine in the bush.','Watch the flight-boards at dawn; you can read which ridge is blooming by the line they fly home.'],
    evening:['Once the bees tuck in at dusk I render yellow wax over slow coals and listen to the hives hum like a small pipe organ.'],
    rain:['Bees stay indoors in rain and grow slightly cross if you lift their lids uninvited. Smart creatures.'],
    winter:['In November I haul all six hives into a dry cedar cellar near Noelville and pack them round with oat chaff till April.'],
    known:['Blessings on a quiet guest! Take a taste of fireweed honey on your biscuit.'],
    trouble:['A black bear tried tipping my blue hive at dawn till Gord banged wash-pans and chased him off.','My tin bellows-smoker sprung a leather leak and needs a fresh strip of moosehide.'],
    about:['If you walk north-northeast toward the creek, there is an old beaver dam somebody topped with flat cedar poles so travelers cross dry.','Bouchard’s homestead north of here buys two stone jugs of my fireweed honey every autumn for Marguerite’s cider cakes.']
   }},
  {id:'gord',name:'Gord Pettigrew',sex:'m',age:19,trade:'beekeeper’s nephew',looks:'swollen ear lobe, broad straw hat, cheerful grin',temper:'good-natured',
   day:[[6,'sledge','checks crates'],[10,'hives','smokes frames'],[12,'beebench','eats bread'],[15,'sledge','packs honey'],[18,'fire','rests'],[21,'tent']],
   home:'tent',
   lines:{
    hello:['Only two stings this week, my personal best! Uncle says once you stop flinching, bees ignore you.','I painted every hive a bright colour so bees spot their own porch flying home loaded with pollen!','Grab a seat by the fire, just stay clear of the flight lane right in front of the painted hives.'],
    again:['Uncle says fireweed honey fetches double buckwheat price in Sudbury and tastes like summer sun.','Ever try hot bannock dipped straight into warm honeycomb? Makes you forgive every blackfly in Nipissing.'],
    evening:['I keep the evening smudge-fire fed with dry punkwood so the bees stay sleepy and the mosquitoes stay gone.'],
    rain:['Good rain day gives me time to nail spare pine brood-frames and paint the sledge runners.'],
    winter:['In winter I go back to high school in Sturgeon Falls and brag to everybody about chasing bears off bee hives with a frying pan.'],
    known:['Hey there! Come back when the goldenrod blooms and we will have amber honey too!'],
    trouble:['Dropped a full honey frame in the ferns yesterday and spent twenty minutes picking ants off it.','Need two fresh iron bolts to tighten the wooden runner-knee on our hive sledge.'],
    about:['Two lost survey chainmen stumbled past our meadow two days ago swearing their compass pointed straight into a beaver pond.','Further west in the hardwoods sits an old stone maple-sugar boiling arch where folks tapped trees before the burn.']
   }}
 ]
}

const iceCuttersShanty = {
 id:'ice-cutters-shanty',size:'camp',kind:'Ice-cutters’ camp',on:'shore',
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
  {id:'icecrates',type:'crates',x:5,z:-4,a:.1}
 ],
 paths:[[0,-4,0,12,1.2]],
 finds:[
  {id:'ice-tongs-box',x:5,z:-3,y:.5,label:'Open the oiled tool-box by the shanty',text:'Wrapped in tallow-soaked rags sit a spare iron file, forged tools, and a tin of bearing grease.',give:{tools:1,grease:2}}
 ],
 people:[
  {id:'wilfred',name:'Wilfred Thibodeau',sex:'m',age:54,trade:'ice harvester',looks:'heavy flannel shirt, triangular saw-file in hand, crisp moustache',temper:'methodical',
   day:[[6,'horse','files ice-saws'],[10,'sledge','checks runners'],[13,'fire','eats soup'],[15,'horse','oils tongs'],[19,'fire','smokes pipe'],[22,'leanto']],
   home:'leanto',
   lines:{
    hello:['Folks laugh at us filing ice-saws in summer, till July hits eighty-five and fish boats beg for ice!','Forty tons of clear January ice sleep under pine sawdust in that bank. Stays solid right through August.','Watch the big saw teeth on the sawhorse; each point is filed sharp as a pike’s jaw.'],
    again:['Best lake ice cuts twenty-two inches thick, crystal clear without snow-slush layers inside.','Angus’s fish crew over on Pickerel Shoal takes two sledge-loads a week all summer long.'],
    evening:['Once the metal tools are wiped with mutton tallow against lake dew, I boil a pot of tea and watch the sailboats cross West Bay.'],
    rain:['Damp weather rusts bare saw-steel in two hours if you skip the grease rag.'],
    winter:['January is our harvest! We mark the bay in neat twenty-inch squares, saw clear blocks, and slide them right up the shore chute before noon.'],
    known:['Steady travels, friend. Keep your food cool and your blades dry.'],
    trouble:['Spring high water washed half a wagonload of fresh sawdust out of our lower insulating trench.','Cracked the hickory handle off our biggest pike-pole fishing out a sunken driftwood log.'],
    about:['Three-quarters of a mile east-southeast across the channel sits Pickerel Shoal Island; they buy half our ice.','Down at Range-Boards Point half a mile northwest of here the painted white-and-red channel marks are leaning ten degrees off true since the spring ice-shove.']
   }},
  {id:'herve',name:'Hervé Thibodeau',sex:'m',age:26,trade:'ice-sawyer',looks:'rolled wool sleeves, broad shoulders, mischievous laugh',temper:'playful',
   day:[[6,'sledge','checks tongs'],[10,'boat','checks shore'],[12,'icecrates','packs sawdust'],[15,'sledge','oils runners'],[18,'fire','drinks tea'],[21,'leanto']],
   home:'leanto',
   lines:{
    hello:['Ever cut ice in July? Dig three feet into Papa’s sawdust mound and your fingers numb in ten seconds!','Winters we race the frost; summers we file saws and sell cold ice blocks to every West Bay fisher.','Step over the iron tongs on the ground; grab them wrong and they pinch like a snapping turtle.'],
    again:['Want a chunk of January ice to chill your water jug? Costs nothing for a polite traveler.','Papa inspects every saw tooth with his thumb like a jeweller checking diamonds.'],
    evening:['I drop a perch line from our rowboat at dusk and watch the lights come up over on Red-Rock Island.'],
    rain:['Rain settles the sawdust pile nice and tight, long as we keep the top drain-boards sloped.'],
    winter:['Worst job in January is falling knee-deep into a fresh saw-cut at fifteen below; you sprint to the shanty fire before your trousers freeze into stove-pipes!'],
    known:['Good seeing you again! Tell Angus we have twenty fresh cold blocks ready whenever his boat lands.'],
    trouble:['Broke two triangular files trying to dress a saw-tooth that hit a frozen gravel pebble in February.','A bold red squirrel moved straight into our dry sawdust bin and refuses to pay rent.'],
    about:['A mile south-southeast across the shoals you can see old timber cribs sticking out of the water where log-booms used to tie.','The painter over on Ochre Ledge rowed past last week asking if we had a blue bucket he could sketch; Papa offered him a block of ice instead.']
   }}
 ]
}

const tinPeddlerTurnout = {
 id:'tin-peddler-turnout',size:'camp',kind:'Peddler’s turnout',on:'road',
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
  {id:'tinbench',type:'bench',x:-5,z:2,a:.1}
 ],
 paths:[[0,-4,0,12,1.2]],
 beasts:[{kind:'horse',x:-6,z:0,n:1}],
 finds:[
  {id:'peddler-box',x:6,z:0,y:.5,label:'Browse the peddler’s odd-lots crate',text:'Under a tangle of copper wire and tin spoons sit a sharp pocket-tool set and a fresh bottle of lamp oil.',give:{tools:1,oil:2}}
 ],
 people:[
  {id:'solomon',name:'Solomon Bercovitch',sex:'m',age:51,craft:'tin peddler',looks:'neat dark waistcoat, steel spectacles, twinkling bargaining eyes',temper:'shrewd',
   day:[[7,'cart','polishes tin'],[10,'wares','sorts stock'],[13,'fire','drinks tea'],[15,'cart','haggles trade'],[19,'fire','counts ledger'],[22,'tent']],
   home:'tent',
   trade:{sells:{tools:3,peg:4,oil:4,grease:3,cloth:3,ink:2,sugar:3},buys:{pelt:5,furs:4,garnet:4,soapstone:4,ore:4}},
   lines:{
    hello:['Step right up! Tinware, lamp oil, stout pegs, tools, and fair coin for clean pelts or garnets!','Folks hear my rattling cart half a mile off! Every farm wife already waits by the gate with eggs.','Thirty years peddling from Mattawa to the French River, and I never sold a leaky kettle twice.'],
    again:['Need tools, ink, or lamp oil? Cheaper than rowing to Sudbury, and waiting right here on the road!','If you bring clean mink pelts or bright pink garnet rock I will give you better value than any town store.'],
    evening:['I wipe every copper pot dry with oiled flannel at sundown so road mist never dulls the shine.'],
    rain:['Good oiled canvas covers the dry-goods boxes; rain only rinses the road dust off my tin pails!'],
    winter:['In January I swap the cart wheels for ash runners, hang sleigh bells on my mare, and trade right across the frozen lake roads.'],
    known:['Aha, my favorite steady customer! For you I open the bottom drawer with the best steel tools.'],
    trouble:['Hit a washout by Haircut Stump and lost six tin whistles; the frogs will start a brass band tonight.','Davey traded a copper skillet for three turnips and a “lucky” horseshoe made of bent wire.'],
    about:['I passed poor Thomas McBride’s family camped east of Veilwater with a split wagon wheel; gave his little girl a bright tin whistle to cheer her up.','Just down the road from us stands Haircut Stump, where bush teamsters nailed a cracked mirror to a pine so they can shave before hitting Thornweir.']
   }},
  {id:'davey',name:'Davey Bercovitch',sex:'m',age:17,trade:'peddler’s helper',looks:'oversized cloth cap, brass bell on belt, quick cheerful energy',temper:'eager',
   day:[[6,'wares','polishes tin'],[10,'cart','checks springs'],[12,'tinbench','eats stew'],[15,'wares','solders spouts'],[18,'fire','whistles'],[21,'tent']],
   home:'tent',
   lines:{
    hello:['Uncle says a real peddler knows every pothole, barking dog, and good pie-maker on the road!','Look at how the kettles swing on leather loops instead of iron wire so they clink polite instead of denting!','My job is brushing Bella, shining tin, and never trading good copper for bent wire horseshoes again.'],
    again:['Want to test a tin whistle? Uncle still has four left after the washout!','Rolling south to Granite Bench at dawn; quarrymen always need fresh boot-grease and tobacco tins.'],
    evening:['At dusk I curry Bella down and feed her bruised oats while Uncle balances his little leather pocket-book.'],
    rain:['Sitting under the cart axle with a wool blanket during a summer thunderstorm beats any leaky shanty roof, long as Bella stays still.'],
    winter:['Sleigh bells in winter sound ten times finer than rattling pots in July!'],
    known:['Good to see you back! Need oil, pegs, or fine cloth for the road?'],
    trouble:['Bella stepped straight on my lunch parcel while I was tying a bucket to the rear rail.','Uncle caught me reading adventure dime-novels inside the dry-goods crate instead of sorting nails.'],
    about:['Right up the road sits Runaway-Ox Collar, where somebody nailed a chewed wooden yoke and an apology note to a birch tree!','Further south toward Thornweir there is a giant boulder with seven broken iron wedges stuck in it; says “Rock 7, Men 0” painted right across the face.']
   }}
 ]
}

// ── STOPS (45: 15 road, 15 shore/island, 15 bush) ────────────────────────────

const quittingTimeRock = {
 id:'quitting-time-rock',size:'stop',kind:'Painted boulder',on:'road',
 name:'Quitting-Time Rock',x:-25263,z:-798,yaw:0.17,r:16,
 text:'A shoulder-high granite boulder by the road wears a lime-painted pocket watch whose hands never leave 4:15. A retired road foreman guards the paint tin beside his bench.',
 sight:[[0,18,10]],
 props:[
  {id:'watch-rock',type:'stones',x:0,z:-1.4,a:.2},
  {id:'watch-sign',type:'sign',x:2.6,z:-1.2,a:-.15,text:'4:15 · TOOLS DOWN'},
  {id:'gilles-bench',type:'bench',x:-2.8,z:1.4,a:.25},
  {id:'lunch-fire',type:'fire',x:-4.6,z:-1.2,a:0},
  {type:'barrels',x:3.8,z:-2.8,a:.3}
 ],
 paths:[[0,-1.4,0,10,1.2],[0,2,-2.8,1.4,1.0]],
 doings:[
  {id:'nudge-hand',do:'turn',x:.2,z:.4,shared:true,flag:'watch-nudged',
   label:'Chalk the minute hand past 4:15',
   lines:[
    'You smudge the lime minute hand up to 4:16. Gilles clicks his tongue and fetches the whitewash rag before the chalk dries.',
    'Back to 4:15 already. You scratch 4:17 beside it; {all} passers-by have tried to stretch the shift and lost.',
    'At 4:18 Gilles sets his lunchbox across the lower rim so nobody can reach the four.'
   ],
   rain:'Rain washes your chalk straight down the granite before it hits 4:16.',
   winter:'Frozen lime will not budge; 4:15 holds firm through January.'}
 ],
 finds:[
  {id:'quitting-chalk',x:-2,z:0,y:.4,label:'Check the crevice below the painted dial',text:'Tucked behind a loose flake of granite sit a dry oatcake wrapped in waxed paper and four copper coins left for the watch-painter.',give:{oatcakes:1,gold:4}}
 ],
 people:[
  {id:'gilles',name:'Gilles Boudreau',sex:'m',age:67,craft:'retired foreman',
   looks:'lime-spotted flannel cuffs, dented tin lunchbox, brass pocket watch kept shut',temper:'stubborn',
   day:[[6,'lunch-fire','boils tea'],[9,[1.6,1.2],'touches up dial'],[13,'gilles-bench','eats oatcake'],[16,[1.6,1.2],'guards 4:15'],[20,'lunch-fire','banks coals']],
   lines:{
    hello:[
     'Quarter past four. Do not bother pulling out your own timepiece, the granite has had it right since 1887.',
     'Three crews tried to paint it to five o’clock and every one of them broke an axle before the creek.',
     'Sit down if your boots are hot. Nobody works past the lime mark on my stretch.'
    ],
    again:[
     'Still 4:15. I wiped that smudge you left last time with spit and a burlap sack.',
     'You walk a long road for somebody who keeps trying to add minutes to it.'
    ],
    evening:['Best hour of the day is the one after the pickaxes hit the ditch.'],
    rain:['Wet lime runs if you let it. I keep a dry bucket under the spruce just for fresh fours.'],
    winter:['Frost sets the whitewash hard as enamel. Not a foreman in Nipissing can move it till April.'],
    known:['You are the fellow who tried to push the minute hand. Sit down, the tea is hot anyway.'],
    trouble:['Put that iron down before you chip my Roman numerals!'],
    about:[
     'Up west along this road some farmer hung an ox-yoke on a post with an apology nailed under it. That ox had the right idea.',
     'Down on West Arm there is a whole parlour piano sitting on bare rock where nobody can ask it for overtime.'
    ]
   }}
 ]
}

const liarsStump = {
 id:'liars-stump',size:'stop',kind:'Tall-tale stump',on:'bush',
 name:'Liar’s Stump',x:-37500,z:11900,yaw:0,r:22,
 text:'A bleached white-pine snag stands in an upland clearing with axe notches cut all the way up its flank for West Arm pike. A lantern hangs on a nail beside the bench.',
 sight:[[0,22,12]],
 props:[
  {type:'stump',x:0,z:0,a:0},
  {type:'sign',x:2.6,z:1.2,a:-.2,text:'Liar’s Stump: 9 ft'},
  {type:'bench',x:-2.6,z:1.2,a:.25},
  {type:'lantern',x:2.2,z:-1.4,a:0}
 ],
 paths:[[0,-2,0,12,1.2]],
 doings:[
  {id:'check-notch',do:'measure',x:0,z:1.6,feet:9,label:'Measure the highest pike notch',
   lines:[
    'The top axe-cut sits at {feet} feet. Fresh wood shavings lie in the moss below it.',
    'Nine feet was last summer. Somebody brought a ladder and carried it to {feet} feet.'
   ],
   winter:'Snow fills the lower notches; only the {feet}-foot mark stands clear.'}
 ],
 finds:[
  {id:'liars-lure',x:1,z:-1,y:.5,label:'Lift the carved cedar lure hung on the top nail',text:'Dangling from a bent shingle nail is a hand-carved wooden pike plug beside a stout peg and a packet of salted fish.',give:{fish:1,peg:1}}
 ]
}

const graniteTroughSpring = {
 id:'granite-trough-spring',size:'stop',kind:'Roadside spring',on:'road',
 name:'Granite Trough Spring',x:-27358,z:-98,yaw:0.47,r:15,
 text:'A clear cold spring bubbling out of a pink granite seam and piped along a split cedar spout into a hollowed horse trough beside the Veilwater road.',
 props:[
  {type:'trough',x:0,z:0,a:0},
  {type:'stones',x:0,z:-2,a:.3},
  {type:'bench',x:3,z:0,a:-.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'spring-herbs',x:-2,z:-1,y:.3,label:'Gather wild herbs beside the spring overflow',text:'Thick tufts of fresh yarrow and sweet willow grow right in the cool splash of the cedar spout.',give:{yarrow:2,willowtea:1}}
 ]
}

const runawayOxCollar = {
 id:'runaway-ox-collar',size:'stop',kind:'Trail clue',on:'road',
 name:'Runaway Ox Collar',x:-29555,z:253,yaw:0.32,r:16,
 text:'A chewed birch ox-yoke hangs from a snapped fence post beside an apology nailed in pencil. A lean red hound sits in the ditch watching the southern treeline.',
 sight:[[0,18,10]],
 props:[
  {id:'yoke-post',type:'fence',x:-2.6,z:-1,to:[.8,-1]},
  {id:'apology-sign',type:'sign',x:1.8,z:.2,a:-.15,text:'HECTOR BOLTED SOUTH · WHISTLE A REEL'},
  {type:'stump',x:2.6,z:-2.4,a:0},
  {type:'stones',x:-3.2,z:2.2,a:.3}
 ],
 paths:[[0,-1.5,0,10,1.2]],
 beasts:[
  {kind:'dog',x:-1.8,z:2.2,n:1,a:.6}
 ],
 doings:[
  {id:'whistle-reel',do:'call',x:.4,z:1.6,sound:'note',flag:'hector-called',heard:'runaway-ox-hollow',
   label:'Whistle a fiddle reel toward the trees',
   lines:[
    'The red hound perks both ears and trots three paces south-southeast, sniffing a drag-mark of split cedar bark.',
    'The second tune brings a faint brass clank from far down the hardwood hollow, and the hound settles back on his haunches satisfied.',
    'Halfway through the reel the hound yawns and drops his chin on his paws; Hector is not hurrying home today.'
   ],
   rain:'Rain flattens the whistle into the wet alder ditch; the hound shakes his ears and stays under the post.',
   night:'Your whistle carries clear across the dark timber; two distant branches snap down the southern slope.'}
 ],
 finds:[
  {id:'ox-collar-strap',x:0,z:0,y:.5,label:'Unbuckle the frayed ox-yoke strap',text:'Beneath the pencilled note hangs a salvageable strip of oiled harness leather and a clear trail of hoofprints heading south-southeast down the Thornweir road.',give:{leather:1}}
 ]
}

const haircutStump = {
 id:'haircut-stump',size:'stop',kind:'Bush barber',on:'bush',
 name:'Haircut Stump',x:-40800,z:-4800,yaw:0,r:24,wild:true,
 text:'A flat-sawn cedar block stands in wild fern beside a rainwater barrel and a hanging linen towel. A bush barber keeps his shears dry by a low fire.',
 sight:[[-12,14,10],[0,16,10]],
 buildings:[],
 props:[
  {id:'barber-block',type:'stump',x:0,z:0,a:0},
  {id:'wait-bench',type:'bench',x:-3.2,z:1.4,a:.3},
  {id:'rain-barrel',type:'barrels',x:2.8,z:-1.4,a:0},
  {id:'towel-line',type:'washing',x:-4.8,z:-2.4,a:.6},
  {id:'barber-fire',type:'fire',x:4.4,z:1.8,a:0},
  {type:'stones',x:-6.5,z:6.8,a:.3}
 ],
 paths:[[-10,13,-3,6,1.1],[-3,6,0,2,1.1],[0,2,4.4,1.8,1.0]],
 doings:[
  {id:'take-trim',do:'sit',x:0,z:0,a:0,y:.62,flag:'bush-trimmed',
   label:'Sit on the barber block',
   lines:[
    'Cold shears snip clean above both ears. Miloš holds up the rainwater barrel so you can approve your own reflection.',
    'Miloš tilts your chin toward the sun and clicks his tongue: “Who took a dull pocketknife to your left sideburn while you were gone?”',
    'Two passes with the comb and a splash of spruce water; you smell like a fresh-peeled cedar post.'
   ],
   rain:'Miloš drapes a waxed canvas apron over your shoulders and trims fast between drops.',
   night:'By firelight he trims by shadow alone and swears it is straighter than noon.'}
 ],
 finds:[
  {id:'barber-salve',x:0,z:1,y:.6,label:'Inspect the tin shelf under the cracked mirror',text:'Left beside a worn razor hone sit a clean linen shaving cloth and a jar of soothing spruce salve.',give:{salve:1,cloth:1}}
 ],
 people:[
  {id:'milos',name:'Miloš Kovač',sex:'m',age:46,craft:'bush barber',
   looks:'striped waistcoat over wool shirt, brass-pinned shears on a lanyard, neat moustache',temper:'particular',
   day:[[6,'barber-fire','heats water'],[8,[1.4,.6],'hones shears'],[12,'wait-bench','drinks coffee'],[15,[1.4,.6],'sweeps cedar hair'],[20,'barber-fire','stirs coals']],
   lines:{
    hello:[
     'Sit straight, chin level, no fidgeting. A crooked neck makes a crooked collar and I have a reputation along three camps.',
     'Rainwater from the barrel softens hair better than any town pump. Take a seat on the block when you are ready.',
     'Shantymen think nobody notices their ears in winter. The spruce jays notice.'
    ],
    again:[
     'Back already? Good, my line held clean over the crown. Hold still while I tidy the nape.',
     'I remember the cowlick on your left side. Do not try hiding it under a cap.'
    ],
    evening:['Last light is the best light for whiskers; shadows show every missed bristle.'],
    rain:['A wet head cuts quieter than a dry one. Sit by the fire first if you are shivering.'],
    winter:['I warm the shears over the coals before touching a cheek. Nobody pays twice for cold steel.'],
    known:['There sits my best advertisement! Tell the fellows down at the narrows who trimmed that line.'],
    trouble:['Easy with that! My father brought those shears from Zagreb and I will not see them nicked.'],
    about:[
     'If you row south-west past the narrows, some madman dropped an upright parlour piano on bare rock. Sounds fine in dry weather.',
     'Up north of here a French clerk takes minutes for nine scarecrows. Needs a trim himself, and so do half his delegates.'
    ]
   }}
 ]
}

const splitBoulderTally = {
 id:'split-boulder-tally',size:'stop',kind:'Roadside landmark',on:'road',
 name:'Split-Boulder Tally',x:-29360,z:2094,yaw:-1.23,r:15,
 text:'A house-sized granite boulder crowding the road shoulder with seven bent iron wedges jammed fast in one hairline seam and tall white letters painted across its flank: “ROCK 7, MEN 0.”',
 props:[
  {type:'stones',x:0,z:-2,a:.1},
  {type:'sign',x:2,z:-1,a:-.2,text:'Rock 7, Men 0'},
  {type:'crates',x:-2,z:1,a:.3}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'eighth-wedge',x:-2,z:2,y:.3,label:'Pick up the eighth iron wedge in the ferns',text:'Dropped ten feet back where some exasperated road-builder finally quit swearing lie two clean iron splitting wedges.',give:{wedge:2}}
 ]
}

const runawayOxKeg = {
 id:'runaway-ox-keg',size:'stop',kind:'Trail clue',on:'road',
 name:'Runaway Ox’s Cider Keg',x:-29027,z:2566,yaw:-1.43,r:15,
 text:'An overturned oak cider keg wedged into the roadside moss, sticky with wasps, while broad cloven hoofprints veer off the road south-southeast into the quiet hardwoods. Chalked on a stave: “Hector drank half the keg and trotted two miles south-southeast into the granite hollow.”',
 props:[
  {type:'barrels',x:0,z:0,a:.4},
  {type:'sign',x:2,z:-1,a:-.2},
  {type:'stones',x:-2,z:-1,a:.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'spared-bottles',x:1,z:1,y:.3,label:'Check the unbroken bottles under the keg',text:'Cradled dry inside the straw packing sit two intact stone bottles of spruce beer, with fresh ox tracks leading two miles south-southeast into the rocky hollow.',give:{sprucebeer:2}}
 ]
}

const squirrelCabin = {
 id:'squirrel-cabin',size:'stop',kind:'Roadside miniature',on:'road',
 name:'Squirrel Cabin',x:-27562,z:3740,yaw:-0.15,r:16,
 text:'A knee-high cedar log cabin sits notched and shingled at the base of a roadside stump. A patient barn cat watches the tiny pine doorstep without blinking.',
 sight:[[0,18,10]],
 props:[
  {id:'mini-stump',type:'stump',x:0,z:0,a:0},
  {type:'crates',x:2.4,z:-1.4,a:.2},
  {type:'stones',x:-2.6,z:-1.2,a:.5},
  {type:'woodpile',x:3.4,z:.8,a:.8}
 ],
 paths:[[0,-1.2,0,10,1.1]],
 beasts:[
  {kind:'cat',x:-1.8,z:1.6,n:1,a:.9}
 ],
 doings:[
  {id:'knock-mini',do:'knock',x:0,z:1.4,answer:2,flag:'squirrel-knocked',
   label:'Tap the miniature cedar door',
   lines:[
    'Two sharp knuckles answer from inside the stump. A pine cone rolls out under the sill and stops against the cat’s front paw.',
    'This time a matchstick latch slides shut with a tiny click; somebody has hung a bit of red yarn across the keyhole.',
    'Three quick raps back and a dry spruce scale drops neatly onto your boot.'
   ],
   winter:'The miniature doorstep is swept cleaner than the highway; two faint taps answer through the frost.'}
 ],
 finds:[
  {id:'squirrel-hoard',x:0,z:1,y:.5,label:'Peek through the tiny cedar doorway',text:'Alongside a hoard of dried berries sit five shiny coins the red squirrel apparently levied as road toll.',give:{berries:2,"gold":5}}
 ]
}

const quoitsShelf = {
 id:'quoits-shelf',size:'stop',kind:'Granite pitching court',on:'bush',
 name:'Quoits Shelf',x:-31700,z:-14800,yaw:0,r:22,
 text:'On a flat granite table high in the northern bush, an iron pin stands leaded into a seam with four heavy horseshoes ringed around it. A weathered bench faces the pin.',
 sight:[[0,22,12]],
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'bench',x:-3.2,z:.5,a:.3},
  {type:'lantern',x:2.8,z:-1.6,a:0},
  {type:'sign',x:2.6,z:1.8,a:-.2,text:'PIN STANDS · NO STEPPING OVER'}
 ],
 paths:[[0,-2,0,12,1.2]],
 doings:[
  {id:'pitch-quoit',do:'vote',x:0,z:2.2,shared:true,label:'Toss a spare horseshoe at the pin',
   lines:[
    'The iron clangs off the pin and spins flat on the granite. Toss {all} logged on the tally stone.',
    'A lean against the pin on toss {all}. Close enough to argue over till dark.'
   ]}
 ],
 finds:[
  {id:'quoit-iron',x:1,z:1,y:.2,label:'Lift the loose spare shoe-bar by the bench',text:'Under the moss beside the bench lies a straight bar of forge-ready horseshoe iron.',give:{bar:1}}
 ]
}

const unfinishedMillstone = {
 id:'unfinished-millstone',size:'stop',kind:'Quarry clearing',on:'bush',
 name:'Unfinished Millstone',x:-41400,z:7700,yaw:0,r:22,
 text:'A four-foot grey granite runner-stone rests on timber skids in a high western clearing, dressed three-quarters round before a frost-vein opened straight through the eye.',
 sight:[[0,22,12]],
 props:[
  {type:'stones',x:0,z:0,a:.2},
  {type:'sawhorse',x:2.6,z:-1.2,a:-.2},
  {type:'woodpile',x:-2.8,z:-1.2,a:.3},
  {type:'bench',x:-3,z:2.2,a:.3},
  {type:'lantern',x:2.6,z:2.2,a:0}
 ],
 paths:[[0,-2,0,12,1.2]],
 finds:[
  {id:'dresser-tools',x:1,z:1,y:.4,label:'Gather the mason’s leftover stone and wedge',text:'Left beside the split runner-stone sit a sharp iron wedge and three chunks of fine dressed granite.',give:{wedge:1,stone:3}}
 ]
}

const wildAppleCores = {
 id:'wild-apple-cores',size:'stop',kind:'Bush orchard',on:'bush',
 name:'Teamsters’ Apple Grove',x:-29000,z:-10400,yaw:0,r:22,
 text:'A crooked little stand of seedling apple trees grows in a sunny dip far off the main roads, ringed by a weathered rail fence and a split-log bench.',
 sight:[[0,22,12]],
 props:[
  {type:'bench',x:0,z:1.2,a:.1},
  {type:'fence',x:-2.8,z:-2.2,a:.2},
  {type:'crates',x:2.8,z:1.2,a:-.2},
  {type:'lantern',x:-2.6,z:2.2,a:0}
 ],
 paths:[[0,-2,0,12,1.2]],
 finds:[
  {id:'roadside-apples',x:1,z:-1,y:.5,label:'Fill a pocket from the low branches',text:'Tart red-streaked wild apples and sweet berries hang thick within easy reach.',give:{berries:3,food:1}}
 ]
}

const corduroyCulvert = {
 id:'corduroy-culvert',size:'stop',kind:'Bush log bridge',on:'bush',
 name:'Corduroy Culvert',x:-37000,z:-13200,yaw:0,r:22,
 text:'Peeled cedar logs lie side by side across a damp hollow in the north-west timber, with a heavy skidding chain still hooked over an end sleeper.',
 sight:[[0,22,12]],
 props:[
  {type:'woodpile',x:-1.5,z:0,a:.2},
  {type:'stones',x:2.6,z:-1.2,a:.1},
  {type:'sign',x:-2.4,z:2.2,a:-.2,text:'WATCH THE THIRD LOG'},
  {type:'flag',x:3.2,z:2,a:0}
 ],
 paths:[[0,-2,0,12,1.2]],
 finds:[
  {id:'snagged-chain',x:0,z:1,y:.3,label:'Unloop the greased chain link off the cedar beam',text:'Beside the culvert timber lie a stout bar of chain iron and a tin of axle grease dropped from a sled box.',give:{bar:1,grease:1}}
 ]
}

const threeWayMileRock = {
 id:'three-way-mile-rock',size:'stop',kind:'Roadside milepost',on:'road',
 name:'Three-Way Mile-Rock',x:-24156,z:-6733,yaw:1.61,r:15,
 text:'A pale junction boulder neatly stencilled in red barn paint: “VEILWATER 5 MI / THORNWEIR 7 MI / NOWHERE 0 MI,” with three flat stones set as a resting seat.',
 props:[
  {type:'stones',x:0,z:-1,a:.1},
  {type:'sign',x:2,z:0,a:-.2,text:'Nowhere 0 mi'},
  {type:'bench',x:-2,z:1,a:.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'mile-rock-tin',x:0,z:1,y:.4,label:'Open the weatherproof tin tucked under the bench',text:'Inside a painted biscuit tin sit dry charcoal kindling and a half-flask of clean lamp oil left for night travelers.',give:{oil:1,charcoal:2}}
 ]
}

const cedarRailHorse = {
 id:'cedar-rail-horse',size:'stop',kind:'Timber clearing',on:'bush',
 name:'Cedar Rail-Horse',x:-32500,z:10500,yaw:0,r:22,
 text:'A split-cedar shaving horse stands knee-deep in pale wood curls in a southern bush opening, beside two tidy stacks of fence rails and a kettle hook.',
 sight:[[0,22,12]],
 props:[
  {type:'sawhorse',x:0,z:0,a:.1},
  {type:'woodpile',x:-2.8,z:-1.2,a:.3},
  {type:'fence',x:2.8,z:-1.2,a:-.2},
  {type:'fire',x:-3.2,z:2.4,a:0}
 ],
 paths:[[0,-2,0,12,1.2]],
 finds:[
  {id:'rail-pegs',x:1,z:1,y:.5,label:'Untie the bundle of hand-shaved cedar pegs',text:'Bound neatly with bark strips sit three tapered cedar pegs and two clean lengths of split timber.',give:{peg:3,wood:2}}
 ]
}

const charcoalPitRing = {
 id:'birch-kiln-ring',size:'stop',kind:'Collier’s clearing',on:'bush',
 name:'Birch Kiln Ring',x:-25700,z:11600,yaw:0,r:22,
 text:'A blackened circle of raked turf and flat stones marks where a bush collier burned white birch under sod. Thin woodsmoke still threads up from a corner fire.',
 sight:[[0,22,12]],
 props:[
  {type:'stones',x:0,z:0,a:0},
  {type:'fire',x:-.6,z:-1.8,a:0},
  {type:'woodpile',x:-3,z:-2.2,a:.3},
  {type:'barrels',x:2.6,z:1.2,a:.1},
  {type:'bench',x:-3,z:2.2,a:.3}
 ],
 paths:[[0,-2,0,12,1.2]],
 finds:[
  {id:'birch-charcoal',x:2,z:0,y:.5,label:'Scoop from the covered blacksmith’s charcoal cask',text:'Dry, shiny black birch charcoal fills the lidded oak cask, ready for any smithy hearth.',give:{charcoal:4}}
 ]
}

const portageTube1 = {
 id:'portage-tube-1',size:'stop',kind:'Wager starting line',on:'shore',
 name:'Amateewakea Start Cleat',x:-41520,z:-990,yaw:0,r:15,
 text:'A cedar timing-raft pinned to the west shore of West Arm with a tarnished copper message tube wired to its bow cleat.',
 props:[
  {type:'raft',x:0,z:2,a:.1},
  {type:'sign',x:-2,z:-1,a:.1,text:'Wager Start 1889'},
  {type:'stones',x:2,z:-1,a:.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'tube-slip-1',x:0,z:1,y:.5,label:'Unscrew the copper tube on the start cleat',text:'Inside on oiled linen: “1889 Canoe Wager, Leg 1 of 4. Beat the steam launch out of Amateewakea! Paddle two and a quarter miles east-northeast up the north channel to the cedar canoe yoke for Leg 2.” A cake of spruce gum seals the cap.',give:{gum:1}}
 ]
}

const pianoCrateReef = {
 id:'piano-crate-reef',size:'stop',kind:'Stranded piano',on:'island',
 name:'Piano-Crate Reef',x:-41052,z:-465,yaw:1.96,r:16,wild:true,
 text:'An upright parlour piano sits tilted out of its splintered shipping crate on bare granite above the West Arm swells. Salt wind hums softly across the open strings.',
 sight:[[0,18,12]],
 buildings:[],
 props:[
  {id:'reef-piano',type:'piano',x:0,z:0,a:.2},
  {type:'crates',x:-2.6,z:1.2,a:.4},
  {type:'stones',x:2.6,z:-1.2,a:-.2}
 ],
 paths:[[0,9,0,1.8,1.1]],
 doings:[
  {id:'key-bass',do:'play',x:-1.1,z:1.1,note:0,order:1,sound:'note',
   label:'Strike the low bass key',
   lines:['A deep brass note rolls across the shoal and lifts two gulls off the far boulder.']},
  {id:'key-mid',do:'play',x:0,z:1.3,note:4,order:2,sound:'note',
   label:'Strike the middle ivory',
   lines:['The middle wire answers clean and dry, holding over the lap of the water.']},
  {id:'key-high',do:'play',x:1.1,z:1.1,note:7,order:3,sound:'note',flag:'reef-chord',shared:true,
   label:'Strike the high treble key',
   lines:['A bright high chime rings out, slightly sharp from the morning sun.'],
   finish:'All three strings catch together in a warm parlour chord across the open water. The damp bass string settles a quarter-tone truer on visit {all}.',
   heard:'echo-amphitheatre'}
 ],
 finds:[
  {id:'piano-bench-pouch',x:1,z:1,y:.5,label:'Lift the warped lid of the piano keyboard',text:'Inside the felt-lined keybed lie a dry roll of linen cloth and ten silver coins from the Thornweir hall deposit.',give:{gold:10,cloth:1}}
 ]
}

const spyglassTripod = {
 id:'spyglass-tripod',size:'stop',kind:'Channel lookout',on:'island',
 name:'Spyglass Tripod',x:-38026,z:-1709,yaw:0.79,r:16,wild:true,
 text:'A wire-lashed cedar tripod holds a weathered brass spyglass aimed across the West Arm narrows. Someone has notched bearings into the flat granite beside the stool.',
 sight:[[0,18,12]],
 buildings:[],
 props:[
  {id:'brass-glass',type:'telescope',x:0,z:0,a:0},
  {type:'bench',x:-2.4,z:-1.2,a:.25},
  {type:'crates',x:2.4,z:-1.2,a:-.3},
  {type:'lantern',x:1.4,z:-2.2,a:0}
 ],
 paths:[[0,9,0,1.6,1.1],[-2.4,-1.2,0,0,1.0]],
 doings:[
  {id:'swing-glass',do:'turn',x:0,z:1.6,shared:true,flag:'arm-sighted',heard:'piano-crate-reef',
   label:'Swing the brass spyglass across the channel',
   lines:[
    'The lens settles on a low white reef west-southwest: an upright piano gleaming through its broken pine crate.',
    'Watch {all}: the boom-raft smoke has shifted a mile east, and a red canoe crosses the shadow of the north bluff.',
    'You nudge the brass collar a hair north; three loons ride the glass-flat eddy in single file.'
   ],
   rain:'Rain beads the front glass; through the blur only the lantern on Big Cut shows.',
   night:'A pale lantern blinks steadily across the black narrows, answering yours beat for beat.'}
 ],
 finds:[
  {id:'watchman-slate',x:2,z:0,y:.5,label:'Check the watchman’s tally box beside the tripod',text:'Next to a pencilled log of rival boom rafts sit a pocket bottle of ink and a warm flask of cordial.',give:{cordial:1,ink:1}}
 ]
}

const portageTube2 = {
 id:'portage-tube-2',size:'stop',kind:'Portage canoe rest',on:'shore',
 name:'Birchbark Carry-Yoke',x:-38240,z:-2520,yaw:1.57,r:15,
 text:'A weathered cedar canoe-rest sawhorse beside a patched hull on the north channel narrows, with an oiled birchbark scroll tucked under the crossbeam.',
 props:[
  {type:'sawhorse',x:0,z:0,a:.1},
  {type:'canoe',x:-2,z:2,a:.3},
  {type:'sign',x:2,z:-1,a:-.2,text:'Carry East'}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'tube-slip-2',x:0,z:1,y:.4,label:'Unroll the birchbark scroll under the canoe yoke',text:'Charcoaled onto pale inner bark: “Leg 2 of 4. You have the wind! Cross West Arm four and a half miles southeast to the mossy lantern islet just over a mile west of Kestrel Ferry, north of Big Cut, for Leg 3. Keep clear of the shoal rock.” A tin of hull grease sits beneath.',give:{grease:1}}
 ]
}

const pitchKettleCove = {
 id:'pitch-kettle-cove',size:'stop',kind:'Canoe landing',on:'shore',
 name:'Pitch-Kettle Cove',x:-35020,z:-3020,yaw:1.57,r:15,
 text:'A sheltered granite pocket on the north shore where a squat black iron pine-pitch kettle rests on three soot-dark flat stones for passing canoe crews patching bark seams.',
 props:[
  {type:'kettle',x:0,z:0,a:0},
  {type:'stones',x:2,z:-1,a:.2},
  {type:'woodpile',x:-2,z:-1,a:.3}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'spruce-gum-cakes',x:-1,z:1,y:.3,label:'Pry up the cooled pitch cakes beside the kettle',text:'Wrapped in dry cedar bark sit three clean cakes of pine spruce-gum and a dollop of tallow grease.',give:{gum:3,grease:1}}
 ]
}

const portageTube3 = {
 id:'portage-tube-3',size:'stop',kind:'Channel beacon rock',on:'island',
 name:'Channel Lantern Rock',x:-33500,z:3049,yaw:4.71,r:15,
 text:'A moss-ringed granite islet north of Big Cut where a storm-glass channel lantern stands beside a watch bench, the final 1889 sprint bearing scratched into its glass chimney.',
 props:[
  {type:'lantern',x:0,z:0,a:0},
  {type:'bench',x:-2,z:0,a:.15},
  {type:'stones',x:2,z:-1,a:.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'tube-slip-3',x:0,z:1,y:.4,label:'Read the bearing etched on the lantern glass',text:'Scratched neatly into the smoked glass: “Leg 3 of 4. One sprint left! Swing two and a half miles southwest past Big Cut into Shanty Bay to the pennanted pine islet off the east point. First bow ashore wins.” A flask of spruce cordial waits beside it.',give:{cordial:1}}
 ]
}

const alligatorBoiler = {
 id:'alligator-boiler',size:'stop',kind:'Stranded boiler',on:'shore',
 name:'Stranded Alligator Boiler',x:-33240,z:-3020,yaw:0.39,r:16,wild:true,
 text:'The riveted iron boiler of an old steam warping-tug rests high on bare granite above the north shore. Warm iron ticks softly as the sun moves across the shell.',
 sight:[[0,18,12]],
 buildings:[],
 props:[
  {id:'boiler-drum',type:'barrels',x:0,z:0,a:.2},
  {type:'stones',x:-2.6,z:-1.2,a:.3},
  {type:'crates',x:2.6,z:1.2,a:-.2},
  {type:'woodpile',x:-3.2,z:2.4,a:.7}
 ],
 paths:[[0,9,0,1.6,1.1]],
 doings:[
  {id:'ring-boiler',do:'knock',x:0,z:1.5,answer:1,sound:'bell-ship',flag:'boiler-rung',
   label:'Rap the riveted firebox door',
   lines:[
    'The hollow iron shell answers with a deep kettle-drum boom that rolls half a mile across the bay. Two swallows burst out of the flue.',
    'A tiny brown wren hops onto the fire-grate rim, scolds you roundly for waking the flue, and tucks a fresh twig behind the damper.',
    'The iron rings mellow and low; soot dust puffs once out of the stack like a ghost of steam.'
   ],
   rain:'Rain hisses off the rust-red rivets; your knock dulls to a heavy wet thud.',
   winter:'Cold steel sings a clear note that hangs over the frozen cove for five full seconds.'}
 ],
 finds:[
  {id:'boiler-fittings',x:1,z:1,y:.5,label:'Unbolt the loose fittings by the firebox door',text:'Salvaged from the ashpan sit two heavy wrought-iron bars and a clean boiler-wrench roll.',give:{bar:2,tools:1}}
 ]
}

const stiltsPortage = {
 id:'stilts-portage',size:'stop',kind:'Mud portage',on:'shore',
 name:'Stilts Portage',x:-31550,z:2730,yaw:2.36,r:16,wild:true,
 text:'Notched cedar mud-stilts lean against a weathered board beside a boggy canoe carry. A marsh-walker sits on an upturned hull stitching new leather foot-straps.',
 sight:[[0,18,12]],
 buildings:[],
 props:[
  {id:'stilt-sign',type:'sign',x:0,z:-1.4,a:0,text:'BLUE PAIR: SHORT MEN'},
  {id:'stilt-rack',type:'woodpile',x:-2.6,z:0,a:.2},
  {id:'portage-canoe',type:'canoe',x:2.6,z:2.2,a:-.3},
  {id:'mud-fire',type:'fire',x:-3.8,z:2.6,a:0}
 ],
 paths:[[0,9,0,1.2,1.1],[0,1.2,-3.8,2.6,1.0]],
 doings:[
  {id:'check-mudline',do:'measure',x:-1.4,z:1.2,feet:3,flag:'mudline-checked',
   label:'Check the mud-line on the cedar stilts',
   lines:[
    'Dried clay coats the cedar pole up to {feet} feet. Odette nods toward the alder bog and says the tall pair is still wet.',
    'Now the fresh black silt sits at {feet} feet. Odette has notched a higher stirrup-peg for the next traveller.',
    'At {feet} feet even the painted blue band has disappeared under river mud.'
   ],
   rain:'Rain slicks the fresh clay to {feet} feet; the bog beyond the alders squelches audibly.',
   winter:'Frozen bog holds a wagon now; the {feet}-foot mud mark hangs dry in the snow.'}
 ],
 finds:[
  {id:'portage-lunch',x:-1,z:1,y:.5,label:'Check the waterproof pack hung on the stilt-post',text:'Left high and dry out of the mud sit two loaves of trail bannock and a bar of dried pemmican.',give:{bannock:2,pemmican:1}}
 ],
 people:[
  {id:'odette',name:'Odette Lépine',sex:'f',age:41,craft:'portage tender',
   looks:'rolled wool trousers caked dry at the knees, leather awl on a cord, braided dark hair',temper:'wry',
   day:[[6,'mud-fire','warms pitch'],[9,[1.2,.4],'straps stilts'],[13,'portage-canoe','mends gunwale'],[17,'mud-fire','dries socks'],[21,'mud-fire','banks coals']],
   lines:{
    hello:[
     'Take the unpainted pair if you have long legs; the blue ones belong to a surveyor from Parry Sound who sank to his pockets.',
     'Half the men on West Arm would rather drag a canoe six hundred yards through soup than admit they need stilts.',
     'Mind the third alder clump. Looks solid as a church floor until it eats your left boot.'
    ],
    again:[
     'Mud rose another two inches since you passed. I put a fresh rawhide lace on the tall pair for you.',
     'Still dry above the ankles? Then you listened better than the boys from Lavigne.'
    ],
    evening:['Frogs start up the minute the mud cools. Loudest choir on the whole bay.'],
    rain:['Good rain turns this carry into porridge inside twenty minutes. Stick to the high pegs.'],
    winter:['January is my holiday. Walk straight across in moccasins and laugh at the stilts.'],
    known:['You checked the mud-line first instead of plunging in blind. That puts you ahead of nine out of ten.'],
    trouble:['Steady on! One spill into that bog and neither of us is pulling that iron back out.'],
    about:[
     'Just across the water lies Echo Amphitheatre. Shout your supper order there today and hear it back tomorrow.',
     'North shore has an old alligator tug boiler sitting on bare granite. Knock on her door if you want to wake the wrens.'
    ]
   }}
 ]
}

const echoAmphitheatre = {
 id:'echo-amphitheatre',size:'stop',kind:'Echo granite',on:'island',
 name:'Echo Amphitheatre',x:-32190,z:2920,yaw:5.11,r:16,wild:true,
 text:'A curved wall of pale West Arm granite cups the open narrows like a band shell. Any call sent across the water returns three clear times, and lingers a whole lake day.',
 sight:[[0,18,12]],
 buildings:[],
 props:[
  {type:'stones',x:0,z:-2.4,a:.1},
  {type:'stones',x:-3.8,z:-1.4,a:.6},
  {type:'stones',x:3.8,z:-1.4,a:-.5},
  {type:'bench',x:0,z:1.2,a:0},
  {type:'lantern',x:2.6,z:.4,a:0}
 ],
 paths:[[0,9,0,1.6,1.1]],
 doings:[
  {id:'shout-flatboat',do:'shout',words:'Send the flatboat!',x:-2.2,z:3.2,
   lines:['Your voice skips three times across the narrows and settles into the pale granite for tomorrow.']},
  {id:'shout-supper',do:'shout',words:'Supper is on the stove!',x:2.2,z:3.2,
   lines:['The curved stone catches the call and holds it warm against the cliff until the next lake day.']}
 ],
 finds:[
  {id:'echo-horn',x:1,z:1,y:.4,label:'Inspect the tin megaphone resting on the stone seat',text:'Tucked behind a weathered speaking-horn sit six bright coins and a small bottle of clear spirit left by celebrating rivermen.',give:{gold:6,spirit:1}}
 ]
}

const boomRingPoint = {
 id:'boom-ring-point',size:'stop',kind:'Timber-boom point',on:'shore',
 name:'Boom-Ring Point',x:-29430,z:2570,yaw:3.53,r:15,
 text:'A massive hand-forged iron boom-chain ring leaded deep into shoreline bedrock, rubbed bright as silver by twenty springs of white-pine rafts snubbing round the point.',
 props:[
  {type:'stones',x:0,z:0,a:.2},
  {type:'woodpile',x:-2,z:-1,a:.3},
  {type:'sign',x:2,z:-1,a:-.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'boom-shackle',x:1,z:1,y:.3,label:'Lift the spare iron toggle beside the granite ring',text:'Beside the leaded eye lie a forged steel bar and a heavy timber-splitting wedge.',give:{bar:1,wedge:1}}
 ]
}

const rangeBoardsPoint = {
 id:'range-boards-point',size:'stop',kind:'Channel mark',on:'shore',
 name:'Range-Boards Point',x:-28000,z:810,yaw:0.39,r:15,
 text:'Tall white-and-red painted channel range-boards canted noticeably off plumb since the spring ice-shove, still marking the deep cut into inner West Bay.',
 props:[
  {type:'sign',x:0,z:-1,a:.1},
  {type:'lantern',x:2,z:0,a:0},
  {type:'stones',x:-2,z:0,a:.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'range-lamp-jug',x:1,z:1,y:.4,label:'Check the beacon-tender’s locker stone',text:'Sheltered behind the lower range post sit two flasks of beacon oil and a spare cedar pin.',give:{oil:2,peg:1}}
 ]
}

const submergedCribIsle = {
 id:'submerged-crib-isle',size:'stop',kind:'Timber crib islet',on:'island',
 name:'Submerged Crib Isle',x:-26753,z:3221,yaw:0.39,r:15,
 text:'A half-drowned rock-filled cedar timber crib jutting from a low West Bay shoal, crowned with sun-bleached pine driftwood stacked dry above the waves.',
 props:[
  {type:'woodpile',x:0,z:0,a:.2},
  {type:'stones',x:-2,z:-1,a:.1},
  {type:'crates',x:2,z:0,a:-.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'crib-driftwood',x:1,z:1,y:.4,label:'Gather sound cedar from the bleached crib deck',text:'Three clean lengths of seasoned cedar timber and a coiled hand-line with dried fish wait atop the dry crib stones.',give:{wood:3,fish:1}}
 ]
}

const heronGraniteShelf = {
 id:'heron-granite-shelf',size:'stop',kind:'Granite shoal',on:'island',
 name:'Heron Granite Shelf',x:-24551,z:2512,yaw:0,r:16,wild:true,
 text:'A low sun-warmed slab of pink granite leans out into the eastern shoals of West Bay. An old driftwood bench faces the reed channel where great blue herons fish in silence.',
 sight:[[0,20,14]],
 buildings:[],
 props:[
  {id:'heron-bench',type:'bench',x:0,z:1.2,a:0},
  {type:'rowboat',x:2.8,z:2.8,a:.35},
  {type:'stones',x:-3.2,z:-1.2,a:.1}
 ],
 paths:[[0,8,0,1.8,1.0]],
 doings:[
  {id:'heron-seat',do:'sit',x:-2.2,z:2.6,a:0,y:.24,flag:'heron-watched',
   label:'Sit on the warm pink slab',
   lines:[
    'A tall grey heron stands motionless in the reeds twenty paces out, mirrored clean in the calm bay.',
    'The granite stays warm under your palms long after the sun drops behind the western pines; the heron lifts once and settles two rocks closer.',
    'Nothing moves on the shoal except the slow drift of pollen and a single minnow ring.'
   ],
   rain:'Soft rain stipples the reed channel while the heron folds its neck tight against the grey.',
   night:'Silver moonlight lies flat across the shallow shelf; somewhere out in the reeds a bittern pumps twice.'}
 ],
 finds:[
  {id:'heron-tackle',x:2,z:0,y:.4,label:'Open the waxed tackle tin under the oar blade',text:'Inside sit two smoked fillets of perch and a tin of waterproofing tallow grease.',give:{fish:2,grease:1}}
 ]
}

const deadmanFerryPost = {
 id:'deadman-ferry-post',size:'stop',kind:'Old ferry landing',on:'shore',
 name:'Deadman Ferry Post',x:-34310,z:4780,yaw:0.39,r:15,
 text:'A thick cedar deadman timber iron-bolted into Big Cut bedrock where the first hand-hauled cable ferry tied off thirty years ago before moving upriver to Kestrel Point.',
 props:[
  {type:'stump',x:0,z:0,a:0},
  {type:'stones',x:-2,z:-1,a:.2},
  {type:'sign',x:2,z:-1,a:-.1}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'deadman-wrench',x:1,z:1,y:.4,label:'Check the oiled pouch wired to the cable bolt',text:'Wrapped against lake spray sit a solid set of rigging tools and a tin of cable grease.',give:{tools:1,grease:1}}
 ]
}

const portageTube4 = {
 id:'portage-tube-4',size:'stop',kind:'Wager islet',on:'island',
 name:'1889 Wager Biscuit Tin',x:-36257,z:6158,yaw:1.57,r:16,wild:true,
 text:'A pennanted white-pine islet rises out of Shanty Bay where a soldered brass biscuit tin rests beneath a cairn. Inside lies the pencil tally of every fast canoe crossing since 1889.',
 sight:[[0,18,12]],
 buildings:[],
 props:[
  {id:'wager-flag',type:'flag',x:0,z:-1.4,a:0},
  {type:'crates',x:-2.4,z:1.2,a:.2},
  {type:'stones',x:2.4,z:0,a:.1}
 ],
 paths:[[0,9,0,1.6,1.1]],
 doings:[
  {id:'sign-wager',do:'sign-on',x:0,z:1.8,sound:'page',shared:true,flag:'wager-signed',
   label:'Write your crossing time in the 1889 ledger',
   lines:[
    'You lift the stiff brass lid and add your name below forty pencilled crossings. Entry {all} now stands under the 1889 record of two hours fourteen.',
    'Your earlier pencil mark sits neat and dry under the wax paper; you add a second line and note the wind.',
    'Entry {all} in the old tin: somebody before you drew a small paddle and wrote “HEADWIND DOES NOT COUNT.”'
   ],
   rain:'You hunch over the oilcloth sheet so not a drop smudges the 1889 pencil record.',
   winter:'Frost sparkles inside the lid; you sign with stiff fingers as entry {all} across the ice.'}
 ],
 finds:[
  {id:'wager-purse-1889',x:0,z:1,y:.4,label:'Unlatch the 1889 canoe-wager biscuit tin',text:'Inside beneath a pewter plaque reading “FASTEST PADDLE ON WEST ARM, 1889” lie thirty sovereign gold coins, two bars of trail pemmican, and two sealed flasks of spruce cordial.',give:{gold:30,pemmican:2,cordial:2}}
 ]
}

const benchmarkDisc1 = {
 id:'benchmark-disc-1',size:'stop',kind:'Survey transit point',on:'bush',
 name:'H.K. Transit Cairn',x:-32580,z:-12000,yaw:-1.98,r:15,
 text:'A heavy brass survey disc bolted under a weathered sighting tripod on a high northwest granite crest, ringed by three white quartz cairn stones.',
 props:[
  {type:'telescope',x:0,z:0,a:.4},
  {type:'stones',x:-2,z:-1,a:.1},
  {type:'sign',x:2,z:-1,a:-.2,text:'NBS 1891'}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'disc-note-1',x:0,z:1,y:.3,label:'Read the stamped brass disc beneath the tripod',text:'Scratched round the brass rim: “N.B.S. #1, 1891. Follow the red burn nearly two miles west-southwest across three ridges to the squared witness stump where the twin pine splits the sky.” Beside it sits an unopened ink flask.',give:{ink:1,gold:4}}
 ]
}

const benchmarkDisc2 = {
 id:'benchmark-disc-2',size:'stop',kind:'Witness-tree blaze',on:'bush',
 name:'Witness-Tree Blaze',x:-35480,z:-11000,yaw:-2.7,r:15,
 text:'A waist-high squared red-pine witness stump on the northwest burn ridge, axe-blazed on its west face with surveyor scriber marks and a wedged garnet sample.',
 props:[
  {type:'stump',x:0,z:0,a:.2},
  {type:'bench',x:-2,z:1,a:.1},
  {type:'sign',x:2,z:-1,a:-.15,text:'Twin Pine Blaze'}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'disc-note-2',x:0,z:1,y:.3,label:'Inspect the scriber cuts in the witness stump',text:'Carved deep into the pitch-sealed face: “N.B.S. #2: Do not trust the needle near the rust iron; drop a mile and a half southwest toward the quiet granite beaver tarn and look for the compass stone.” A bright red garnet crystal rests in the kerf.',give:{garnet:1}}
 ]
}

const benchmarkDisc3 = {
 id:'benchmark-disc-3',size:'stop',kind:'Granite compass stone',on:'bush',
 name:'Tarn Compass Ledge',x:-37340,z:-9460,yaw:-0.58,r:15,
 text:'A broad flat granite slab beside a quiet beaver tarn chiselled with a true-north compass rose and hung with a nail-punched tin tag beside a cold storm lamp.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'lantern',x:2,z:0,a:0},
  {type:'woodpile',x:-2,z:-1,a:.3}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'disc-note-3',x:0,z:1,y:.3,label:'Unfold the nail-punched tin tag on the compass stone',text:'Stamped cleanly with a nail punch: “N.B.S. #3: A mile and a third west-by-north past the black spruce hollow, beside my winter core sledge and three pancake stones, lies the clean sample box. H.K.” A smooth lump of soapstone sits beneath.',give:{soapstone:1}}
 ]
}

const benchmarkCache = {
 id:'benchmark-cache',size:'stop',kind:'Prospector’s ore sledge',on:'bush',
 name:'H.K.’s Core-Sample Sledge',x:-39420,z:-9780,yaw:-2.94,r:15,
 text:'A stripped winter core-sledge parked beside three flat pancake-stacked granite slabs on a burnt-ridge pond, hiding the waxed canvas sample box from the 1891 survey.',
 props:[
  {type:'sledge',x:-2,z:0,a:.35},
  {type:'stones',x:0,z:0,a:.2},
  {type:'crates',x:2,z:0,a:-.1}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'hk-sample-cache',x:1,z:1,y:.4,label:'Lift the capstone off H.K.’s sample cache',text:'Dry and untouched inside oiled canvas lie three rich chunks of nickel ore, two pink garnets, a forged steel bar, and twenty-five gold coins from the 1891 syndicate.',give:{gold:25,nickel:3,garnet:2,bar:1}}
 ]
}

const runawayOxHollow = {
 id:'runaway-ox-hollow',size:'stop',kind:'Sunlit hollow',on:'bush',
 name:'Runaway Ox’s Hollow',x:-27620,z:5580,yaw:0,r:18,wild:true,
 text:'A warm hardwood hollow flattened deep in dry bracken holds a brass ox-bell, an empty cider keg, and one massive red ox who has no intention of pulling a plough again.',
 sight:[[-10,12,10],[0,14,10]],
 buildings:[],
 props:[
  {type:'stones',x:0,z:-1.6,a:.2},
  {type:'barrels',x:-2.4,z:1.2,a:.3},
  {type:'crates',x:2.6,z:1.2,a:-.2}
 ],
 paths:[[-8,11,-1,4,1.1],[-1,4,0,1.2,1.1]],
 beasts:[
  {kind:'ox',x:-2.6,z:-2.4,n:1,a:.5}
 ],
 doings:[
  {id:'fiddle-hector',do:'play',x:0,z:1.8,note:5,sound:'note',flag:'hector-hummed',heard:'runaway-ox-collar',
   label:'Hum a fiddle reel for Hector',
   lines:[
    'Hector lifts his broad red head out of the ferns, swings one ear toward your tune, and blows a warm gust of apple-sweet breath.',
    'He knows your whistle now; the great red ox nudges the empty cider stave twice with his horn and settles deeper into the sun.',
    'Not a step toward the road, only a contented rumble deep in his ribs while the hardwood leaves rustle overhead.'
   ],
   rain:'Hector stays tucked dry under the maple boughs, blinking slowly at every drop.',
   night:'Two quiet eyes shine low in the bracken; the brass bell beside the barrel catches a pale spark.'}
 ],
 finds:[
  {id:'hector-bell-cache',x:0,z:1,y:.4,label:'Pick up the brass ox-bell and intact pie tin',text:'Beside Hector’s shed brass collar-bell lie two warm-spiced tourtières sealed in tin, a strip of harness leather, and a sixteen-coin reward purse dropped in the moss.',give:{gold:16,tourtiere:2,leather:1}}
 ]
}

const finnishChoirStage = {
 id:'finnish-choir-stage',size:'stop',kind:'Stone terrace',on:'bush',
 name:'Finnish Choir Stage',x:-42600,z:-10600,yaw:0,r:18,wild:true,
 text:'A half-ring of dry-stacked granite faces a tall singing cliff in the far spruce bush. An old timber-camp tenor keeps a birch fire glowing beside two pine benches.',
 sight:[[0,16,12]],
 buildings:[],
 props:[
  {type:'stones',x:0,z:-2.8,a:0},
  {id:'choir-west',type:'bench',x:-2.6,z:1.8,a:.25},
  {id:'choir-east',type:'bench',x:2.6,z:1.8,a:-.25},
  {id:'choir-fire',type:'fire',x:0,z:3.6,a:0},
  {type:'lantern',x:3.4,z:-.4,a:0}
 ],
 paths:[[0,11,0,3.6,1.1],[0,3.6,-2.6,1.8,1.0],[0,3.6,2.6,1.8,1.0]],
 doings:[
  {id:'sing-louder',do:'shout',words:'Laula kovempaa!',x:-1.8,z:.2,
   lines:['The granite wall throws your bass straight back through the spruce and holds it for tomorrow’s singers.']},
  {id:'call-sauna',do:'shout',words:'Sauna on kuuma!',x:1.8,z:.2,
   lines:['Every tree on the ridge rings once; Väinö nods and says the cliff remembers a good chorus a full lake day.']}
 ],
 finds:[
  {id:'choir-songbook-tin',x:0,z:0,y:.5,label:'Open the choir-master’s tin on the stone ledge',text:'Wrapped carefully beside hand-copied Kalevala hymn sheets sit a bottle of ink and a celebratory flask of berry cordial.',give:{cordial:1,ink:1}}
 ],
 people:[
  {id:'vaino',name:'Väinö Koskinen',sex:'m',age:64,craft:'choir tenor',
   looks:'knitted grey wool cap, pine pitch on his thumb, bright blue eyes above a white beard',temper:'warm',
   day:[[6,'choir-fire','boils coffee'],[9,'choir-west','hums harmony'],[13,[1.2,-.8],'tests cliff echo'],[17,'choir-east','copies verses'],[21,'choir-fire','warms kettle']],
   lines:{
    hello:[
     'Good stone here. Better acoustics than the Lutheran hall in Sudbury and nobody complains if we sing past midnight.',
     'Stand in front of the granite and give it a proper shout. Tomorrow the cliff will sing your own voice right back to you.',
     'Sixteen shantymen stacked these benches in ’92 after a wet week with no mail. Best Sunday we ever had.'
    ],
    again:[
     'Your note came back clear off the rock this morning while I was pouring coffee. Good lungs.',
     'Sit on the west bench; the spruce wind carries the harmony best from there.'
    ],
    evening:['When the air cools at dusk, one quiet hum reaches all the way to the beaver creek.'],
    rain:['Wet granite sings brighter than dry granite. Only the songbooks complain.'],
    winter:['Snow hushes the brush and leaves nothing but stone and voices. We used to sing through January with mittens on.'],
    known:['There is a singer who does not mumble! Give the cliff another verse before you leave.'],
    trouble:['Put that away, friend. Noise like that ruins a good stone wall for hours.'],
    about:[
     'East across the burn stands a bald granite bluff with iron rungs leaded into the cliff. Fine view if your knees like heights.',
     'Down on West Arm there is a whole parlour piano sitting on a reef. Somebody ought to row us out there in July.'
    ]
   }}
 ]
}

const canoeBuildingBed = {
 id:'canoe-building-bed',size:'stop',kind:'Canoe bed',on:'bush',
 name:'Canoe-Building Bed',x:-30620,z:-6860,yaw:0,r:18,wild:true,
 text:'Twenty driven white-cedar bending stakes outline a sixteen-foot hull on flat sand beside a quiet tarn. A master canoe-maker steams split cedar ribs over a low stone fire.',
 sight:[[0,16,12]],
 buildings:[],
 props:[
  {id:'rib-stack',type:'woodpile',x:-2.6,z:-1.4,a:.2},
  {id:'shave-horse',type:'sawhorse',x:2.6,z:0,a:-.3},
  {id:'hull-stones',type:'stones',x:0,z:2.2,a:.1},
  {id:'steam-fire',type:'fire',x:-3.2,z:2.6,a:0}
 ],
 paths:[[0,11,0,2.2,1.1],[0,2.2,2.6,0,1.0],[0,2.2,-3.2,2.6,1.0]],
 doings:[
  {id:'sight-ribs',do:'measure',x:.6,z:1.2,feet:16,flag:'hull-measured',
   label:'Sight along the cedar bending stakes',
   lines:[
    'Sixteen feet from stem to sternpost, every stake plumb by eye alone. Wabun taps a wet cedar rib into the curve without a single crack.',
    'Now the thwarts are lashed at {feet} feet and the sweet smell of warm spruce gum hangs over the sand bed.',
    'At {feet} feet the sheer rises clean at both ends; a hull light enough for one shoulder over any portage.'
   ],
   rain:'Rain beads off the raw birchbark sheets weighted flat under smooth beach cobbles.',
   winter:'Snow fills the stake ring like a ghost hull waiting for spring thaw.'}
 ],
 finds:[
  {id:'canoe-rib-bundle',x:0,z:0,y:.4,label:'Gather the seasoned cedar ribs and spruce gum',text:'Left weighted under flat stones sit two clean lengths of split cedar and two cakes of strained spruce gum.',give:{gum:2,wood:2}}
 ],
 people:[
  {id:'wabun',name:'Wabun Commanda',sex:'m',age:58,craft:'canoe-maker',
   looks:'curved crooked-knife in a rawhide sheath, resin-darkened thumbs, calm weathered face',temper:'steady',
   day:[[6,'steam-fire','heats pitch'],[9,'shave-horse','draws cedar ribs'],[13,'hull-stones','sets hull weights'],[17,'rib-stack','splits white cedar'],[21,'steam-fire','tends embers']],
   lines:{
    hello:[
     'Mind where you put your boot; that flat sand took two hours to level and a crooked floor makes a crooked canoe.',
     'White cedar splits straight if you listen to the grain instead of forcing the knife. Have a look along the stakes.',
     'Iron nails rot the bark in three seasons. Split spruce root and warm pitch last longer than the man who paddles it.'
    ],
    again:[
     'You walked around the stake ring without kicking a single peg. Welcome back to the bed.',
     'Got three more ribs steamed since you were here. The curve holds true right to the bow.'
    ],
    evening:['When the tarn goes flat as tin at sunset, you can hear a cedar shaving curl from ten paces.'],
    rain:['Damp weather keeps the birchbark supple. Good afternoon for sewing seams.'],
    winter:['In winter I peel nothing; I only walk the swamp and mark the straight winter-cut cedar for May.'],
    known:['You have an eye for sheer line. When this hull touches water next week, come try the stern paddle.'],
    trouble:['Keep weapons off the building bed. My crooked-knife is the only steel needed here.'],
    about:[
     'North-west up on the bald rock, fire-watchers leaded iron rungs straight into the cliff. You can see half the district from up there.',
     'Down on West Arm there is a fellow with stilts for the mud carry. Never needed stilts with a forty-pound birch canoe.'
    ]
   }}
 ]
}

const ironRungOutcrop = {
 id:'iron-rung-outcrop',size:'stop',kind:'Fire-watch bluff',on:'bush',
 name:'Iron-Rung Fire Bluff',x:-31300,z:-10560,yaw:0.86,r:16,wild:true,
 text:'Forged iron climbing rungs climb a bald granite bluff high above miles of black spruce. A weathered brass fire-finder arrow crowns the wind-scoured cairn.',
 sight:[[0,18,14],[14,0,10]],
 buildings:[],
 props:[
  {id:'watch-cairn',type:'stones',x:0,z:0,a:.1},
  {type:'telescope',x:1.8,z:-1.4,a:-.3},
  {type:'lantern',x:-2.2,z:1.2,a:0}
 ],
 paths:[[0,10,0,1.8,1.1]],
 doings:[
  {id:'sight-smoke',do:'turn',x:1.4,z:.4,shared:true,flag:'ridge-sighted',heard:'blueberry-barren',
   label:'Swing the fire-finder arrow along the ridges',
   lines:[
    'The iron pointer sweeps clean across forty miles of unbroken green spruce; only a thin blue thread rises far south-west from a camp stove.',
    'Bearing {all} logged on the cairn slate: haze over the West Arm narrows, clear air all the way to the burnt blueberry ridge.',
    'A red-tailed hawk hangs level with your hat brim twenty feet off the cliff edge and does not blink.'
   ],
   rain:'Low grey cloud swallows the spruce canopy ten yards below the bluff; no fire starts in this.',
   night:'Under a clear vault of stars, two tiny orange campfires wink far out in the black timber.'}
 ],
 finds:[
  {id:'firewatch-ration',x:.9,z:7,y:.4,label:'Open the lookout’s dry signal locker',text:'Protected from snowmelt inside an iron tin sit a bar of trail pemmican and two flasks of signal-lantern oil.',give:{pemmican:1,oil:2}}
 ]
}

const blueberryBarren = {
 id:'blueberry-barren',size:'stop',kind:'Berry ridge',on:'bush',
 name:'Burnt-Ridge Blueberry Barren',x:-41400,z:-7400,yaw:0,r:16,wild:true,
 text:'An open sun-baked granite ridge swept clean by an old bush fire glows blue-green with low wild berry scrub. One weathered bench faces south across miles of quiet pine.',
 sight:[[0,20,14]],
 buildings:[],
 props:[
  {id:'barren-bench',type:'bench',x:1.8,z:1.2,a:-.2},
  {type:'crates',x:-1.4,z:-.6,a:.2},
  {type:'stones',x:-3.2,z:-1.6,a:.1}
 ],
 paths:[[0,10,0,1.4,1.0]],
 doings:[
  {id:'barren-seat',do:'sit',x:-1.8,z:2.4,a:0,y:.24,flag:'barren-rested',
   label:'Sit on the sun-warmed granite',
   lines:[
    'Warm wind carries the sweet smell of ripe lowbush berries across the open rock while two broad-winged hawks circle above the valley.',
    'Your fingers are still purple from the first visit; a cedar waxwing drops onto the far stone and steals three berries under your nose.',
    'Nothing but warm pink granite, dry moss, and the slow shadow of clouds crossing the timber below.'
   ],
   rain:'Warm rock steams lightly under the first fat drops and turns every berry leaf dark emerald.',
   night:'The open ridge holds a full bowl of stars from horizon to horizon, with not a single tree in the way.'}
 ],
 finds:[
  {id:'berry-baskets',x:0,z:1,y:.4,label:'Harvest the ripe berries beside the ash baskets',text:'Plump, sun-warmed lowbush blueberries fill your pack by the handful in under a minute.',give:{berries:5}}
 ]
}

const herbalistStones = {
 id:'herbalist-stones',size:'stop',kind:'Herb ledges',on:'bush',
 name:'Herbalist’s Drying Ledges',x:-27200,z:-8600,yaw:2.62,r:15,
 text:'Broad sun-heated slabs of grey shield rock north of Oakmere ringed with wild white yarrow, pungent juniper brush, and tied cedar herb-drying hurdles.',
 props:[
  {type:'stones',x:0,z:0,a:.1},
  {type:'bench',x:-2,z:1,a:.2},
  {type:'crates',x:2,z:-1,a:-.2}
 ],
 paths:[[0,-2,0,10,1.0]],
 finds:[
  {id:'dried-simples',x:1,z:1,y:.4,label:'Collect the cured herb bundles off the warm ledge',text:'Neatly tied with basswood twine sit crisp bundles of wild yarrow, juniper berries, and willow-bark tea.',give:{yarrow:3,juniper:2,willowtea:1}}
 ]
}

const leaningTableRock = {
 id:'leaning-table-rock',size:'stop',kind:'Balanced erratic',on:'bush',
 name:'Leaning Table Rock',x:-41800,z:2500,yaw:0,r:16,wild:true,
 text:'A massive ice-shoved granite boulder balances dry on three cobbles, roofing a hearth of birch wood. A shaggy white bush goat has claimed the warm ledge as her own.',
 sight:[[0,16,10]],
 buildings:[],
 props:[
  {type:'stones',x:0,z:-1.4,a:.2},
  {type:'woodpile',x:-2.2,z:1.2,a:.1},
  {type:'fire',x:2.2,z:2.2,a:0}
 ],
 paths:[[0,10,0,1.6,1.1]],
 beasts:[
  {kind:'goat',x:-2.8,z:-1.8,n:1,a:.7}
 ],
 doings:[
  {id:'test-erratic',do:'knock',x:0,z:.6,answer:1,flag:'table-rock-tested',
   label:'Tap the underside of the balanced slab',
   lines:[
    'The ten-ton rock answers with a solid, dead thud that has not shifted an inch since the glaciers melted. The white goat blinks unimpressed.',
    'On your second knock the goat trots straight over to your birch stack and plants both front hooves on the driest log before you can sit.',
    'Cool dry air breathes from the hollow underneath; somebody has chalked a fresh rain-tally beneath the overhang.'
   ],
   rain:'Not a single drop reaches the hearth under the granite roof; the goat stands smugly dry beside the coals.'}
 ],
 finds:[
  {id:'erratic-shelter-cache',x:0,z:1,y:.4,label:'Reach beneath the dry granite overhang',text:'Kept bone-dry under the giant boulder sit three armloads of seasoned birch wood and a waxed parcel of bannock.',give:{wood:3,bannock:1}}
 ]
}

const abandonedRootCellar = {
 id:'abandoned-root-cellar',size:'stop',kind:'Ridge cellar',on:'bush',
 name:'Old Ridge Root Cellar',x:-39400,z:9000,yaw:0,r:16,wild:true,
 text:'An intact dry-stone root cellar lies dug into a burnt sandy ridge behind a heavy iron-hinged cedar door. Two speckled hens scratch peacefully in the clover beside the threshold.',
 sight:[[0,16,10]],
 buildings:[],
 props:[
  {type:'stones',x:0,z:-1.4,a:.1},
  {type:'barrels',x:-2.4,z:1.2,a:.2},
  {type:'crates',x:2.4,z:1.2,a:-.2}
 ],
 paths:[[0,10,0,1.6,1.1]],
 beasts:[
  {kind:'hen',x:2.8,z:-1.6,n:2,a:-.6}
 ],
 doings:[
  {id:'knock-cellar',do:'knock',x:0,z:1.6,answer:1,flag:'cellar-checked',
   label:'Knock on the iron-hinged cellar door',
   lines:[
    'A cool draught of damp sand and cedar breathes through the latch crack, and the speckled hens hurry over hoping for oats.',
    'The second visit shows a fresh chalk date on the doorframe: somebody swapped out a jar of spruce pickles since yesterday.',
    'Deep underground coolness answers your knuckles; twenty degrees cooler inside than the sunny ridge.'
   ],
   winter:'Snow drifts flush to the lintel, yet the latch turns warm to the bare thumb.'}
 ],
 finds:[
  {id:'cellar-crocks',x:0,z:1,y:.4,label:'Lift the cool stone crocks inside the cellar door',text:'Stored cool out of the summer heat sit three tins of preserved trail food and two jars of granulated maple sugar.',give:{food:3,sugar:2}}
 ]
}

const mapleArchStones = {
 id:'maple-arch-stones',size:'stop',kind:'Sugar-bush arch',on:'bush',
 name:'Maple-Sugar Arch',x:-31800,z:8000,yaw:0,r:18,wild:true,
 text:'A U-shaped dry-stone boiling arch stands under tall sugar maples with a black syrup kettle set over its throat. A sugar-maker splits dry birch kindling beside the stack.',
 sight:[[-10,12,10],[0,14,10]],
 buildings:[],
 props:[
  {id:'sugar-arch',type:'stones',x:0,z:-.6,a:.1},
  {id:'syrup-kettle',type:'kettle',x:0,z:1.6,a:0},
  {id:'birch-rick',type:'woodpile',x:-2.8,z:-1.2,a:.3},
  {id:'arch-fire',type:'fire',x:2.8,z:2.4,a:0},
  {id:'sugar-bench',type:'bench',x:-3.2,z:2.8,a:.35}
 ],
 paths:[[-8,11,0,3.2,1.1],[0,3.2,0,1.6,1.1],[0,3.2,-3.2,2.8,1.0]],
 doings:[
  {id:'stoke-arch',do:'light',x:0,z:2.6,sound:'sizzle',shared:true,flag:'arch-stoked',
   label:'Tuck dry birch bark under the syrup kettle',
   lines:[
    'Birch curls flare bright orange under the iron belly; sweet maple steam lifts straight into the green canopy.',
    'Boiling batch {all}: Aline dips a cedar paddle to test the apron and says the amber is thickening right on schedule.',
    'Popping sparks dance along the stone throat while the whole maple hollow smells like warm April.'
   ],
   rain:'Damp leaves hiss along the stone flue before the birch bark catches and pushes steady sweet steam.',
   winter:'Cold air turns the kettle plume into a towering white cloud visible half a mile through the bare trunks.'}
 ],
 finds:[
  {id:'sugarbush-tin',x:2,z:0,y:.4,label:'Open the waxed sugar-maker’s syrup tin',text:'Sealed tight with beeswax inside a birchbark box sit dark amber maple syrup and two bricks of maple sugar.',give:{maple:2,sugar:2}}
 ],
 people:[
  {id:'aline',name:'Aline Desjardins',sex:'f',age:51,craft:'sugar-maker',
   looks:'birch-bark apron tied over wool skirt, cedar skimming ladle, soot smudge on one cheekbone',temper:'brisk',
   day:[[6,'arch-fire','rakes embers'],[9,'syrup-kettle','skims foam'],[13,'sugar-bench','eats dark bread'],[16,'birch-rick','splits kindling'],[20,'arch-fire','banks stone arch']],
   lines:{
    hello:[
     'Keep the wood dry and split fine. Big green logs boil slow and make dark bitter syrup fit only for bears.',
     'Forty buckets of sap for one gallon of gold, and every drop tastes better boiled under open maples than inside four walls.',
     'Tuck a strip of birch under the arch if your hands are cold; the kettle never minds a little help.'
    ],
    again:[
     'You stoked it clean last time, no smoke in my eyes at all. Take a look at the colour on that foam today.',
     'Still carrying the smell of woodsmoke on your coat? Good, that keeps the blackflies honest.'
    ],
    evening:['Best hours for boiling are after supper when the wind drops and the stones hold steady heat.'],
    rain:['A little rain slows the sap run, never stops a good dry-stone arch once the throat is hot.'],
    winter:['February is when I haul the birch stack in on a hand-sledge. By late March every maple here starts to sing.'],
    known:['There is a traveller who knows dry birch from rotten poplar! Sit on the bench a minute.'],
    trouble:['Keep that iron clear of my cast-iron kettle! Crack a boiling pan out here and the whole spring is lost.'],
    about:[
     'West of here an old stone root cellar sits dug into the burnt sand ridge. Stays cool as a church basement in August.',
     'South on the creek the old timber splash dam still holds water if you give the gate wheel a heave.'
    ]
   }}
 ]
}

const sluiceGateCreek = {
 id:'sluice-gate-creek',size:'stop',kind:'Splash dam',on:'bush',
 name:'Splash-Dam Sluice',x:-33000,z:13600,yaw:0,r:16,wild:true,
 text:'Weathered squared timbers of an old log-drive splash dam straddle a rocky creek above the French River. Water leaks in silver threads past the heavy cedar gate.',
 sight:[[0,16,12]],
 buildings:[],
 props:[
  {id:'dam-walk',type:'footbridge',x:0,z:0,to:[0,5]},
  {type:'woodpile',x:-2.6,z:-1.2,a:.2},
  {type:'crates',x:2.6,z:1.2,a:-.1},
  {type:'stones',x:-3.2,z:3.8,a:.5}
 ],
 paths:[[0,10,0,5,1.1],[0,-5,0,0,1.1]],
 doings:[
  {id:'lift-sluice',do:'turn',x:0,z:5.4,sound:'plunge',shared:true,flag:'sluice-lifted',
   label:'Heave the cedar sluice gate',
   lines:[
    'The soaked plank groans upward two inches and a white boil of tea-coloured water thunders down the rocky chute.',
    'Release {all}: the stranded pine butts below the apron jostle loose with a hollow clack and swing three feet downstream.',
    'Foam climbs the mossy sill and settles back into a cool steady rush through the cedar cracks.'
   ],
   winter:'Thick blue ice seals the timber apron tight; only a muffled trickle sings underneath.'}
 ],
 finds:[
  {id:'sluice-iron',x:1,z:-1,y:.4,label:'Check the river-driver’s iron spike box',text:'Wedged behind the timber sill sit a forged iron log-wedge and two stout oak sluice pegs.',give:{wedge:1,peg:2}}
 ]
}

const beaverFootCrossing = {
 id:'beaver-foot-crossing',size:'stop',kind:'Beaver-dam crossing',on:'bush',
 name:'Beaver-Dam Foot Crossing',x:-25820,z:6780,yaw:2.62,r:15,
 text:'A broad, solid old beaver dam across a mossy creek south of Thornweir, flanked by gnawed aspen stumps and crowned with two flat-adzed cedar walking poles.',
 props:[
  {type:'footbridge',x:0,z:0,to:[0,5]},
  {type:'stump',x:-2,z:-1,a:.2},
  {type:'barrels',x:2,z:1,a:-.2}
 ],
 paths:[[0,-2,0,10,1.0]],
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
