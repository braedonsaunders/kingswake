// Region B: West Bay, West Reach, Cairn, Lamp, Sturgeon country and the south shore (x -24000 to -11000).
// History notes used from docs/history.md:
// - Lavigne & Verner Quebec/Michigan families: https://baladodiscovery.com/circuits/1109/poi/12502/lavigne-welcome-sign
// - Cache Bay & Sturgeon Falls warping tugs: https://en.wikipedia.org/wiki/Cache_Bay,_Ontario
// - Lake Nipissing sturgeon fishery & caviar (1900-1908): https://baladodiscovery.com/circuits/1109/poi/12507/the-sturgeon

import {ST_CHARLES_CREAMERY_ON} from './sw-country.js'

export default [
 // ---- VILLAGES ------------------------------------------------------------------------
 {id:'riviere-aux-joncs',size:'village',kind:'Farming parish',on:'road',
  name:'Rivière-aux-Joncs',x:-13100,z:-14000,yaw:.12,r:56,
  text:'Twelve French-speaking dairy families cleared these flats north of Cache Bay and built a two-storey bandstand straight around a live white pine so nobody had to take an axe to it.',
  buildings:[
   {id:'chapel',type:'chapel',x:-5.5,z:-15.5,a:.28,name:'Chapelle Saint-Jean',paint:0xdfd8c6,seed:11,open:true},
   {id:'bandstand',type:'bandstand',custom:'pine-bandstand',x:0,z:0,a:0,name:'The Pine Bandstand',paint:0xc8b896,seed:12,open:true},
   {id:'store',type:'store',x:-12.5,z:-5.8,a:1.35,name:'Magasin Desrosiers',paint:0x7e4d3a,seed:13,open:true},
   {id:'inn',type:'inn',x:12.8,z:-5.8,a:-1.35,name:'Auberge du Trèfle',paint:0x8c5a3c,seed:14,open:true},
   {id:'school',type:'school',x:-12.5,z:4.8,a:1.62,name:'École du Rang',paint:0xc47b6a,seed:15,open:true},
   {id:'smithy',type:'smithy',x:12.2,z:5.2,a:-1.62,name:'Forge Lavoie',paint:0x544a42,seed:16,open:true},
   {id:'barn1',type:'barn',x:-17.5,z:-16.5,a:.72,name:'Grange Bouchard',paint:0x863b2c,seed:17,open:false},
   {id:'barn2',type:'barn',x:11.5,z:-19,a:-.52,name:'Grange Gagnon',paint:0x7d3528,seed:18,open:false},
   {id:'house1',type:'house',x:-9.5,z:14,a:1.15,name:'Maison Bouchard',paint:0xd8ccb4,seed:19,open:false},
   {id:'house2',type:'house',x:9.5,z:14,a:-1.15,name:'Presbytère',paint:0xcfd6d2,seed:20,open:false}
  ],
  props:[
   {id:'well',type:'well',x:-5.2,z:6.2,a:0},
   {id:'sign',type:'sign',x:3.2,z:22.5,a:.12},
   {id:'garden',type:'garden',x:-7.8,z:20.2,w:5.6,d:4.2,a:0},
   {type:'garden',x:7.8,z:20.2,w:5.6,d:4.2,a:0},
   {type:'garden',x:-12,z:9.8,w:4.6,d:3.4,a:0},
   {type:'garden',x:1.8,z:-14.5,w:4.8,d:3.6,a:0},
   {id:'hives',type:'beehives',x:-16.5,z:-10.2,a:.4},
   {type:'washing',x:-13.5,z:18.5,a:.35},
   {id:'wagon',type:'cart',x:6.4,z:9.8,a:-.45},
   {type:'woodpile',x:12.5,z:10.2,a:1.57},
   {type:'woodpile',x:-6.8,z:10.4,a:0},
   {id:'trough',type:'trough',x:8.0,z:4.8,a:0},
   {id:'hitch',type:'hitch',x:6.8,z:-3.2,a:1.57},
   {id:'bench1',type:'bench',x:4.4,z:4.8,a:-.65},
   {id:'bench2',type:'bench',x:-4.4,z:-4.8,a:.7},
   {id:'butter-kegs',type:'barrels',x:-7.2,z:-7.8,a:.2},
   {type:'crates',x:-7.4,z:2.4,a:.2},
   {type:'barrels',x:5.2,z:17.2,a:-.2},
   {type:'lantern',x:3.2,z:18.5,a:0},
   {type:'lantern',x:-3.2,z:18.5,a:0},
   {type:'lantern',x:-5.6,z:9.8,a:0},
   {type:'lantern',x:5.6,z:9.8,a:0},
   {type:'lantern',x:-4.0,z:-9.5,a:0},
   {type:'lantern',x:4.0,z:-9.5,a:0},
   {id:'piano',type:'piano',x:1.45,z:-.55,a:-.6},
   {type:'flag',x:3.6,z:-10.8,a:0},
   {type:'fence',x:-12.5,z:23.2,to:[-3.8,23.2]},
   {type:'fence',x:-3.8,z:23.2,to:[-3.8,18.2]},
   {type:'fence',x:3.8,z:23.2,to:[12.5,23.2]},
   {type:'fence',x:3.8,z:23.2,to:[3.8,18.2]},
   {type:'fence',x:-14.5,z:11.6,to:[-8.8,11.6]},
   {type:'fence',x:8.8,z:11.4,to:[14.5,11.4]},
   {type:'fence',x:-14.8,z:-.4,to:[-9.6,-.4]},
   {type:'fence',x:9.6,z:-.4,to:[14.8,-.4]},
   {type:'fence',x:-1.5,z:-12.2,to:[4.8,-12.2]},
   {type:'grindstone',x:8.2,z:7.2,a:.4},
   {type:'table',x:7.0,z:-7.8,a:0},
   {type:'scarecrow',x:-9.5,z:20.6,a:.3}
  ],
  paths:[[0,-13,0,54,2.0],[-10,-5.5,10,-5.5,1.5],[-10,5.2,10,5.2,1.5],[-7.5,14,7.5,14,1.4],[-5,-11,0,-5.5,1.2],[7.5,-11,0,-5.5,1.2],[-13,-12,-9,-5.5,1.2]],
  beasts:[{kind:'cow',x:-19.5,z:-6,n:3},{kind:'hen',x:-5.5,z:18.5,n:6},{kind:'horse',x:15.5,z:-12,n:2},{kind:'dog',x:4.5,z:7.5,n:1},{kind:'cat',x:-5.5,z:3.2,n:1}],
  finds:[
   {id:'pine-tin',x:2,z:2,y:.9,label:'Check under the bandstand rail',text:'A dented brass tobacco tin wedged behind a cedar strut holds four coins and a choir part marked DO NOT SING SHARP in furious pencil.',give:{gold:4,ink:1}}
  ],
  people:[
   {id:'octave',name:'Father Octave Pelletier',sex:'m',age:64,role:'priest',
    looks:'lean, chalk dust on his cassock cuffs, spectacles tied with twine',temper:'dry',
    day:[[6,'chapel','sweeps the chancel'],[8,[-2.5,5.5],'greets parishioners'],[12,[-2.5,-8.5],'reads breviary by chapel'],[16,[3.2,-7.5],'walks the parish green'],[20,'house2','writes sermons'],[22,'home']],
    home:'house2',
    lines:{
     hello:['Hold a clean high D and the left bench is yours, mon enfant. Otherwise sit by the stove where only God hears you.','Cousin Fortin built a nave for four hundred and got twelve. Me, I asked for a roof and got a live white pine. Merci!','Wipe your boots on the mat. Mélina scrubbed those boards with lye and remembers every single heel print.'],
     again:['Ouf! TABARNAC! My toe on that pine root! Mon Dieu, forget you heard that, I beg you! Come inside before vespers!','Still travelling light? That makes two of us, counting the parish collection plate.'],
     evening:['Listen to Évariste up in the pine. I told him sacred music after seven, so he plays jigs very slowly and calls them hymns.'],
     rain:['The pine catches half the rain and dumps the rest straight down my collar when I step out. A test of patience, ça.'],
     winter:['Last January it made so cold the holy water froze solid in six minutes. Me, I preached with my mittens on.'],
     known:['You have been good to this rang. I put your name on the quiet list, the one without the fines.'],
     trouble:['Put that away, mon fils, before you chip my cedar steps.','If you want an argument, go debate the 1889 thaw with Onésime.'],
     about:['Alcide built that bandstand without a single iron nail touching the trunk. He checks the bark every Sunday like a doctor.','Agnès has been fierce since her butter kegs came back from Lamp smelling of stove ash.']
    }},
   {id:'solange',name:'Solange Desrosiers',sex:'f',age:47,role:'storekeeper',
    looks:'sharp-chinned, starched collar, brass pencil clipped to her apron',temper:'brisk',
    day:[[7,[-6.8,-4.2],'opens shutters and sweeps porch'],[10,'store','keeps counter'],[14,[-6.2,-7.5],'weighs butter kegs'],[17,'well','fetches water'],[19,'store','balances books'],[22,'home']],
    home:'store',
    trade:{sells:{grain:2,food:2,sugar:4,cloth:5,bannock:3,oatcakes:4},buys:{furs:6,meat:4,berries:2,maple:6}},
    lines:{
     hello:['Cash in the tin, credit in the red book, and secret plug tobacco in the blue book behind the tea. Pas un mot, eh!','In or out, tabarnac, the flies don’t pay rent here! Close the screen and tell me what you’re short of.','Fresh oatcakes on the left, dry salt on the right. Don’t lean on my butter scales, she holds a grudge.'],
     again:['You again! Forgot the sugar, or you ate all my oatcakes before the bend, ostie de gourmand?','Count your change before you leave the porch. Me, I never make mistakes, that’s why folks check twice.'],
     evening:['Shutters close at nine sharp, c’est fini. Anything you need after that better be on fire.'],
     rain:['Wipe the mud off your cuffs, viarge! Last teamster tracked half the Sturgeon road onto my calico bolt!'],
     winter:['Double flour and lard for the shanties when it makes cold. Everybody gets polite once snow hits the sill.'],
     known:['I keep the good maple sugar under the counter for folks who pay straight. You qualify.'],
     trouble:['Touch one tin off my shelf, crisse, and Gédéon shoes your boots while your feet are still inside!','Out of my doorway before I call the whole rang, tabarnac!'],
     about:['Arthur Pendergast over at Boompoint writes a very neat bill and weighs a very short pound.','Philomène tells me everybody’s business before their horse finishes drinking at the trough.']
    }},
   {id:'honore',name:'Honoré Beauchamp',sex:'m',age:55,role:'innkeeper',
    looks:'broad belly, flour on his knuckles, red knitted sash',temper:'warm',
    day:[[6,'inn','stokes the range'],[9,[6.2,-6.0],'sets outdoor benches'],[11,'inn','serves noon soup'],[14,[6.2,-6.0],'chats with travellers'],[18,'bench1','smokes a clay pipe'],[21,'inn','pours spruce beer'],[23,'home']],
    home:'inn',
    trade:{sells:{tourtiere:6,peasoup:4,sprucebeer:3,stew:4},buys:{meat:4,fish:3,berries:2}},
    lines:{
     hello:['Sit down before your knees lock up, mon ami! Tourtière just left the oven and her crust cracks like November ice!','Half the men from Lamp ride up just to eat without coal smoke! Take a bowl of my pea soup. Best on the lake, and I fight anybody!','Hang your hat on the antler by the door. The dog only chews the ones left on the floor, voyons.'],
     again:['You smelled my nutmeg from the road, eh? Tell Odette at Kestrel Ferry her pea soup is just yellow water, tabarnac!','Back for a second mug? Careful, mon vieux, the spruce beer kicks like a mule this batch.'],
     evening:['Best hour in the parish. Cows are milked, forge is cool, and nobody can prove who owes who a dime.'],
     rain:['Rain is good for my taproom, mon ami. Nobody rides past a hot stove when their collar is soaked through.'],
     winter:['When it makes cold from the north, I double the yellow peas in the pot and stop counting the sleds tied outside.'],
     known:['Your seat by the window is still open. Best draft-free corner in the house.'],
     trouble:['Not in my taproom, ostie! Take your circus out to the mud!','Drop the iron, crisse, or this cast skillet meets your toe!'],
     about:['Old Onésime drinks one mug a night and spends two hours explaining why Zéphirin Beaudoin read the 1889 calendar upside down.','Théophile swears he could drive his hay wagon blindfolded to Cache Bay, though his left wheel disagrees.']
    }},
   {id:'gedeon',name:'Gédéon Lavoie',sex:'m',age:49,role:'blacksmith',
    looks:'thick forearms, singed leather apron, soot stripe over one brow',temper:'blunt',
    day:[[6,'smithy','lights the bellows'],[8,[7.2,6.6],'shapes wagon tires'],[13,'inn','eats pea soup'],[14,[7.2,5.0],'shoes farm horses'],[19,'smithy','banks the coals'],[21,'home']],
    home:'smithy',
    trade:{sells:{tools:7,wedge:4,bar:5,peg:2},buys:{ore:4,wood:2}},
    lines:{
     hello:['Keep your fingers off dark iron, tabarnac! She looks cold five minutes before she is. What broke on you?','Crooked axle, loose tire, or dull axe? Lay her on my anvil and stop apologising for how you used her, voyons!','My girl Flavie just quieted a gelding that kicked three men in the ditch. No idea where she got that temper, eh.'],
     again:['Back already? Either you hit another granite ledge, or my weld held and you brought a friend, eh?','Stand clear of the sparks. Good linen catches fire quicker than pride.'],
     evening:['Bellows are banked, close the light. Unless a wagon sits on three wheels, she waits for daylight.'],
     rain:['Steam off a hot iron tire smells sweet in the rain. Only good thing about a wet Tuesday, ostie.'],
     winter:['Sharp caulks for every mare on the road when it makes cold. Ice turns a fine horse into a wheelbarrow.'],
     known:['Good hands on you. I keep a clean billet set aside for work that actually earns it.'],
     trouble:['Me, I swing a four-pound hammer ten hours a day, crisse. Think twice!','Step off my apron before I test these tongs on your ear, tabarnac!'],
     about:['Tomaso down at Boompoint hammers iron like he is conducting an orchestra. Good rivets, too much singing.','Alcide will not let me near his pine bandstand with a single wrought bolt. Says iron poisons the sap.']
    }},
   {id:'celestine',name:'Célestine Morin',sex:'f',age:29,role:'schoolmistress',
    looks:'ink on her thumb, dark wool skirt, brass handbell in her pocket',temper:'exact',
    day:[[7,[-6.8,5.2],'rings handbell on porch'],[9,'school','teaches class'],[15,'bandstand','corrects copybooks'],[18,[-4.5,11.5],'walks home by gardens'],[21,'home']],
    home:'house2',
    lines:{
     hello:['Saperlipopette! Nineteen pupils, three inkwells, and four chalk sticks vanished before recess! Seen a boy drawing fish?','We read French before noon and English after, so no timber buyer ever cheats them in either tongue, c’est clair!','Watch the porch step, câline de bine! The smallest Desrosiers boy greased her with tallow to watch me skate!'],
     again:['Softly past the window before three, s’il vous plaît! One cart rattles by and nineteen noses leave the slate.','My copybooks are graded if you want a word without sixteen pairs of ears listening in.'],
     evening:['I love my schoolhouse at dusk when chalk dust settles and nobody asks how to spell Nipissing.'],
     rain:['Maudit rain! Wet wool smells like nineteen sheep packed round one stove. Open the door wide if you step in.'],
     winter:['When it makes cold, the children arrive on snowshoes and stack them like kindling by the woodbox.'],
     known:['You actually read signs before walking past them. I wish I could lend you to my third row as an example.'],
     trouble:['Put that down at once, tabarnouche! Do not make me ring the school bell for the whole village!','Step away from my schoolhouse, tout de suite!'],
     about:['Father Octave pretends he does not listen to the arithmetic drill, then corrects my long division over supper.','Flavie learned to read maps faster than any boy I taught. She is already planning roads nobody has cut yet.']
    }},
   {id:'agnes',name:'Agnès Bouchard',sex:'f',age:58,role:'dairywoman',
    looks:'red cheeks, heavy knitted shawl, strong wrists from the churn',temper:'fierce',
    day:[[5,'barn1','milks cows'],[7,'butter-kegs','packs butter'],[11,[-2.6,17.2],'tends kitchen garden'],[15,[-6.2,-3.5],'settles store accounts'],[19,[-4.8,16.2],'feeds the hens'],[21,'home']],
    home:'house1',
    trade:{sells:{food:2,grain:2},buys:{sugar:3,berries:2}},
    lines:{
     hello:['Sixty pounds of sweet salted butter a week, and somebody’s been cutting my kegs with grey stove ash.','Wash your hands at the well before you come near my firkins. I can smell horse grease at ten paces.','My late husband built that barn to outlast the railway. Nobody cheats a Bouchard butter tub and walks.'],
     again:['Still chasing leads, or just stopping by to see if my churn broke another paddle?','Smell that cream. Clean as snow when nobody meddles with the salt.'],
     evening:['Milk is strained and set in the cool tins. Now I have all evening to stay annoyed.'],
     rain:['Rain keeps the clover thick and the cream yellow. I only curse it when the lane turns to soup.'],
     winter:['Hay holds out till May if the barn roof stays tight and Théophile stops borrowing my forks.'],
     known:['Not one sour keg since you sorted that mess. There’s a clean crock of cream waiting in my cellar for you.'],
     trouble:['My pitchfork reaches further than you think!','Get away from my cows!'],
     about:['Clovis Verret over at the shingle mill bought cheap coarse salt from the same barge. Start by asking him who weighed the sacks.','Mélina makes fine cheese, though she treats a drafty door like an armed raid.']
    }},
   {id:'theophile',name:'Théophile Gagnon',sex:'m',age:42,role:'hay-carter',
    looks:'straw in his beard, worn leather braces, squint from the road glare',temper:'wry',
    day:[[6,[8.5,-11.5],'harnesses horses'],[8,[4.6,10.0],'checks wagon wheels'],[13,[6.2,-4.2],'eats dinner outside'],[15,[5.6,10.0],'greases wagon hubs'],[19,[4.6,13.5],'stacks cedar firewood'],[21,'home']],
    home:'barn2',
    lines:{
     hello:['Three ruts to Lamp are deep enough to swallow a goat. I named them after the three road commissioners, les tabarnacs.','If you are heading south by wagon, hug the birch side past the milepost. The ditch eats axles for breakfast.','Pressed hay weighs nothing until you load a ton of it and ask two mares to climb out of a hollow.'],
     again:['My wheels are still round, which puts me ahead of last Thursday.','Any new mudholes down toward Lamp? Tell me the worst first.'],
     evening:['Horses fed, traces hung, boots off. Nothing left to haul till sunrise.'],
     rain:['Rain turns the north road into cold porridge. I stay put and let the steamboats earn their coal.'],
     winter:['Best hauling of the year once the sleigh tracks freeze hard. A runner slides where a wheel weeps.'],
     known:['Good to see a face that knows which end of a trace hooks first.'],
     trouble:['Easy there! Spook my horses and you will be chasing two tons of hay across the parish!','Back off the wagon!'],
     about:['Marcel over at Boompoint coddles his bay mare like a duchess. Fine driver though.','Ovila Deschamps passed through last week with a cracked axle. Stubborn man would not stop till he crossed the bay.']
    }},
   {id:'alcide',name:'Alcide Arsenault',sex:'m',age:51,role:'carpenter',
    looks:'cedar shavings in his cap, brass folding rule in his breast pocket',temper:'fussy',
    day:[[6,[-3.5,2.5],'opens tool chest'],[7,'bandstand','checks pine collar joints'],[11,[-3.2,2.8],'planes cedar rail'],[15,[3.2,2.8],'fits oak wedges'],[18,[5.8,-8.4],'drinks one mug'],[21,'home']],
    home:'house1',
    trade:{sells:{peg:2,wood:3},buys:{maple:6,tools:6}},
    lines:{
     hello:['Look up in the rafters. Not one spike in that white pine; the collar rides greased oak wedges as it swells.','Folks wanted to fell that pine for a flat square. Twenty minutes with an axe, two centuries to grow back.','Do not lean hard on the south rail until I scarf a new cedar beam into it. The winter snow-load split the grain.'],
     again:['Did you test the floor? Not a squeak in the whole octagon, except that one winter-cracked beam.','Bring me straight maple any day of the week. Crooked pine I can buy from McNab.'],
     evening:['Pine resin smells sharpest after sundown. Better than any incense Father Octave swings.'],
     rain:['Dry joinery stays tight in rain if you cut the drip-lip right. Stand under the eave and see for yourself.'],
     winter:['Cold shrinks spruce and swells tempers. I keep my chisels sharp by the stove till April.'],
     known:['That repaired beam sits truer than the day I raised it. You have a carpenter’s eye.'],
     trouble:['Mind the bandstand! Break a spindle and I will chase you to Sturgeon Falls!','Get your boots off my cedar!'],
     about:['Abbé Fortin’s big church at Sainte-Cécile has a spare bronze bell-clapper gathering dust in the vestry. Shame to waste good metal.','Ewan MacLeod down at Pike’s Narrows steams ribs finer than any builder on the lake.']
    }},
   {id:'melina',name:'Mélina Côté',sex:'f',age:36,role:'cheesemaker',
    looks:'white kerchief, cool steady hands, linen apron smelling of whey',temper:'calm',
    day:[[6,[-12.2,-11.5],'sets curds'],[8,[-5.2,8.8],'airs linen by the well'],[12,'well','rinses cheesecloths'],[16,'bench2','knits in the shade'],[18,[-3.5,8.5],'chats by the well'],[21,'home']],
    home:'house1',
    lines:{
     hello:['Shut the cellar door gently. One warm gust ruins six weeks of cheese curing faster than a barn mouse.','Everybody praises Agnès’s butter, which is fair, till winter hits and they remember cheese keeps till June.','I turn forty wheels by hand every Tuesday. My shoulders never need an axe to stay honest.'],
     again:['Back for a quiet corner? The bench by the well catches the breeze without the forge smoke.','Nothing smells cleaner than fresh linen drying in a north wind.'],
     evening:['Curds are pressed and weighted. Even the barn cat knows better than to sneak past me now.'],
     rain:['Good weather for knitting and bad weather for hay. The cows do not mind either way.'],
     winter:['Best cellar months. The stone holds steady just above frost and every wheel ripens slow.'],
     known:['I cut the neatest wedge for people who wipe their boots. Take a slice if you are hungry.'],
     trouble:['Keep your noise away from the dairy yard!','Leave us in peace!'],
     about:['Philomène swears her bees warn her three days before frost. I just look at the cellar stone.','Célestine works too hard at that schoolhouse. I leave a wedge of cheddar on her sill every Friday.']
    }},
   {id:'evariste',name:'Évariste Paquette',sex:'m',age:26,role:'fiddler',
    looks:'patched coat, fiddle case slung over his back, crooked grin',temper:'bright',
    day:[[7,'sign','collects parish mail'],[10,[3.2,-3.2],'tunes fiddle strings'],[14,[-2.2,3.8],'rehearses slow reels'],[18,'bandstand','plays dusk tunes'],[22,'home']],
    home:'inn',
    lines:{
     hello:['Climb up to the pine loft at dusk if you want to hear a reel echo off three barns at once.','I carry post to Cache Bay twice a week, and half the envelopes are thicker with gossip than real news.','Father Octave banned fast tunes after seven, so I play the Red River Jig slow. He still taps his toe.'],
     again:['Got a letter for the south shore? Slip it to me before I lace my boots.','My E-string snapped twice in the damp. Horsehair hates a fog.'],
     evening:['Now the boards warm up! Stand under the branches and tell me the whole pine does not hum along.'],
     rain:['Damp wood makes the fiddle sulk. I stay inside Honoré’s taproom and trade songs for soup.'],
     winter:['Snowshoes from here to Lamp take half the time when the ditches drift level.'],
     known:['I wrote a little sixteen-bar tune about your last errand. Do not worry, I left your real name out.'],
     trouble:['Whoa, do not break the spruce box! A fiddle costs two months of post runs!','Easy, friend, I am only armed with rosin!'],
     about:['The Italian navvies down the road taught me a tune in six-eight time that nearly blew Alcide’s hat off.','Rémus down at Pike’s Narrows thinks his skiff is faster than my snowshoes. Wait till January.']
    }},
   {id:'flavie',name:'Flavie Lavoie',sex:'f',age:22,role:'stablehand',
    looks:'braided dark hair under a felt hat, leather gauntlets, mud on her hems',temper:'bold',
    day:[[6,[10.5,-11.5],'feeds colts'],[8,[6.6,3.2],'holds hooves for shoeing'],[13,'trough','waters horses'],[17,[4.2,14.8],'checks bridle leather'],[20,[3.4,4.0],'listens to fiddle'],[22,'home']],
    home:'smithy',
    lines:{
     hello:['Keep your hand flat if you offer that bay an apple. He thinks knuckles are carrots.','Papa says I have no patience for bellows work. He is right, I prefer animals that argue back.','One day I am driving a horseless carriage straight from Sturgeon Falls to Elmwatch without stopping once for oats.'],
     again:['Did you see that chestnut trot? Three weeks ago she would not let a saddle blanket touch her shadow.','Still on foot? You wear out more leather than my father’s apron.'],
     evening:['Horses are bedded down and my hands finally stopped smelling of hoof horn.'],
     rain:['Mud makes the colts frisky. Good thing I grew up faster on my feet than they are.'],
     winter:['A frost morning wakes a horse right up. Keeps you honest in the shafts.'],
     known:['You handle yourself steady. My mare did not even lay her ears back when you walked up.'],
     trouble:['Do not wave that near the horses or I will introduce you to the chestnut’s back hooves!','Clear out of the yard!'],
     about:['Grandfather Zéphirin Beaudoin still insists he broke a wilder stallion in 1867. Nobody dares contradict him.','Célestine taught me to read survey charts so I can spot every flat stretch along the lake.']
    }},
   {id:'onesime',name:'Onésime Roy',sex:'m',age:76,role:'retired river-driver',
    looks:'white bristled moustache, missing two left fingers, flannel shirt buttoned to the throat',temper:'booming',
    day:[[7,'bench2','watches the road'],[11,'bench1','sits in the sun'],[15,[3.5,6.8],'whittles cedar'],[18,'bench2','tells river yarns'],[22,'home']],
    home:'inn',
    lines:{
     hello:['April twenty-fourth, 1889! I stood on the Sturgeon crib with both feet wet and watched the ice go out at noon!','If Zéphirin says the twenty-seventh, remind him he was snowed in his barn, drunk on cider, that whole week. Câlisse!','Forty springs riding white pine down the Sturgeon. Lost two fingers to a peavey, kept eight for soup.'],
     again:['Still walking dry land? Safer than a pine log, though half as lively.','If you cross toward West Reach, tell Zéphirin my calendar is still nailed up and still says the twenty-fourth!'],
     evening:['Honoré pours a short measure when he thinks I am nodding off. I count every bubble.'],
     rain:['Rain like this lifts a river two feet by supper. Used to make the bosses smile and the drivers swear.'],
     winter:['My knees tell me the ice thickness before the fishermen drill a single hole.'],
     known:['You brought old Zéphirin safe to my door without losing him to wolves or a ditch. Finest day since ninety-one.'],
     trouble:['I broke tougher men than you off a log jam in seventy-two!','Stand back, you puppy!'],
     about:['Callum McNab runs a tight mill at Boompoint, though he never rode a crib through white water in his life.','That big pine in the square was already taller than a church when I first walked this road.']
    }},
   {id:'philomene',name:'Philomène Bélanger',sex:'f',age:67,role:'beekeeper',
    looks:'wide straw brim with netting tucked back, shrewd dark eyes, pockets full of dried herbs',temper:'sly',
    day:[[6,'hives','tends the bees'],[10,[2.8,14.8],'cuts garden yarrow'],[14,[-4.8,17.2],'gathers herbs by fence'],[18,[-3.4,3.4],'listens by the pine'],[21,'home']],
    home:'house1',
    trade:{sells:{sugar:3,yarrow:2,poultice:5},buys:{berries:2,gum:3}},
    lines:{
     hello:['Stand upwind of my hives and move like a tree, not a horsefly, tabarnouche! Bees only sting folks in a rush.','Me, I know where a stranger walked before they knock: Cache Bay mud is grey, West Reach mud is red, c’est simple.','Clover honey and a pinch of yarrow cure everything except stubbornness, and this whole parish is terminal.'],
     again:['Back with clean boots, câline de bine! You learn twice as quick as the mail runners, mon brave.','My bees are working the fireweed west of the ridge today. Sweetest batch all summer, tu vas voir.'],
     evening:['Hives go quiet at dusk. Only hour of the day the parish talks louder than my bees.'],
     rain:['Maudit rain keeps the bees inside, and anybody with half a brain stays beside the stove too.'],
     winter:['Straw wrapped tight round the skeps when it makes cold, and a quiet prayer for an early willow bloom.'],
     known:['Good neighbour. My bees barely hummed when you passed, and they judge character better than a magistrate.'],
     trouble:['Shake one of my hives, maudit fou, and you will outrun every horse on Nipissing!','Move along, tabarnouche!'],
     about:['A cart came through at dawn last Tuesday with Boompoint sawdust still stuck to its rims. Funny hour to deliver dairy salt.','Dr. Holloway down by Cache Bay asked me for marsh yarrow. Polite woman, wears terribly sensible boots.']
    }}
  ],
  jobs:[
   {id:'riviere-aux-joncs.sour-butter',giver:'agnes',title:'Ash in the Butter Kegs',kind:'mystery',
    offer:'Two of my best firkins came back from Lamp tasting of grey stove ash. Somebody swapped out my fine salt for cheap sweepings before the boat sailed, and I mean to know whose fingers were in my barrels.',
    ask:'Look into the bad butter salt',
    steps:[
     {do:'find',at:'riviere-aux-joncs',x:-7.2,z:-7.8,label:'Inspect Agnès’s butter kegs',text:'Under the brine crust lies coarse grey wood-ash mixed with cheap kiln salt. A blue-stencilled corner of a sack is caught under the top hoop: W.B. WANIGAN.',log:'A scrap of blue-stencilled sacking under the hoop reads W.B. WANIGAN.'},
     {do:'ask',who:'verret-mill.clovis',text:'“Fine dairy salt? No, I bought two sweepings sacks off Arthur Pendergast at Boompoint for salting hides. He said he had a side deal trading the good stuff up the north road. Slimy little clerk.”',log:'Clovis Verret says Boompoint’s clerk Arthur Pendergast was peddling swapped salt sacks.'},
     {do:'find',at:'boompoint',x:-6,z:34,label:'Check the salt sacks on Boompoint wharf',text:'Behind the tarred barrels sits a neat row of fine dairy-salt sacks with Agnès Bouchard’s red stencil crudely painted over in blue, plus a tally slip in Arthur Pendergast’s tidy copperplate.',log:'Found Agnès’s re-stencilled salt sacks and Arthur’s tally slip on Boompoint wharf.'},
     {do:'choose',text:'Arthur Pendergast looks white as birch bark when you hold up his tally slip. He whispers that he gambled away his Wanigan cashbox and begs you not to tell Callum McNab.',
      options:[
       {say:'Hand the tally slip straight to Callum McNab',then:[
        {do:'ask',who:'boompoint.callum',text:'“Skimming from a widow’s dairy on my own wharf? Arthur will spend the next six months splitting slab wood to pay her back, and I am sending two clean barrels of fine salt up to Rivière-aux-Joncs tonight.”',log:'McNab docked Arthur’s wages and sent clean salt straight to Agnès.'}
       ],end:'exposed'},
       {say:'Make Arthur pay Agnès double out of his own pocket quietly',then:[
        {do:'ask',who:'boompoint.arthur',text:'“Thank heaven. Here, take double what the kegs were worth in hard silver and tell Madame Bouchard it will never happen again. I am burning my card deck tonight.”',log:'Arthur paid double restitution in silver to keep McNab from finding out.'}
       ],end:'repaid'}
      ]}
    ],
    reward:{gold:22,tourtiere:2,oatcakes:2},
    after:'Clean salt back in the dairy and my good name clear at Lamp. You have a nose for rats, friend. Take these pies while the crust is still warm.',
    changes:{prop:'butter-checked'}},
   {id:'riviere-aux-joncs.pine-belfry',giver:'alcide',title:'The Pine Bandstand Beam',kind:'build',
    offer:'Winter snow cracked the south crossbeam of my pine bandstand, and Father Octave wants the brass bell hung before Sunday vespers. Help me scarf fresh timber in and fetch a steel billet for the bell-clapper.',
    ask:'Help mend the pine bandstand',
    steps:[
     {do:'mend',good:{wood:6,peg:4},at:'riviere-aux-joncs',x:0,z:3,label:'Mend the split bandstand crossbeam',text:'You wedge the new cedar scarf-joint tight around the live pine collar and drive four hard-maple pins home. Not a single nail touches the bark.',log:'Scarf-jointed the south bandstand beam with cedar and maple pins.'},
     {do:'ask',who:'sainte-cecile-church.cyrille',text:'“A bell-clapper for Alcide’s pine loft? Take my blessing and tell Gédéon to forge it from a fresh billet. My own bell is loud enough to wake Driftwood as it is.”',log:'Abbé Fortin sent his blessing and the bell-clapper measurements.'},
     {do:'bring',good:'bar',n:1,to:'riviere-aux-joncs.alcide',text:'“Good clean steel. Gédéon will turn that into a clapper by supper and the pine will ring all the way to Cache Bay.”',log:'Delivered the steel billet to Alcide.'}
    ],
    reward:{gold:18,maple:2,sprucebeer:2},
    after:'Stand right under the boughs and listen when the breeze moves it. True joinery, not a groan in the whole frame.',
    changes:{prop:'belfry-mended'}}
  ]},

 {id:'boompoint',size:'village',kind:'Sawmill village',on:'shore',
  name:'Boompoint',x:-11740,z:-9429,yaw:4.45,r:68,
  text:'A low timber point on the Sturgeon mouth where the saw screams from six till six, a yellow mountain of sawdust steams after rain, and the warping tug Mudhen sits propped high on cribbing in the middle of the yard.',
  buildings:[
   {id:'mill',type:'mill',x:-14,z:8,a:0,name:'McNab & Frères Saw Mill',paint:0x7d3a2c,seed:21,open:true},
   {id:'cookhouse',type:'cookhouse',x:14,z:-6,a:-1.57,name:'Bridget’s Cookhouse',paint:0x8c6b48,seed:22,open:true},
   {id:'bunkhouse',type:'bunkhouse',x:18,z:-20,a:0,name:'North Bunkhouse',paint:0x6b5842,seed:23,open:true},
   {id:'store',type:'store',x:-14,z:-14,a:1.57,name:'Company Wanigan',paint:0x725138,seed:24,open:true},
   {id:'smithy',type:'smithy',x:14,z:12,a:-1.57,name:'Boiler & Chain Shop',paint:0x4a433c,seed:25,open:true},
   {id:'boathouse',type:'boathouse',x:-11,z:28,a:0,name:'Tug Shed',paint:0x6e5e4d,seed:26,open:true},
   {id:'icehouse',type:'icehouse',x:16,z:24,a:-.4,name:'Sawdust Icehouse',paint:0x7c705e,seed:27,open:false},
   {id:'stable',type:'stable',x:-24,z:-24,a:.4,name:'Teamster Stable',paint:0x6e4733,seed:28,open:false},
   {id:'foreman',type:'cabin',x:-25,z:-4,a:1.2,name:'McNab’s Office',paint:0x8d7b63,seed:29,open:false},
   {id:'lookout',type:'lookout',x:24,z:2,a:-1.57,name:'Spark Watch',paint:0x82735f,seed:30,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:44,a:0,to:[0,66]},
   {id:'drydock',type:'sawhorse',custom:'mudhen-drydock',x:0,z:12,a:.2},
   {type:'woodpile',x:-6,z:20,a:1.57},
   {type:'woodpile',x:7,z:22,a:1.57},
   {type:'woodpile',custom:'sawdust-mountain',x:-24,z:14,a:.55},
   {type:'sawhorse',x:-6,z:15,a:.2},
   {type:'grindstone',x:9,z:14,a:.3},
   {type:'cart',x:7,z:18,a:-.4},
   {type:'sledge',x:-20,z:-18,a:-.2},
   {id:'salt-sacks',type:'barrels',x:-5,z:31,a:.1},
   {type:'crates',x:6,z:28,a:-.2},
   {type:'barrels',x:-4,z:26,a:.3},
   {id:'well',type:'well',x:2,z:-10,a:0},
   {type:'washing',x:24,z:-14,a:.4},
   {type:'fire',x:8,z:-16,a:0},
   {type:'kettle',x:9,z:-15,a:0},
   {type:'canoe',x:-16,z:36,a:.5},
   {type:'rowboat',x:10,z:38,a:-.3},
   {id:'bench',type:'bench',x:7,z:-4,a:-.4},
   {type:'sign',x:4,z:38,a:0},
   {type:'lantern',x:2,z:40,a:0},
   {type:'lantern',x:-5,z:18,a:0},
   {type:'lantern',x:7,z:10,a:0},
   {type:'lantern',x:-7,z:-8,a:0},
   {type:'flag',x:0,z:-22,a:0}
  ],
  paths:[[0,-22,0,46,1.8],[-14,8,14,10,1.5],[-14,-14,14,-10,1.4],[-22,-22,-14,-14,1.2],[18,-20,14,-10,1.2],[-10,26,0,34,1.4],[16,22,0,32,1.2]],
  beasts:[{kind:'horse',x:-18,z:-22,n:3},{kind:'ox',x:-28,z:-14,n:2},{kind:'dog',x:10,z:-10,n:1},{kind:'hen',x:22,z:-12,n:4}],
  finds:[
   {id:'boom-brass',x:-2,z:11,y:.7,label:'Check the Mudhen’s bronze builder plate',text:'Bolted under the drydocked tug’s stempost sits a grease-packed brass oil-can and a pay token stamped GORDON WARPING WORKS 1892.',give:{gold:3,oil:2}}
  ],
  people:[
   {id:'callum',name:'Callum McNab',sex:'m',age:56,role:'mill boss',
    looks:'iron-grey sideburns, leather ledger tucked under one arm, sawdust in his brows',temper:'stern',
    day:[[6,'mill','checks the headrig'],[10,'jetty','counts boom logs'],[14,'foreman','goes over tally sheets'],[18,[3,25],'checks evening wharf'],[22,'home']],
    home:'foreman',
    trade:{sells:{wood:2,peg:2,maple:6},buys:{tools:6,bar:5,oil:4}},
    lines:{
     hello:['Keep clear of the log carriage unless you plan to leave an inch shorter. Looking for work or buying deals?','Forty thousand board-feet a week when the chain holds, and zero when river thieves file my boom links at dusk.','Armand thinks I’m made of money keeping that old tug propped in my yard. One more week and she’s stove bolts.'],
     again:['Speak fast, the headrig only pauses while Toivo changes a blade.','You walk like someone who keeps their eyes open. Good, half my yard hands walk into parked sledges.'],
     evening:['Whistle blew at six. Best sound on the lake except a paid invoice from Cache Bay.'],
     rain:['Wet sawdust packs like clay and keeps the sparks down. Only reason I tolerate a grey sky.'],
     winter:['Mill slows when the bay locks up, then every axe goes north into the shanties.'],
     known:['My booms stayed whole all week thanks to you. Name your cut of white pine, I will price it fair.'],
     trouble:['Start swinging on my wharf and thirty shantymen with peaveys will walk you into the channel!','Drop that weapon on company ground!'],
     about:['Toivo can file a circular saw blindfolded and never drop a tooth out of true. Worth three clerks.','Bridget keeps the cookhouse cleaner than most churches. Nobody speaks back to her ladle.']
    }},
   {id:'toivo',name:'Toivo Koskinen',sex:'m',age:44,role:'saw-filer',
    looks:'spare frame, steel-rimmed spectacles, fine brass filings glittering on his thumbs',temper:'quiet',
    day:[[6,[-9,10],'files blades'],[12,[7,-4],'eats quietly'],[13,'mill','sets saw teeth'],[19,[6,-3],'whittles birch'],[22,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Listen to the saw blade. High hum means clean kerf; a growl means somebody hit an iron spike in a log.','Do not touch the swage on my bench. A hair off true ruins a whole morning’s cut.','My wife Aino says I listen to steel better than I listen to men. Steel never exaggerates.'],
     again:['Good ear today. Mill is running sweet.','If you find a pine log with an old logging chain grown inside it, tell me before the sawyer finds it.'],
     evening:['Hands ache a little after sixty teeth. Tea from Aino fixes it.'],
     rain:['Damp air rusts a clean file overnight. I oil every edge before I sleep.'],
     winter:['Cold steel cracks if you push it too fast in January. Warm the blade slow, warm the man slower.'],
     known:['You move quiet and leave tools where you found them. Rare virtue.'],
     trouble:['Step back from the saws!','Do not start trouble near spinning iron!'],
     about:['Pekka walks wet logs like a cat, though he talks twice as much as needed while doing it.','Callum barks loud, then quietly pays the doctor when a hand breaks a rib.']
    }},
   {id:'bridget',name:'Bridget Muldoon',sex:'f',age:52,role:'cookhouse boss',
    looks:'rolled sleeves, red gingham apron, iron soup ladle hooked at her belt',temper:'fierce',
    day:[[5,'cookhouse','bakes bannock'],[8,'cookhouse','boils pea soup'],[13,'well','draws water'],[16,'cookhouse','roasts supper'],[21,'home']],
    home:'cookhouse',
    trade:{sells:{peasoup:3,bannock:2,stew:4,roast:4,grunt:4},buys:{meat:4,fish:3,berries:2,grain:2}},
    lines:{
     hello:['No talking while the soup is hot, no hats on the bench, no elbows in gravy. Sit down before you keel over.','I cook for thirty hungry men from four countries and not one has dared complain since 1899.','Old Clovis Verret at the shingle mill forgets to eat when his wheel jams. Someone ought to bring him hot soup.'],
     again:['Back for more grunt? Scraping the pan is a compliment in my kitchen.','Wipe your chin, you look like you walked through a flour sack.'],
     evening:['Thirty bowls washed, thirty spoons counted. If Danny hid one under the stove again he sleeps with the oxen.'],
     rain:['Wet men eat double. I put on an extra pot the minute the clouds turn slate.'],
     winter:['In January the pea soup stands a spoon upright before it reaches the far end of the table.'],
     known:['Eat first, talk after. I save the corner slice of blueberry grunt for folks who earn their salt.'],
     trouble:['Out of my cookhouse before I baptise you with boiling pea soup!','Try waving that near my stove and see who wins!'],
     about:['Danny O’Shea has two left feet and a heart bigger than the boiler. He will make a fine fireman once he stops dropping kindling on his own toes.','Aino Koskinen knows every herb in the marsh. Best neighbour a cook could ask for.']
    }},
   {id:'armand',name:'Armand Charest',sex:'m',age:41,role:'tug engineer',
    looks:'oil-streaked cap, brass pressure gauge in his pocket, soot behind his ears',temper:'obsessive',
    day:[[6,[4,12],'checks the Mudhen hull'],[11,[8.5,14],'tests boiler fittings'],[15,'boathouse','greases winches'],[19,[8,11],'talks steam'],[22,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Look at her white-oak ribs, tabarnac! Twin winches dragged her overland, and my English boss McNab wants to scrap her!','The Mudhen hauled three-acre booms while steamers hid! Give her a firebox patch and salvaged valves, she sings again!','Walk right under her keel, mon vieux. That cedar cribbing is solid, not a single creak in her.'],
     again:['Watch your boots on her caulking, ostie! Me, I spent three nights paying those seams with boiling pitch!','Any word from Redge Harker out on Goose Reef? He swore he hooked a brass manifold off the sunken barge.'],
     evening:['Sometimes I sit under her bow with a lantern and swear I still smell cylinder oil and birch steam, mon ami.'],
     rain:['Rain swells her dry oak planking tight. Doing half my caulking for free, merci ben!'],
     winter:['Soon as the ice clears in April, the Mudhen slides back down the skids if I pull her with my own teeth, câlisse!'],
     known:['You saved the best warping tug on Lake Nipissing. First time her whistle blows, that blast is for you.'],
     trouble:['Touch one plank of my tug, crisse, and this wrench lands on your crown!','Get off my cribbing, tabarnac!'],
     about:['Tomaso is the only man within forty miles who can rivet a boiler seam tight enough to hold ninety pounds of steam.','Arthur Pendergast never gets grease under his nails, which makes me suspicious of any man in a mill yard.']
    }},
   {id:'pekka',name:'Pekka Mäkinen',sex:'m',age:33,role:'boom-walker',
    looks:'caulked leather boots, pike-pole over his shoulder, sun-bleached hair',temper:'playful',
    day:[[6,[2,46],'sorts floating logs'],[12,[5,27],'eats fast'],[14,[1,48],'guides boom chains'],[19,[8.5,-4],'bets new hands'],[22,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Ten cents says you can’t stand ten seconds on a wet peeled pine without swimming. Danny owes me four bucks.','Caulked boots are like cat claws. Stay light on the heels and let the log roll under you, never fight it.','Watch the current off the jetty when the Sturgeon runs high. It shoves loose booms straight toward Goose Reef.'],
     again:['Still dry? You must be staying on the planks.','Water is warm enough for swimming today, if you are a pike.'],
     evening:['Boots off by the fire. Nothing heavier than soaked cowhide after twelve hours on the boom.'],
     rain:['Wet above, wet below. Boom-walking in rain just saves you worrying about splashing.'],
     winter:['I miss the rolling logs in January. Snow stands too still.'],
     known:['You have good balance, even on dry boards. Any time you want to try a wet cedar, first spin is free.'],
     trouble:['I have a fourteen-foot pike-pole and you are standing awfully close to deep water!','Back off the dock!'],
     about:['Toivo is my cousin by marriage. Talks three words a day and every one of them costs money to ignore.','Jean-Luc scales every log twice just to watch the contractors sweat.']
    }},
   {id:'arthur',name:'Arthur Pendergast',sex:'m',age:38,role:'clerk',
    looks:'celluloid collar, neat parted hair, ink-stained cuffs, nervous blink',temper:'twitchy',
    day:[[7,'store','unlocks the Wanigan'],[10,'salt-sacks','checks wharf crates'],[13,'store','keeps tallies'],[18,'foreman','turns in sheets'],[21,'home']],
    home:'store',
    trade:{sells:{food:2,cloth:5,oil:4,shot:3,powder:4,ink:3},buys:{furs:6,whitefish:4,sugar:4}},
    lines:{
     hello:['Good day! Company Wanigan, all goods priced by the Cache Bay list. Kindly stay on your side of the counter.','Every sack, barrel, and crate is logged in duplicate. Yes, even the salt. Why do you ask?','If you need lamp oil, shot, or decent writing ink, I keep the cleanest shelf between Elmwatch and Saint Orra.'],
     again:['Back again? Everything is in order, I assure you. Quite in order.','Kindly keep your boots off the chalk line I drew by the salt barrels.'],
     evening:['Closing the ledger at dusk. Numbers never behave properly by tallow light.'],
     rain:['Damp warps my account pages. I spend half the autumn ironing paper flat.'],
     winter:['Winter orders are triple the headaches and half the barges.'],
     known:['I have been keeping an immaculate ledger since we spoke. Strictly above board.'],
     trouble:['Help! McNab! Somebody get this maniac out of the store!','Take the sugar, leave the cashbox!'],
     about:['Callum checks my columns with a magnifying glass as if I had time to misplace a penny.','Hector up in the spark tower yells fire every time Bridget burns a pan of biscuits.']
    }},
   {id:'tomaso',name:'Tomaso Cattaneo',sex:'m',age:39,role:'boilermaker',
    looks:'black moustache curled up at the ends, heavy tongs, soot-streaked wool vest',temper:'warm',
    day:[[6,'smithy','heats rivets'],[11,[3.8,14],'measures hull plates'],[14,'smithy','forges boom chains'],[19,[6,-15],'sings after supper'],[22,'home']],
    home:'smithy',
    trade:{sells:{bar:5,wedge:4,tools:7,nsteel:12},buys:{ore:4,nickel:9}},
    lines:{
     hello:['Ah! You hear the anvil ring clean? That is a high C in wrought iron! What needs mending?','Bring me nickel ore from the west ridges and I’ll smelt steel that laughs at lake water and whetstones.','My brother Lorenzo lays track up on the north grade. He swings a maul in mud; I swing mine by hot coffee.'],
     again:['Good iron never forgets a good hammer! What did you bring me today?','Stand back a pace, this rivet is bright as a summer sun.'],
     evening:['Anvil cools, throat dries. Two mugs of spruce beer and I sing Verdi for the whole bunkhouse whether they ask or not.'],
     rain:['Rain on a hot tin roof makes the finest drum section in Ontario.'],
     winter:['A forge is the best chair in Nipissing once the north wind starts howling.'],
     known:['For a friend of the Mudhen, my finest temper and half the wait!'],
     trouble:['You bring cold iron to a boilermaker? Bad idea, amico!','Out of my shop!'],
     about:['Armand loves that tug more than some men love their wives. And she leaks less than most boats her age.','Gédéon over at Rivière-aux-Joncs knows horseshoes, I know steam pressure. We trade coal when the barge runs late.']
    }},
   {id:'jeanluc',name:'Jean-Luc Poirier',sex:'m',age:47,role:'timber scaler',
    looks:'brass-tipped scaling rule tucked under his arm, wool toque even in July',temper:'shrewd',
    day:[[6,[-1,48],'scales pine logs'],[11,[-9,13],'records board-feet'],[15,'salt-sacks','checks wharf stacks'],[19,'cookhouse','plays euchre'],[22,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Hollow heart docks twenty percent, crooked butt ten! Loggers curse my brass rule, câlisse, none beat my math.','Look at the grain in that white pine. Three hundred years growing, four minutes through McNab’s saw. C’est ben de valeur.','Never buy lumber by the pile. Buy by the board-foot and check the knots underneath, c’est pas compliqué.'],
     again:['Still measuring your miles, mon ami? Me, mine come in twelve-foot pine lengths and every inch counts, ostie.','Clean raft just floated down from the north bend. Hardly a crooked stick in the whole lot.'],
     evening:['Euchre table opens at seven sharp. Arthur used to play till he lost his shirt twice in one Friday.'],
     rain:['Pencil smears in rain, tabarnac, so I mark every log with blue lumber crayon. Never washes off.'],
     winter:['When it makes cold in January, I head up to Alphonse’s White-Pine Shanty to scale the skidways before thaw.'],
     known:['You measure straight. I would trust your count on a dark wharf.'],
     trouble:['Stand back, crisse, or I measure your skull with white oak!','Clear off my log deck, ostie!'],
     about:['Alphonse Royer up at the shanty gang cuts the straightest white pine north of the lake.','Callum pays fair when the tally is honest. When it is not, run.']
    }},
   {id:'danny',name:'Danny O’Shea',sex:'m',age:19,role:'chore-boy',
    looks:'freckles, oversized wool trousers held by twine, armload of split birch',temper:'eager',
    day:[[5,[9,-8],'hauls stovewood'],[9,'well','carries water pails'],[13,[-3.5,14],'hands Armand wrenches'],[17,'cookhouse','peels potatoes'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Mind the woodpile, I just stacked it three times because Bridget said it leaned like a drunken uncle!','Armand says if I learn every Mudhen valve without dropping a spanner, I fire her boiler next spring.','Did you come by boat? I can spot a West Reach skiff from half a mile by the red shear strake.'],
     again:['I only spilled half a bucket this morning, which is a new record!','Ever seen a steamboat winch herself across a dry portage by her own cable? Armand says the Mudhen did twice!'],
     evening:['My arms feel six inches longer from carrying water pails, and Bridget still makes me scrub the copper pot.'],
     rain:['Wet birch hisses in the stove and Bridget blames me as if I watered the forest myself.'],
     winter:['Snow is easier to haul wood on than mud, once you stop falling over the sled runners.'],
     known:['Hey, you are the one who helped Armand! He let me polish the brass whistle yesterday!'],
     trouble:['Whoa, hey! I am just carrying firewood!','Bridget! Help!'],
     about:['Pekka owes me a dry shirt from the last time he dared me onto a rolling pine log.','Hector in the lookout tells great stories about ships, though you have to shout into his right ear.']
    }},
   {id:'aino',name:'Aino Koskinen',sex:'f',age:41,role:'herbalist',
    looks:'clean linen kerchief, basket of spruce resin and bandaging, steady blue eyes',temper:'calm',
    day:[[7,'well','washes linens'],[10,'bunkhouse','mends work shirts'],[14,'bench','boils gum salve'],[18,'cookhouse','drinks tea with Toivo'],[21,'home']],
    home:'bunkhouse',
    trade:{sells:{salve:5,poultice:5,willowtea:4,dressing:4},buys:{yarrow:3,willow:2,gum:3}},
    lines:{
     hello:['Sawmills make sawdust and sliced thumbs in equal measure. Sit down; warm spruce gum seals cleaner than rags.','Always hang washing upwind of the sawdust mountain. Learned that week one and wore yellow sleeves till Sunday.','Bring me fresh yarrow or spruce gum from the ridge if you pass any. Mill hands go through salve like jam.'],
     again:['Hands whole today? Good. Keep them that way around iron and water.','A cup of willow tea takes the sting out of a long walk.'],
     evening:['Quiet hour once the saws stop. You can hear the loons out past Gander Island again.'],
     rain:['Wash stays under the roof today. Good weather to steep willow bark slow.'],
     winter:['Chapped knuckles and frostbite keep my salve jars empty from December to March.'],
     known:['Always glad to see you step into the yard unhurt. Take a fresh bandage if your pack is light.'],
     trouble:['Put that away! I stitch enough wounds without you making fresh ones!','Leave this yard!'],
     about:['Toivo never raises his voice, so the whole mill listens when he taps a file on the bench.','Dr. Holloway at the herbarium camp east of here traded me three clean glass jars for my salve recipe.']
    }},
   {id:'marcel',name:'Marcel Lefebvre',sex:'m',age:45,role:'teamster',
    looks:'leather gloves, broad shoulders, chewing a piece of timothy straw',temper:'gruff',
    day:[[6,'stable','curries horses'],[9,[-5,16],'loads sawn deals'],[14,[-1,44],'hauls planks to wharf'],[18,'stable','waters team'],[21,'home']],
    home:'stable',
    lines:{
     hello:['Step round the front of my bay mare, never behind. She kicks first and asks your name after.','McNab wants twelve tiers of wet pine on one sled. I load ten and my mares last ten years longer.','Need heavy timber dragged out of a ditch? Ask a teamster. Steam stalls where a good mare walks right through.'],
     again:['Still keeping the mud off your heels? Lucky you.','Sawdust makes decent bedding for the stalls when straw runs short.'],
     evening:['Oats measured, collars wiped dry. A sore shoulder ruins a horse faster than bad shoes.'],
     rain:['Leather harness hates wet as much as I do. Takes an hour of tallow every night to keep it supple.'],
     winter:['Iced logging roads are heaven for a teamster, until a downhill load tries to pass the horses.'],
     known:['Steady hands. My bay let you walk right past her nose without twitching.'],
     trouble:['Scare my team and I will lay this trace chain across your back!','Clear out of the stable yard!'],
     about:['Théophile up at Rivière-aux-Joncs grows the cleanest timothy hay on the north shore. Worth every cent.','Gédéon shoes my horses right. Never pinches a sole.']
    }},
   {id:'hector',name:'Hector Fraser',sex:'m',age:68,role:'spark-watchman',
    looks:'tin speaking-horn on a lanyard, wool Tam o’ Shanter, squinting toward the chimney',temper:'cheerful',
    day:[[6,'lookout','watches mill sparks'],[12,[7,19],'eats loud'],[14,'lookout','scans the bay'],[19,[7,-6],'pipes tobacco'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Eh? Speak to the right ear, lad! Left one stayed on the Mattawa in eighty-one!','My job is simple: if one red cinder hits that sawdust mountain, I blow the horn and everybody grabs a bucket.','From up on my porch I can see clear across to Gander Island and count every boat sneaking past the reef.'],
     again:['Ah, good eyes! See any smoke off the mill roof? No? Then we are both earning our keep!','Wind is coming off the west today, blows the cinders straight into the lake where they belong.'],
     evening:['Sun drops red over West Bay and tricks me into blowing the fire horn twice every August.'],
     rain:['Best shift a spark-watchman gets! Not a cinder alive within five miles!'],
     winter:['Ice stretches white all the way to the south shore. Only thing that burns in January is Bridget’s stove.'],
     known:['You ran those timber thieves off the north cove! Watched their skiffs rowing like madmen from my tower!'],
     trouble:['Hoy! Fire! Thieves! Somebody fetch a peavey!','Back off, you rascal!'],
     about:['Redge Harker on Goose Reef lights a driftwood fire every night that gives me heart palpitations.','Callum keeps me on the payroll because nobody else can spot a roof ember half a mile away.']
    }}
  ],
  jobs:[
   {id:'boompoint.mudhen-boilers',giver:'armand',title:'Steam for the Mudhen',kind:'build',
    offer:'Callum gives me seven days before he breaks the Mudhen up for stove bolts. Redge Harker out on Goose Reef hooked a brass boiler manifold off a sunken barge, and Tomaso says we need nickel steel and billets to patch her firebox. Help me save her.',
    ask:'Help repair the Mudhen',
    steps:[
     {do:'ask',who:'reef-salvagers.redge',text:'“Sure I got your brass steam valves, dry as a bone. Two steel billets and they are yours. Or if you want them for free, go run off the three claim-jumpers squatting on my southeast ledge two hundred yards off with my grappling iron.”',log:'Redge Harker will trade the boiler fittings for 2 steel billets, or for clearing claim-jumpers off his southeast reef.'},
     {do:'choose',text:'Decide how to get the Mudhen’s brass boiler fittings from Goose Reef.',
      options:[
       {say:'Pay Redge two steel billets for the salvaged valves',then:[
        {do:'bring',good:'bar',n:2,to:'reef-salvagers.redge',text:'“Fair steel for fair brass. Tell Armand to oil the check-valve before he lights birch under it.”',log:'Traded two steel billets to Redge for the salvaged boiler fittings.'}
       ],end:'bought-valves'},
       {say:'Drive the claim-jumpers off the southeast reef ledge',then:[
        {do:'clear',x:-11480,z:-4800,n:3,grade:2,who:'the reef claim-jumpers',log:'Drove the claim-jumpers off Redge’s southeast reef and recovered his grappling iron.'},
        {do:'ask',who:'reef-salvagers.redge',text:'“Clean work! Take the brass manifold with my compliments and tell McNab the Mudhen still has ten winters in her.”',log:'Redge handed over the brass boiler fittings free of charge.'}
       ],end:'cleared-reef'}
      ]},
     {do:'mend',good:{nsteel:1,bar:2},at:'boompoint',x:0,z:12,label:'Rivet the nickel-steel firebox patch on the Mudhen',text:'Tomaso pumps the portable forge while you and Armand drift the nickel-steel patch plate flush and set the brass manifold square. Ninety pounds of steam will never move it.',log:'Patched the Mudhen’s firebox and fitted the brass boiler valves.'}
    ],
    reward:{gold:28,tools:1,oil:3},
    after:'Listen to that draft pull through her stack! Callum came out, tapped the plate with his knuckles, and walked off muttering without saying another word about scrap. She sails at ice-out!',
    changes:{prop:'mudhen-patched'}},
   {id:'boompoint.boom-cutters',giver:'callum',title:'The Filed Boom Chain',kind:'bandits',
    offer:'Someone filed through a half-inch iron boom link at dusk and floated forty choice white-pine logs a quarter mile northeast along the shore into the reeds. Check the cut chain on my shore, then go clear those thieves out before they raft my timber to Lamp.',
    ask:'Track down the boom cutters',
    steps:[
     {do:'find',at:'boompoint',x:8,z:42,label:'Inspect the severed boom chain on the shore',text:'Fresh bright file marks bite clean through the iron link. Heavy hobnailed tracks and dragged pike-pole grooves head a quarter mile northeast along the shallow shore toward a wooded cove.',log:'Fresh file marks on the chain link; tracks lead north-east along the shore.'},
     {do:'clear',x:-11550,z:-9830,n:4,grade:2,who:'the boom cutters',log:'Drove the four armed boom cutters out of the north cove and recovered McNab’s logs.'},
     {do:'ask',who:'boompoint.callum',text:'“Every stick back inside my boom and not a man hurt on my payroll. You earned every coin of this.”',log:'Reported back to Callum McNab.'}
    ],
    reward:{gold:26,wood:8,wedge:2},
    after:'Tomaso has welded double links across the mouth of the cove. Those thieves will think twice before bringing a file near Boompoint again.',
    changes:{prop:'boom-chained'}},
   {id:'boompoint.saw-filer-lunch',giver:'bridget',title:'Hot Soup for the Shingle Mill',kind:'delivery',
    offer:'Old Clovis Verret at Verret’s Shingle Mill, three miles west of Lamplighters’ Rest along the north road, has been living off cold crusts since his chimney damper jammed. Run this copper pail of hot pea soup straight over to him before it cools, and tell Odette I sent extra salt pork.',
    ask:'Carry hot pea soup to Clovis Verret',
    steps:[
     {do:'carry',parcel:'a copper pail of hot pea soup',to:'verret-mill.clovis',text:'“Bridget Muldoon’s pea soup! Bless that woman’s iron hand. Tell her my wheel is turning smooth again and I am sending back two bundles of cedar shingles on the next cart.”',log:'Delivered the hot pea soup to Clovis Verret.'}
    ],
    reward:{gold:12,peasoup:2,grunt:1},
    after:'Still hot when it reached him, was it? Good legs on you. Take two bowls for your own pack.'}
  ]},

 {id:'pikes-narrows',size:'village',kind:'Fishing village',on:'shore',
  name:'Pike’s Narrows',x:-23567,z:2541,yaw:2.36,r:62,
  text:'A stony West Bay cove lined with towering cedar net-drying wheels and a wooden gallows scale hung with a carved two-hundred-pound sturgeon. You smell birch smoke and lake salt two hundred yards out on the water.',
  buildings:[
   {id:'netshed',type:'netshed',x:-16,z:12,a:.3,name:'Great Net Shed',paint:0x6d685e,seed:31,open:true},
   {id:'smokehouse',type:'smokehouse',x:16,z:10,a:-.4,name:'Sabourin Smoke House',paint:0x54453a,seed:32,open:true},
   {id:'icehouse',type:'icehouse',x:20,z:-6,a:-1.57,name:'Roe & Ice Vault',paint:0x767065,seed:33,open:false},
   {id:'boathouse',type:'boathouse',x:-16,z:22,a:0,name:'MacLeod Boatshop',paint:0x5d6d74,seed:34,open:true},
   {id:'store',type:'store',x:-16,z:-10,a:1.57,name:'Desjardins Fish & Salt',paint:0x865d3f,seed:35,open:true},
   {id:'inn',type:'inn',x:14,z:-18,a:-.5,name:'The Roe & Rudder',paint:0x7c4a3a,seed:36,open:true},
   {id:'cabin1',type:'cabin',x:-26,z:-22,a:.5,name:'Virtanen Cabin',paint:0x7a6a55,seed:37,open:false},
   {id:'cabin2',type:'cabin',x:26,z:-24,a:-.5,name:'Thibault Cooperage',paint:0x725d49,seed:38,open:false},
   {id:'privy',type:'privy',x:28,z:-10,a:-1.57,name:'Shore Privy',paint:0x695e50,seed:39,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:34,a:0,to:[0,58]},
   {id:'reels',type:'fishrack',custom:'net-wheel',x:-6,z:24,a:.2},
   {type:'fishrack',custom:'net-wheel',x:10,z:24,a:-.2},
   {type:'nets',x:-10,z:18,a:.3},
   {type:'nets',x:8,z:18,a:-.3},
   {type:'rowboat',x:12,z:32,a:-.4},
   {type:'canoe',x:-10,z:32,a:.5},
   {type:'barrels',x:-5,z:30,a:.2},
   {type:'barrels',x:5,z:31,a:-.2},
   {type:'crates',x:-4,z:18,a:.3},
   {type:'crates',x:5,z:17,a:-.2},
   {id:'roe-kegs',type:'barrels',x:14,z:-2,a:.1},
   {type:'crates',x:-8,z:-6,a:-.1},
   {id:'well',type:'well',x:0,z:-4,a:0},
   {id:'woodpile',type:'woodpile',x:12,z:14,a:1.57},
   {type:'washing',x:-22,z:-16,a:.4},
   {id:'bench',type:'bench',x:6,z:-14,a:-.5},
   {type:'bench',x:-4,z:14,a:.4},
   {type:'table',x:8,z:-12,a:0},
   {type:'fire',x:0,z:8,a:0},
   {type:'kettle',x:2,z:8,a:0},
   {type:'sign',custom:'sturgeon-gallows',x:4,z:28,a:.2},
   {type:'lantern',x:2,z:34,a:0},
   {type:'lantern',x:-3,z:20,a:0},
   {type:'lantern',x:7,z:10,a:0},
   {type:'lantern',x:-4,z:-10,a:0},
   {id:'hides',type:'hides',x:-22,z:-6,a:.3},
   {type:'sawhorse',x:-22,z:22,a:.2}
  ],
  paths:[[0,-20,0,38,1.8],[-14,12,14,10,1.4],[-14,-10,16,-8,1.4],[-14,22,0,26,1.3],[14,-16,0,-10,1.3],[-24,-20,-14,-10,1.1],[24,-22,14,-16,1.1]],
  beasts:[{kind:'dog',x:2,z:16,n:2},{kind:'cat',x:14,z:6,n:2},{kind:'duck',x:10,z:28,n:5},{kind:'hen',x:-22,z:-12,n:4}],
  finds:[
   {id:'scale-weight',x:2,z:26,y:.9,label:'Check the hollow wooden sturgeon’s mouth',text:'Inside the carved oak sturgeon hanging over the gallows scale, some boatman tucked three coins and a tin of waxed linen gill-net hooks.',give:{gold:3,fish:3}}
  ],
  people:[
   {id:'leopold',name:'Léopold Desjardins',sex:'m',age:53,role:'caviar curer',
    looks:'waxed canvas apron, silver spectacles on a chain, brine-chapped fingers',temper:'exact',
    day:[[6,[0,38],'buys morning sturgeon'],[9,'store','cures roe'],[15,'roe-kegs','checks oak kegs'],[19,[6,-13],'reads Montreal prices'],[22,'home']],
    home:'store',
    trade:{sells:{whitefish:4,fish:2,mapletrout:5,chowder:5,oil:4,food:2,cloth:5},buys:{sugar:4,wood:2,leather:6,furs:6}},
    lines:{
     hello:['Clean ice, gentle sieve, four percent fine salt, pas plus! That’s why Montreal pays double for our roe kegs, eh.','See that carved sturgeon overhead? The real one we took in ninety-seven dressed one hundred eighty-four pounds!','Somebody slipped my icehouse hasp last night without scratching the lock and stole two roe kegs, ostie de voleur!'],
     again:['Smell the brine on the wind, mon ami? Best perfume on Nipissing when the boats come in heavy, c’est vrai!','Wash your hands before touching my sieves, câlisse. One drop of coal oil ruins a whole keg.'],
     evening:['Kegs packed tight in lake ice and sawdust for the morning steamer. Not one minute wasted here.'],
     rain:['Rain washes my dock boards sweet. Saves me hauling twenty buckets off the pier, merci!'],
     winter:['Sturgeon sleep deep under the ice when it makes cold, and we spend three months knitting nets for May.'],
     known:['My icehouse has a double bolt now and my Montreal shipment left on time. You are welcome at my counter any hour.'],
     trouble:['Step back from my curing tables, tabarnac, before I call every fisherman off the dock!','Drop that right now, crisse!'],
     about:['Oskar keeps the ice vault cold enough to freeze your breath in July. Best Finn on the west bay.','Josaphat Leblanc out on the island swears he only fishes for his own skillet. Funny how much salt he buys.']
    }},
   {id:'ewan',name:'Ewan MacLeod',sex:'m',age:59,role:'boatbuilder',
    looks:'cedar curls in his grey beard, copper rivets between his lips, bent back',temper:'slow',
    day:[[6,'boathouse','lights the steambox'],[9,'boathouse','bends cedar ribs'],[14,[-2,36],'checks hull lines'],[18,'inn','nurses one ale'],[21,'home']],
    home:'boathouse',
    trade:{sells:{wood:2,peg:2,tools:7},buys:{maple:6,gum:3}},
    lines:{
     hello:['Tie a bowline in the dark and you belong in a boat. Tie a granny knot and you can walk to Elmwatch.','Clear white cedar, copper nails, and hot steam. A MacLeod skiff outlives two skippers and three husbands.','Rémus asked me to plane another eighth off his racing strakes. I told him to swim naked if he wants lighter.'],
     again:['Mind the hot steambox by the door. Scalded shins make poor company.','Got a loose plank? Haul her up on my skids before the swell rises.'],
     evening:['Plane iron wiped with oil, shavings swept clear of the stove. Good day’s work.'],
     rain:['Wet weather is fine for bending ribs. Cedar likes damp air better than dry.'],
     winter:['Best building months. Nobody yelling for their skiff by Friday while the lake is frozen solid.'],
     known:['Your knots hold and your word holds. Rare pair on any shoreline.'],
     trouble:['Swing that in my boatshop and I will brain you with a white-oak rib!','Out the door with you!'],
     about:['Alcide up at Rivière-aux-Joncs builds fine land roofs, though he never had to keep water out from underneath.','Gaspard thinks barrel staves are harder than lapstrake planking. Let him try sailing a barrel in a west gale.']
    }},
   {id:'marguerite',name:'Marguerite Desjardins',sex:'f',age:50,role:'net-mender',
    looks:'wooden netting shuttle spinning in her fingers, grey hair pinned with a bone needle',temper:'sharp',
    day:[[6,'reels','checks drying nets'],[10,'netshed','knits linen mesh'],[15,'reels','mends tears'],[19,'store','keeps her brother honest'],[22,'home']],
    home:'store',
    lines:{
     hello:['Pike tear jagged, snags rip straight, and sturgeon walk through linen like cows. I read every net at a glance.','Watch your buttons by the net wheels. Last city man got hooked by his cuff and spun halfway round.','Léopold thinks he runs this cove, which is sweet. I know whose mesh is half an inch too tight for the warden.'],
     again:['Shuttle never stops till the sun drops. What news from the north shore?','Bring me dry linen twine any time you pass a store that sells honest thread.'],
     evening:['Eyes get tired on fine mesh at dusk. Time to let the men argue over chowder.'],
     rain:['Mending inside the netshed smells of tarred twine and cedar oil. Cosier than Nora’s taproom.'],
     winter:['We knit three miles of new gill-net between Christmas and April. My thumbs could crack walnuts.'],
     known:['You have sharper eyes than the fishery warden. Not that that sets a high bar.'],
     trouble:['I have a six-inch steel mending needle and zero patience!','Step back from my nets!'],
     about:['Clara writes neater figures than my brother ever could, and she does not drop brine on the ledger.','Silas sits on the dock claiming his left knee predicts gales. Funny how it only aches when nets need hauling.']
    }},
   {id:'oskar',name:'Oskar Virtanen',sex:'m',age:46,role:'icehouse keeper',
    looks:'wool cardigan in mid-summer, iron ice-tongs on his shoulder, calm pale eyes',temper:'dry',
    day:[[6,'icehouse','packs lake ice'],[11,[12.5,-2],'checks cold boxes'],[15,[2,42],'loads ice chests'],[19,[4,29],'checks evening ice boxes'],[22,'home']],
    home:'cabin1',
    lines:{
     hello:['In February I saw two hundred blue ice blocks. In July I wear two sweaters and sell January at Montreal rates.','Shut the vault door quick. Warm air costs five pounds of ice every time someone stands in the doorway gossiping.','Whoever took Léopold’s roe kegs tracked yellow sawmill sawdust on my clean pine floor. Not our sawdust.'],
     again:['Cold inside, warm outside. Simple trade.','Bring a coat if you step past my threshold.'],
     evening:['After ten hours in the icehouse, nothing feels right except birch steam and hot rocks.'],
     rain:['Rain cannot get through two feet of dry sawdust. The ice does not care what the sky does.'],
     winter:['Harvest season. Ice is honest work; you never have to chase it with a net.'],
     known:['Door stays bolted tight now. Good work finding where those kegs went.'],
     trouble:['Ice tongs grip bone just as easy as lake ice. Move along.','Leave the icehouse!'],
     about:['Eero Salonen out on Gander Island is my cousin. Stubborn man, won’t move to the mainland while the whitefish bite.','Hélène smokes fish finer than any smokehouse on the lake, when the bear leaves her alone.']
    }},
   {id:'nora',name:'Nora Hannigan',sex:'f',age:44,role:'tavern-keeper',
    looks:'red hair coiled high, brass tap key at her waist, quick laugh',temper:'warm',
    day:[[7,'inn','simmers chowder'],[11,'inn','serves boatmen'],[16,'bench','shells peas'],[18,'inn','runs the taproom'],[23,'home']],
    home:'inn',
    trade:{sells:{chowder:5,spitfish:3,sprucebeer:3,cordial:5,stew:4},buys:{fish:3,berries:2,grain:2,meat:4}},
    lines:{
     hello:['Welcome to The Roe and Rudder! Chowder stands a rudder upright, and my oak ladle settles bar fights first.','Boatmen from every shore tie up here when West Bay blows white. Half of Nipissing’s gossip starts at my table.','Grab a bowl before Rémus brags about his cedar skiff. He’s already raced three clouds and a loon this week.'],
     again:['Back dry or back soaked? Either way, soup fixes both.','Sit near the hearth if the bay wind got through your coat.'],
     evening:['Lanterns lit, mugs full, and Silas telling the same fog story for the fourth time this month.'],
     rain:['Best night of the week! Every skiff on the bay pulls into our cove and stays till morning.'],
     winter:['Ice-fishermen thaw their boots on my fender till the whole room smells of wet wool and lake trout.'],
     known:['First mug is always fuller for folks who keep the village out of trouble.'],
     trouble:['Not under my roof! Out into the shingle before I brain you with the chowder ladle!','Put that away right now!'],
     about:['Hélène is ready to sleep inside her own smokehouse with a rifle waiting for that black bear.','Gaspard acts sour until somebody compliments his barrel hoops, then he beams like a bridegroom.']
    }},
   {id:'remus',name:'Rémus Sabourin',sex:'m',age:27,role:'skiff-racer',
    looks:'rolled wool sleeves, narrow cedar paddle across his shoulders, cocky grin',temper:'bold',
    day:[[6,[-2,38],'rubs tallow on his hull'],[10,[-2.2,24],'boasts on the wharf'],[14,'boathouse','pesters Ewan'],[19,[2.2,9.5],'takes wagers'],[22,'home']],
    home:'inn',
    lines:{
     hello:['Ten minutes flat from this jetty to Phil Ouellette’s ferry dock! My silver says you see only my back, eh!','Aunt Hélène says I waste my youth waxing planks. Ben voyons! She’s just sore I beat the mail steamer to Cairn!','Wait till two-foot chop kicks up. That’s when a narrow cedar bow leaves those broad tubs wallowing, pas vrai?'],
     again:['Ready to eat my wake, tabarnac, or still wetting a finger to check which way the breeze blows?','Ewan hid my spare oarlocks because I tried to plane my keel half an inch thinner, le vieux jaloux.'],
     evening:['Sun on West Bay turns the water to copper. Best hour for a fast sprint before she goes glassy.'],
     rain:['Rain knocks the chop flat! Fastest water you will ever row on Nipissing, viens voir!'],
     winter:['Soon as she freezes, I bolt iron runners under my skiff and race the ice-boats. Aunt Hélène calls me fou, ostie!'],
     known:['Ten minutes beaten! All right, you win the silver and a round at Nora’s. Next time we race to Lamp!'],
     trouble:['Hey, viarge! Watch my hull! Put that away before you scratch my cedar!','Keep your iron off my skiff, crisse!'],
     about:['Phil Ouellette at Goose-Channel Ferry keeps a pocket watch accurate to the second. Honest judge, terrible card player.','Clara tells me I brag too loud. She still times every sprint I make from the wharf.']
    }},
   {id:'clara',name:'Clara Finch',sex:'f',age:23,role:'tally-clerk',
    looks:'brass-nib pen tucked behind her ear, neat grey shawl, smudges of blue ink',temper:'quick',
    day:[[6,[2,44],'weighs morning catch'],[10,[-9,-8],'enters weights'],[14,[7,-12],'writes manifests'],[18,'inn','checks tallies'],[21,'home']],
    home:'store',
    lines:{
     hello:['Every fish on that gallows scale goes in my book to the quarter-pound. Slip gravel in a pike and I bill you.','My cousin Percival surveys high-water marks on the north marsh. We Finches like numbers that sit still.','Keep your wet elbow off the manifest page! Blotted ink costs me twenty minutes with a penknife.'],
     again:['Catch is running heavy today. Four sturgeon over ninety pounds before nine o’clock.','If you see Percival up near Lavigne, tell him his aunt sent dry wool socks and he forgot them on my porch.'],
     evening:['Columns added, cross-checked, and blotted dry. Best five minutes of the day.'],
     rain:['I write under the netshed eave when it pours. Rain turns blue ink into soup.'],
     winter:['Half the fishermen cannot read their own summer tallies by January, so I stay busy settling arguments.'],
     known:['Clean work. I entered your reward right in the margin with a neat star beside it.'],
     trouble:['Keep clear of the scales and the ledger!','Help! Somebody on the wharf!'],
     about:['Marguerite knows every boat on West Bay just by the slap of its oars.','Léopold trusts Gaspard’s kegs more than any bank vault in North Bay.']
    }},
   {id:'benoit',name:'Benoît Proulx',sex:'m',age:48,role:'marsh-trapper',
    looks:'oiled canvas coat, cattail fluff on his boots, quiet dark eyes',temper:'watchful',
    day:[[5,[-2,48],'checks his punt'],[9,'hides','scrapes pelts'],[14,'cabin1','mends snares'],[18,'inn','sits by the door'],[21,'home']],
    home:'cabin1',
    trade:{sells:{furs:5,hide:5,snare:4,meat:3},buys:{powder:4,shot:3,grease:5}},
    lines:{
     hello:['Those east sedges hide more muskrat and bear than road travellers guess. Walk soft and watch the alder tips.','That black bear raiding Hélène’s smokehouse has a notched left ear. Sleeps on the blueberry ridge south-east.','Never shoot a duck where the current takes it into deep reeds unless you like swimming in October.'],
     again:['Wind is right for tracking today. Soft ground holds a clean pad-print.','Need snares or bear grease for cold water? I keep both dry under oilcloth.'],
     evening:['Marsh wakes up at dusk. Frogs, bitterns, and bears looking for smoked fish.'],
     rain:['Rain kills scent and hides footsteps. Good weather for stalking, bad weather for dry powder.'],
     winter:['Frozen marsh lets you walk straight across bays that take an hour to paddle in July.'],
     known:['One less smokehouse thief in the bush. Hélène gave me two smoked whitefish just for pointing you to his ridge.'],
     trouble:['I track quiet and shoot straight. Walk the other way.','Drop it now.'],
     about:['Raoul Picard deeper in the south bush runs the cleanest trapline west of Elmwatch.','Josaphat out on the island uses tarred twine from the same spool as Boompoint’s wharf crew.']
    }},
   {id:'silas',name:'Silas Crooker',sex:'m',age:71,role:'retired keeper',
    looks:'oilskin sou’wester even in sun, brass polishing rag, knotted hands',temper:'gravelly',
    day:[[7,[1,52],'watches the west swell'],[11,'bench','polishes lamp glass'],[16,[0,52],'checks barometer'],[19,[-2,9],'tells gale stories'],[22,'home']],
    home:'cabin2',
    lines:{
     hello:['Wind backs south-west before noon, mark my left knee. Three whitecaps off the point by four o’clock.','Twenty-two years trimming wicks taught me this: every sailor knows the channel till he hits granite.','Keep a spare wick dry in a corked bottle. Wet cotton never lit a lantern for a drowning man.'],
     again:['Barometer dropped a hair since breakfast. Tie your painter with two half-hitches.','See that bright patch over Goose Islands? That is where the squalls hide.'],
     evening:['Never trust a calm sunset on Nipissing. The lake only holds its breath so it can slap harder.'],
     rain:['Rain beats the wave tops down. I will take a steady pour over a dry west blow any day.'],
     winter:['I miss the open water in February, though my knee likes the stove better than a wet rock.'],
     known:['Good sailor’s head on you. You actually check the horizon before stepping off the pier.'],
     trouble:['I swung a boat-hook in seventy-five and my grip has not softened!','Get off my jetty!'],
     about:['There is a Dominion Marine crate of spare lamp wicks stranded out on one of the middle islands if anybody has the sense to row out for it.','Angus Drummond on Gander Island is the only skipper left who still reads the clouds properly.']
    }},
   {id:'helene',name:'Hélène Sabourin',sex:'f',age:49,role:'fish-smoker',
    looks:'birch-smoke smell on her wool apron, steady brown eyes, heavy poker in her hand',temper:'blunt',
    day:[[6,'smokehouse','lights alder chips'],[10,'smokehouse','hangs whitefish'],[15,'woodpile','splits green birch'],[19,[9,-12],'scolds Rémus'],[22,'home']],
    home:'smokehouse',
    trade:{sells:{whitefish:3,spitfish:3},buys:{wood:2,fish:2}},
    lines:{
     hello:['Green alder for sweet smoke, dry birch for coals, never pine unless you like whitefish tasting of tar.','A scarred black bear lifted my smokehouse latch twice, skipped the pike, and ate fourteen smoked whitefish, le p’tit crisse!','If my nephew Rémus spent half the effort splitting alder that he wastes waxing skiffs, I’d retire by August.'],
     again:['Shut the smokehouse door quick! Smoke belongs on the fillets, not in the sky.','Smell that? Sweet enough to bring a bear down from the ridge, which is my exact problem.'],
     evening:['Coals banked low for the overnight cure. Now I lock the door with an oak bar.'],
     rain:['Damp wood makes thick white smoke. Good for flavour if you keep the draft open.'],
     winter:['Cold-smoked lake fish keeps straight through snow season without losing a drop of oil.'],
     known:['My smokehouse latch held all week and the whitefish are safe. Here, take the fattest side off the top rack.'],
     trouble:['This iron fire-poker is red-hot at the tip! Try me!','Get away from my smokehouse!'],
     about:['Benoît knows where that bear beds down behind the blueberry ridge. Ask him if you want tracks.','Nora puts my smoked whitefish into her Friday chowder and pretends it is her own secret.']
    }},
   {id:'gaspard',name:'Gaspard Thibault',sex:'m',age:61,role:'cooper',
    looks:'thick leather apron, curved drawknife at his belt, oak sawdust on his knees',temper:'crusty',
    day:[[6,'cabin2','shapes oak staves'],[10,[5,22],'drives iron hoops'],[15,'store','tests keg seams'],[19,'inn','argues with Ewan'],[21,'home']],
    home:'cabin2',
    lines:{
     hello:['Quarter-sawn white oak, fire-bent just right. If a caviar keg leaks one drop to Montreal, I’ll eat the hoops.','Ewan thinks bending boat ribs is art. A skiff just keeps water out; my kegs keep two hundred bucks of roe in!','Tap a good stave with your knuckle. It rings like a dry bell.'],
     again:['Mind the iron hoop-driver on the bench. Dropped it on my boot in ninety-two. The tabarnac I said is still going round the bay.','Need a dry barrel? Wait your turn behind Léopold.'],
     evening:['Hands smell of toasted white oak. Finest perfume in the province.'],
     rain:['Wet weather swells barrel staves tight as a drum. Only good thing rain ever did.'],
     winter:['I season oak billets behind my stove all winter so they bend sweet in May.'],
     known:['Good on you for bringing my two oak kegs back without a dent in the bilge.'],
     trouble:['Step away from my cooperage before I hoop your ankles together!','Clear out!'],
     about:['Oskar is gentle with my kegs, which is more than I can say for the steamer deckhands.','Léopold checks every stave like a banker checking silver. Keeps me sharp.']
    }}
  ],
  jobs:[
   {id:'pikes-narrows.roe-thief',giver:'leopold',title:'Two Kegs of Sturgeon Roe',kind:'mystery',
    offer:'Two oak kegs of prime cured roe vanished from my icehouse last night without a mark on the padlock. Oskar found strange yellow sawdust on the floor. Find out who took my shipment before the Montreal boat sails.',
    ask:'Trace the stolen roe kegs',
    steps:[
     {do:'find',at:'pikes-narrows',x:14,z:-2,label:'Examine the icehouse floor and latch',text:'Yellow pine sawdust leads from the icehouse door to the shore, where a loop of Boompoint tarred twine caught on a cedar snag. No lock was forced, meaning someone copied Oskar’s brass peg.',log:'Yellow sawdust and tarred twine lead from the icehouse straight to a skiff landing.'},
     {do:'ask',who:'gander-station.angus',text:'“Saw a narrow dark skiff rowing hard south-west before dawn with two white-oak kegs under an oilskin. Looked like Josaphat Leblanc’s low hull, heading back toward his upturned boat below Cairn.”',log:'Captain Angus Drummond saw Josaphat Leblanc rowing two white-oak kegs toward his island camp.'},
     {do:'find',at:'upturned-skiff',x:-2,z:2,label:'Look under Josaphat’s overturned skiff',text:'Tucked behind a stack of salt sacks sit both of Léopold’s branded oak kegs, still cold and sealed tight.',log:'Found both stolen roe kegs hidden under Josaphat’s overturned skiff.'},
     {do:'ask',who:'upturned-skiff.josaphat',text:'“All right, all right! My nets tore twice this month and the merchant at Cairn was going to seize my skiff. I have not opened a single stave. Let me haul nets for Desjardins till autumn instead of putting me in irons.”',log:'Josaphat confessed he stole the kegs to pay off his boat debt and begs to work it off.'},
     {do:'choose',text:'Decide how to settle Josaphat Leblanc’s theft with Léopold Desjardins.',
      options:[
       {say:'Tell Léopold everything and have Josaphat barred from the cove',then:[
        {do:'ask',who:'pikes-narrows.leopold',text:'“Both kegs untouched and the thief named in daylight. I am fitting a double iron bolt today and sending word to Cairnmarket to watch his skiff.”',log:'Reported Josaphat in full and returned both kegs to Léopold.'}
       ],end:'turned-in'},
       {say:'Convince Léopold to let Josaphat work off the debt salting nets',then:[
        {do:'ask',who:'pikes-narrows.leopold',text:'“Hmph. Marguerite says he knits fast when he is sober, and my kegs are still cold. Very well, he works my dock till October, and one slip sends him to the magistrate.”',log:'Léopold agreed to let Josaphat work off his debt on the Pike’s Narrows dock.'}
       ],end:'worked-off'}
      ]}
    ],
    reward:{gold:25,whitefish:3,mapletrout:2},
    after:'Both kegs made the steamer still chilled to the core. My reputation in Montreal stays spotless thanks to you.',
    changes:{prop:'icehouse-bolted'}},
   {id:'pikes-narrows.bay-sprint',giver:'remus',title:'The West Bay Ten-Minute Run',kind:'race',
    offer:'Ten minutes flat from my jetty out across West Bay to Phil Ouellette’s dock at Goose-Channel Ferry! Everybody talks big at Nora’s tables, nobody beats my clock. Ready to prove your boat or your legs?',
    ask:'Race the clock to Goose-Channel Ferry',
    steps:[
     {do:'reach',x:-17462,z:-809,r:24,within:600,log:'Reached Goose-Channel Ferry Landing inside ten minutes!'},
     {do:'ask',who:'goose-channel-ferry.phil',text:'“By the brass hands of my railway watch, you beat Rémus’s mark with seconds to spare! Tell that cocky nephew of Hélène’s I signed his slip with a grin.”',log:'Phil Ouellette timed and signed your crossing.'},
     {do:'ask',who:'pikes-narrows.remus',text:'“Phil signed it?! Impossible! You must have caught a freak west gust! Fine, silver is silver. Next week we race all the way to Gander Island.”',log:'Collected your wager from Rémus Sabourin.'}
    ],
    reward:{gold:20,chowder:2,sprucebeer:2},
    after:'Do not go bragging too loud at Nora’s. Give me three days to tallow my keel and we go again.'},
   {id:'pikes-narrows.black-bear-smokehouse',giver:'helene',title:'The Smokehouse Epicure',kind:'hunt',
    offer:'A huge black bear with a notched ear has learned to lift my smokehouse latch and steals only the smoked whitefish, leaving the pike untouched. Benoît says he beds half a mile southeast on the blueberry ridge. Deal with him and bring back meat for Nora’s stewpot.',
    ask:'Hunt the smokehouse-raiding bear',
    steps:[
     {do:'find',at:'pikes-narrows',x:16,z:14,label:'Check the clawed smokehouse latch',text:'Deep curved claw marks polish the iron latch smooth. Tufts of coarse black hair cling to the cedar frame, smelling strongly of alder smoke and smoked whitefish.',log:'Inspected the bear’s claw marks on the smokehouse door.'},
     {do:'hunt',animal:'bear',n:1,x:-23200,z:3150,r:180,log:'Tracked down and stopped the scarred smokehouse bear on the ridge.'},
     {do:'bring',good:'meat',n:2,to:'pikes-narrows.helene',text:'“There will be bear stew at Nora’s tonight and my whitefish will finally reach Elmwatch intact. Thank you.”',log:'Delivered the game meat to Hélène.'}
    ],
    reward:{gold:18,whitefish:4,salve:1},
    after:'Not a scratch on my door since sundown. Take these four smoked whitefish while they are still warm from the alder rack.'}
  ]},
 {id:'verner-siding',size:'village',kind:'Exhibition cheese creamery and siding',on:'road',
  name:'Verner Siding',x:-13500,z:-17630,yaw:0,r:68,
  text:'Beside Highway 17, a fourteen-metre timber hoist-gallows holds Verner’s three-ton exhibition cheddar above a permanently buckled dray wagon. Chalk-white limewashed dairy buildings crowd close around the tight working yard, leaving marks of every failed scheme to move the giant wheel: a sawn-out creamery doorway still four feet too narrow, a snapped hemp rope, a timber skid-ramp leading nowhere into the open hayfields, queueing milk carts, a loose Jersey cow, and cheesemakers arguing loudly with tape measures.',
  buildings:[
   {id:'creamery',type:'barn',w:15.6,d:10.4,h:4.5,ridge:3.9,x:-16.5,z:1.5,a:1.57,name:'The Great Verner Creamery & Vat Hall',paint:0xefeae0,style:0,seed:311,open:true},
   {id:'weighhouse',type:'store',x:9.5,z:-26.0,a:3.14,name:'Highway 17 Weigh-House & Curd Store',paint:0x6b8294,style:1,ridge:2.5,seed:313,open:true},
   {id:'cooperage',type:'smithy',x:13.8,z:-9.5,a:-1.75,name:'Cooper’s Hoop & Iron Shop',paint:0x5c7282,style:2,ridge:2.2,seed:317,open:true},
   {id:'boiler',type:'cookhouse',x:17.5,z:2.2,a:-2.05,name:'Steam-Boiler & Churn Washhouse',paint:0x8e4a3b,style:0,ridge:2.1,seed:331,open:false},
   {id:'inn',type:'inn',x:-13.0,z:-17.5,a:.72,name:'The Curd-Cutter’s Inn',paint:0xe8d9b0,style:1,ridge:2.8,seed:337,open:true},
   {id:'station',type:'station',x:-4.5,z:19.5,a:3.02,name:'Verner Siding Freight Station',paint:0x5c7282,style:0,ridge:2.5,seed:347,open:true},
   {id:'depot',type:'depot',x:-24.5,z:-11.5,a:1.15,name:'Milk-Can Receiving Shed',paint:0xba8f4a,style:2,ridge:2.2,seed:349,open:false},
   {id:'icehouse',type:'icehouse',x:-17.5,z:15.8,a:.58,name:'Sawdust Ice & Cold-Curing Vault',paint:0xe4dfd4,style:0,ridge:1.9,seed:353,open:false},
   {id:'stable',type:'stable',x:-31.5,z:4.5,a:1.42,name:'Jersey & Ayrshire Milking Barn',paint:0x8d5b3e,style:1,ridge:2.8,seed:359,open:false},
   {id:'bunkhouse',type:'bunkhouse',x:-29.0,z:-24.5,a:.45,name:'Verner Dairy-Crew Bunkhouse',paint:0xe6e0d2,style:2,ridge:2.1,seed:367,open:false},
   {id:'house1',type:'house',x:24.5,z:-22.0,a:-2.42,name:'Head Cheesemaker’s House',paint:0xefeae0,style:0,ridge:2.6,seed:373,open:false},
   {id:'cabin1',type:'cabin',x:31.5,z:-8.5,a:-1.30,name:'Cooper’s Cottage',paint:0x6b8294,style:1,ridge:2.0,seed:379,open:false},
   {id:'house2',type:'house',x:-24.5,z:27.5,a:2.38,name:'Station Agent’s House',paint:0xe8d9b0,style:2,ridge:2.5,seed:383,open:false},
   {id:'smokehouse',type:'smokehouse',x:27.0,z:7.5,a:-1.85,name:'Whey-Butter & Wax Shed',paint:0x9b6d4a,style:0,ridge:1.8,seed:389,open:false}
  ],
  props:[
   {id:'cheese-gallows',type:'sign',custom:'verner-cheese-gallows',x:0,z:0,a:0,fixed:true},
   {id:'failed-plans',type:'sawhorse',custom:'verner-failed-plans',x:0,z:0,a:0,fixed:true},
   {id:'yard-queue',type:'cart',custom:'verner-yard-queue',x:0,z:0,a:0,fixed:true},
    {id:'vat-hall',type:'table',custom:'verner-vat-hall',x:-16.5,z:1.5,a:1.57,fixed:true},
   {id:'hwy-sign',type:'sign',x:-4.8,z:-41.5,a:.12,fixed:true,text:'VERNER SIDING\nHOME OF THE THREE-TON CHEDDAR'},
   {id:'weigh-sign',type:'sign',x:4.2,z:-30.5,a:3.14,fixed:true,text:'WEIGH-HOUSE & CURD STORE\nFRESH SLICES DAILY'},
   {id:'well',type:'well',x:6.8,z:-12.2,a:0},
   {id:'trough1',type:'trough',x:-11.8,z:-24.5,a:.52},
   {id:'hitch1',type:'hitch',x:-4.2,z:-22.5,a:.25},
   {id:'hitch2',type:'hitch',x:12.5,z:-20.5,a:-.4},
   {id:'bench1',type:'bench',x:-6.8,z:-19.5,a:.68},
   {id:'bench2',type:'bench',x:3.2,z:12.8,a:3.0},
   {id:'bench3',type:'bench',x:11.0,z:-18.0,a:-1.4},
   {id:'table1',type:'table',x:-9.2,z:-11.2,a:.3},
   {id:'crates1',type:'crates',x:-1.5,z:13.2,a:.12},
   {id:'barrels1',type:'barrels',x:12.2,z:-1.5,a:0},
   {id:'barrels2',type:'barrels',x:-12.5,z:10.5,a:.25},
   {id:'grindstone1',type:'grindstone',x:10.4,z:-8.5,a:-.3},
   {id:'woodpile1',type:'woodpile',x:20.2,z:-2.6,a:.15},
   {id:'woodpile2',type:'woodpile',x:-21.5,z:-18.5,a:.4},
   {id:'woodpile3',type:'woodpile',x:-14.5,z:25.5,a:-.2},
   {id:'fire',type:'fire',x:9.2,z:6.8,a:0},
   {id:'washing1',type:'washing',x:25.5,z:-14.5,a:.2},
   {id:'washing2',type:'washing',x:-22.5,z:20.5,a:-.25},
   {id:'flag',type:'flag',x:5.2,z:-34.5,a:0},
   {type:'lantern',x:-3.8,z:-35.0,a:0},
   {type:'lantern',x:4.5,z:-25.5,a:0},
   {type:'lantern',x:-7.2,z:-9.5,a:0},
   {type:'lantern',x:8.5,z:-9.0,a:0},
   {type:'lantern',x:-6.5,z:7.5,a:0},
   {type:'lantern',x:6.8,z:8.0,a:0},
   {type:'lantern',x:14.8,z:-4.2,a:0},
   {type:'lantern',x:-2.5,z:15.5,a:0},
   {type:'fence',x:-26.0,z:10.5,to:[-22.0,16.5]},
   {type:'fence',x:21.5,z:-16.5,to:[28.5,-16.5]}
  ],
  doings:[
   {id:'crank-hoist',do:'lift',x:-5.2,z:2.5,reach:3.6,sound:'wood',flag:'verner-siding.hoist-cranked',shared:true,
    label:'Heave on the oak cheese-hoist capstan',
    lines:['The oak capstan groans, the iron pawls clack, and the eleven-metre balance beam tilts three inches while six thousand pounds of waxed cheddar sway lightly above the crushed wagon.','Armand calls over his tape measure: “See how balanced she hangs? Just needs one slightly wider railway car!”']},
   {id:'measure-cheese',do:'measure',x:2.6,z:-5.4,reach:3.6,
    label:'Sight the four-foot brass calliper across the cheddar',
    lines:['You stretch the yellow linen tape straight across the shadow of the giant wheel: fifteen feet from hoop to hoop. Across the yard, the freshly sawn creamery doorway measures eleven feet wide.','Roland taps his railway notebook grimly: “Four feet short in May, four feet short in August. Arithmetic does not budge for beeswax.”']},
   {id:'sample-curd',do:'listen',x:-4.6,z:6.0,reach:3.2,
    label:'Pinch a warm yellow curd from the tasting tub',
    lines:['Sharp, nutty, squeaky-fresh Verner cheddar curd melts clean on your tongue. Behind the tub, Pascal and Amélie freeze with full cheeks and grin guiltily.','Mathilde calls across the yard: “Leave half a bucket for the weigh-house, you two, and stop feeding the Jersey cow!”']},
   {id:'inspect-ramp',do:'rest',x:13.2,z:14.2,reach:3.8,
    label:'Walk up Plan #2, the skid-ramp to nowhere',
    lines:['From the high empty lip of the greased pine skid-ramp you look straight out through the gap in the buildings over open sunlit hayfields, with not a rail or flatcar within fifty yards.','Marcelin sighs from below: “Fine carpentry, wrong direction. Nobody told me the railway moved the spur north.”']}
  ],
  paths:[
   [0,-49,0,-24,4.2],
   [0,-24,0,-8,3.6],
   [0,-24,9.5,-21,2.6],
   [0,-24,-9.5,-16,2.8],
   [-9.5,-16,-9.5,2,3.0],
   [-9.5,2,-4.5,14,2.8],
   [0,-8,9.5,-7,2.8],
   [9.5,-7,15.5,-3.5,2.4],
   [0,-8,-8.5,-4,2.6],
   [0,8,12.5,13.5,2.6],
   [0,8,-4.5,15.5,2.8],
   [-15,-12,-22,-11.5,2.2],
   [10,-22,20,-20,2.2],
   [-16,12,-21,23,2.0]
  ],
  beasts:[
   {kind:'cow',x:4.8,z:4.4,n:1},
   {kind:'cow',x:-26.5,z:11.5,n:2},
   {kind:'horse',x:-6.2,z:-21.2,n:1},
   {kind:'dog',x:-2.2,z:-9.2,n:1},
   {kind:'dog',x:11.8,z:-3.2,n:1},
   {kind:'hen',x:12.5,z:4.8,n:5},
   {kind:'cat',x:-7.8,z:-13.8,n:1}
  ],
  finds:[
   {id:'wax-ledger',x:10.5,z:-24.5,y:.7,label:'Lift the weigh-house curd-tally box',
    text:'Inside an oak ledger box sit three silver crowns, a fresh cake of pale beeswax, and a betting sheet listing fourteen failed plans to roll the three-ton cheddar onto a flatcar.',
    give:{gold:4,oil:1}},
   {id:'cooper-tin',x:15.2,z:-5.2,y:.6,label:'Check the cooperage steam-box tin',
    text:'Tucked behind a stack of bent oak hoops lie two stout iron hoop-wedges, a brass folding pocket rule, and three crowns left for barrel work.',
    give:{wedge:2,gold:3}}
  ],
  people:[
   {id:'armand',name:'Armand Pelletier',sex:'m',age:56,craft:'head cheesemaker',
    looks:'wax-speckled white dairy apron, four-foot brass calliper tucked under one arm, booming proud moustache',temper:'boisterous',
    day:[[6,'creamery','checks morning vats'],[9,[1.6,-6.0],'argues with tape measures'],[15,[3.0,-2.8],'inspects cheese hoops'],[19,'inn','boasts over spruce beer'],[22,'home']],
    home:'house1',
    lines:{
     hello:['Hold your horse and look up! Six thousand one hundred and forty pounds of pure Nipissing cheddar, hooped in white oak and shining like sovereign gold!','Yes, we sawed the creamery doorway wider in May, and yes, she is still four feet shy. That only proves we made a proper cheese instead of a tea biscuit!','Over at St-Charles they hide little pocket-sized cellar socks you can smell from the gravel. Real cheddar takes a flatcar, a winch, and two counties of milk!'],
     again:['Back for another look at the pride of Highway 17? Wait till you see the fresh slice we cut once the judge wires back.','Tell Roland Brassard my calliper is true to the hair; it is his railway boxcars that keep shrinking every year!'],
     evening:['Lanterns reflect right off the beeswax rind after dusk. Travellers stop two hundred yards up the road thinking the moon landed in our yard.'],
     rain:['Quick, tie down the straw rain hat! Three tons of cheddar stays bone-dry under woven thatch while St-Charles sits damp in a stone hole.'],
     winter:['Come January that giant wheel cures slow and sharp as a frost morning. Not a crack in the wax all winter.'],
     known:['There is a traveller with honest eyes and a steady tape! You earned a thick wedge off the Verner monument anytime you ride past.'],
     trouble:['Whoa now! Put that iron away before you chip my beeswax rind!','Step back from the gallows with that weapon!'],
     about:['Germaine Lefebvre at St-Charles Creamery claims cheese belongs in a dark cellar. Easy to say when you can fit your whole month’s batch in a coat pocket!','Marcelin built a fine ramp over by the hayfields, though nobody asked which side the tracks were on.']
    }},
   {id:'roland',name:'Roland Brassard',sex:'m',age:42,craft:'railway freight agent',
    looks:'peaked blue railway cap, rolled yellow linen measuring tape stretched between both fists, exasperated squint',temper:'dry',
    day:[[6,'station','opens freight desk'],[9,[4.0,-5.8],'argues over cheese width'],[15,'station','writes Toronto freight wires'],[19,'bench2','counts boxcar clearances'],[21,'home']],
    home:'house2',
    lines:{
     hello:['Fifteen feet across the oak hoops. A standard Canadian Pacific boxcar door is six feet wide, and even an open flatcar is nine. Yet Armand keeps asking me to measure again!','Look straight under the cheese: that bent dray wagon lasted four seconds before both rear wheels bowed out like a duck’s feet.','Every week I wire Toronto asking for a wider flatcar, and every week they wire back asking if Verner is pulling their leg.'],
     again:['Did the cheese shrink four feet while I blinked? No? Then she is still hanging right here till Confederation Jubilee.','Tell Armand I love his cheddar, I truly do, so long as somebody cuts it into slices small enough to pass through a door.'],
     evening:['Telegraph is quiet, tape measure is coiled, and the giant cheddar has not moved half an inch since breakfast.'],
     rain:['Nothing funnier on the whole northern line than six grown men hoisting a five-metre straw sunhat onto a cheese in a cloudburst.'],
     winter:['At least in winter we could drag her on greased sleigh runners, if Armand would ever let us lower her off the gallows.'],
     known:['Glad to have one sensible witness on the yard! Half this parish thinks stubbornness overrides carpentry.'],
     trouble:['Put that iron up immediately! This is a railway freight yard!','Step away from the station platform!'],
     about:['Louise over at the Highway 17 Weigh-House sells more cheddar slices to curious travellers than we ever shipped in crates.','Marcelin swears Plan #3 will use two oxen and greased birch skids. Heaven help the fence posts.']
    }},
   {id:'louise',name:'Louise Courchesne',sex:'f',age:44,craft:'weigh-house storekeeper',
    looks:'slate-blue wool shawl over chalk-white apron, brass counter scoop, quick amused smile',temper:'brisk',
    day:[[6,'weighhouse','opens highway shutters'],[9,[7.8,-21.4],'greets Highway 17 travellers'],[14,'weighhouse','weighs curd parcels'],[18,'bench3','tallies road sales'],[21,'home']],
    home:'weighhouse',
    trade:{sells:{food:2,oatcakes:2,bannock:2,cloth:4,oil:3,grain:2},buys:{berries:2,maple:4,furs:5}},
    lines:{
     hello:['Welcome to the Highway 17 Weigh-House! Everybody stops to laugh at the three-ton cheddar, and half of them leave with two pounds of curds and a story.','My counter faces straight onto the highway so drivers spot our sign before they even brake for the gallows.','Fresh cheddar curds, dry bannock, lamp oil, and honest weights. Step right inside off the gravel.'],
     again:['Back from the gallows? Armand and Roland have worn a rut in the gravel pacing that yellow tape back and forth.','Careful around the tasting bench; the Couture children have quicker fingers than a pair of barn jays.'],
     evening:['Road lanterns lit, curd crocks covered in damp linen, and the cash tin heavy from curious travellers.'],
     rain:['Rain brings every highway buggy right under my verandah while Armand scrambles up the ladder with the giant straw hat.'],
     winter:['Travellers buy double oatcakes and sharp aged cheddar once the north wind sweeps across the Verner flats.'],
     known:['Honest coin and a good eye for parish mischief! Saved you a crisp wedge from the center cut.'],
     trouble:['Out of my weigh-house right now! Put that weapon away!','Keep that off my steps or I will shout for the whole yard!'],
     about:['Folks coming east from St-Charles always brag about Germaine’s ripe cellar wheels, right up until they see ours towering over the rooftops.','Henriette at the Curd-Cutter’s Inn puts our sharp cheddar straight into her onion soup; smells heavenly across the lane.']
    }},
   {id:'henriette',name:'Henriette Dumoulin',sex:'f',age:51,craft:'innkeeper',
    looks:'butter-yellow neckerchief, flour-dusted forearms, wooden soup ladle hooked in her belt',temper:'warm',
    day:[[6,'inn','stokes kitchen range'],[9,[-7.4,-13.4],'watches milk-cart queue'],[14,'inn','serves noon soup'],[18,'inn','pours spruce beer'],[22,'home']],
    home:'inn',
    trade:{sells:{stew:3,tourtiere:4,peasoup:3,sprucebeer:2,oatcakes:2},buys:{meat:3,fish:2,berries:2,maple:3}},
    lines:{
     hello:['Step into The Curd-Cutter’s Inn! Best hot pea soup and melted Verner cheddar between Sturgeon Falls and Sudbury.','Watch the milk carts queueing outside my porch; three mornings a week they line clean back toward Highway 17.','No horse or traveller passes that giant hanging cheese without stopping to stare, which keeps my stew kettle humming all day!'],
     again:['Hungry after listening to Armand and Roland argue over four feet of pine? Come sit by my stove.','Tell Mathilde the Jersey cow just nibbled my geranium box again before trotting past the gallows.'],
     evening:['Soup bowls stacked, fiddle tuning up in the parlour, and everybody inventing Plan #4 to move that cheese.'],
     rain:['Nothing fills an inn faster than a summer downpour and a giant cheddar wearing a woven straw hat outside the window.'],
     winter:['Thick tourtiere, hot cheddar toast, and birch logs cracking in the grate; best stop on the winter road.'],
     known:['Your bench by the window is always warm, friend! Take an extra bowl before you ride on.'],
     trouble:['Not inside my inn! Put that iron away at once!','Take your row back onto the highway!'],
     about:['Théodore Lachance in the cooperage makes tighter oak hoops than any shop in Montreal, and drinks twice as much tea.','Simone sweeps sawdust out of that sawn-out doorway every morning just to keep Armand humble.']
    }},
   {id:'theodore',name:'Théodore Lachance',sex:'m',age:49,craft:'hoop cooper and smith',
    looks:'steam-curled leather apron, iron hoop-driver tucked in his sash, wood shavings in his dark beard',temper:'hearty',
    day:[[6,'cooperage','steams white-oak staves'],[9,[13.2,-4.2],'fits cheese hoops in alley'],[15,'cooperage','rivets iron turnbuckles'],[19,'fire','drinks hot tea'],[21,'home']],
    home:'cabin1',
    trade:{sells:{bar:5,wedge:3,tools:6,peg:1},buys:{ore:3,wood:2,charcoal:2}},
    lines:{
     hello:['Mind the steam in this alley! Célestin boils the washhouse churns on one side and I steam fifteen-foot oak cheese hoops on the other.','Three thick white-oak hoops and six forged iron turnbuckles keep three tons of cheddar from slumping into a yellow hill.','Need honest iron bar, oak wedges, or shop tools? Step past the drying hoops into my cooperage.'],
     again:['Not a single stave has split on my three big hoops! Wish I could say the same for Marcelin’s dray axle.','Célestin and I pushed our two shops close together on purpose so we can share boiler steam without hauling buckets across the yard.'],
     evening:['Steam box latched, anvil wiped clean, and the whole alley smelling of wet white oak and hot water.'],
     rain:['Steam and rain mix right together between these two roofs; keeps my ash staves supple for bending.'],
     winter:['Good dry oak split in November bends cleanest once you steam her soft over Célestin’s flue.'],
     known:['Solid hands on you! Those capstan wedges you drove sit tight as church timber.'],
     trouble:['Careful with that iron in my cooperage alley! Put it up!','Step clear of my forge door right now!'],
     about:['Armand wants a fourth hoop if the cheese stays up till autumn. I told him to buy a saw and feed the county first.','Germaine at St-Charles barely needs wooden hoops for her little cellar rounds; twine would hold them!']
    }},
   {id:'mathilde',name:'Mathilde Poirier',sex:'f',age:33,craft:'dairywoman and cowherd',
    looks:'rolled linen sleeves, dented tin milking pail swinging in her hand, straw stuck in her braid',temper:'cheerful',
    day:[[5,'stable','milks morning herd'],[9,[6.2,4.8],'chases loose cow in yard'],[15,[-9.2,-1.5],'delivers warm milk cans'],[19,'stable','beds down Jersey cows'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Whoa, Rosette! Come back here, you shameless butter-thief! That Jersey cow slipped her pasture latch again and marched straight into the yard!','Every morning she wanders under the three-ton cheddar like she is inspecting her own life’s work.','Two hundred pails of rich Jersey and Ayrshire milk went into that giant wheel, and Rosette acts like she owns the deed to Verner!'],
     again:['Still dodging a loose cow in the middle of the yard? She is harmless so long as you do not carry oatcakes in your pocket.','If you see Pascal and Amélie offering her cheese curds by the bench, shoo all three of them!'],
     evening:['Finally coaxed Rosette back through the barn gate with half a turnip and a lot of sweet French flattery.'],
     rain:['Cows love a warm summer drizzle; only people run indoors looking for hats.'],
     winter:['Clover hay smells sweet as July inside the milking barn when snow piles past the sills.'],
     known:['Ha! Rosette actually stood still for you! Maybe I should hire you to guard the pasture latch.'],
     trouble:['Hey! Put that away before you spook my dairy cows!','No weapons anywhere near my herd!'],
     about:['Oscar drives his milk cart six miles over gravel ruts without spilling a spoonful of cream.','Simone works harder in that vat hall than any two men and still laughs at Armand’s speeches.']
    }},
   {id:'oscar',name:'Oscar Béliveau',sex:'m',age:38,craft:'milk-cart driver',
    looks:'wide-brimmed straw farm hat, mud-flecked boots, brass milk-tally tag looped on his button',temper:'wry',
    day:[[6,[-6.0,-14.8],'queues milk cart in lane'],[10,[-7.6,-9.6],'waits with tinned churns'],[15,'depot','unloads cream cans'],[18,'inn','drinks spruce beer'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Three milk carts deep before ten o’clock and not a drop of cream souring in the sun! That is Verner dairy country for you.','Eight gleaming tinned churns in my bed, and every farmer down the concession swears his cows gave the richest half of that three-ton monster.','Mind the wheels along the lane; when Rosette the cow strolls through the queue, even my quiet bay mare rolls her eyes.'],
     again:['Still waiting my turn at the receiving dock. At least Armand and Roland give us free theatre while the churns rattle!','Ask Louise for a fresh oatcake if you pass the weigh-house; keeps a carter cheerful in line.'],
     evening:['Empty cans clattering in the cart bed all the way home; sweetest music on a dairy farm.'],
     rain:['Tight tin lids keep rain out of the milk, though my straw hat turns into a wet sponge in five minutes.'],
     winter:['Frozen milk cans slide easy on a bob-sleigh, so long as you keep the team trotting down the grade.'],
     known:['Always glad to share the yard with a friendly coat! Hop up on the dock if you want a cool dipper of whey.'],
     trouble:['Easy there! Spook my horse in this cart line and thirty milk churns go flying!','Put that iron up before my mare kicks this milk cart clean into the ditch!'],
     about:['Henriette lets us tie up by her porch trough whenever the receiving line backs up to the sign.','Marcelin is the finest barn-framer in the parish, which makes his ramp-to-nowhere twice as funny.']
    }},
   {id:'simone',name:'Simone Thibodeau',sex:'f',age:29,craft:'creamery vat hand',stayIn:true,
    looks:'crisp white head-kerchief, pine sawdust clinging to her hem, wide broom propped on her shoulder',temper:'bright',
    day:[[6,'creamery','stirs copper curd vats'],[9,'creamery','rakes warm cheese curds'],[14,[-9.6,2.2],'sweeps sawn-out doorway'],[18,'bench1','chats by inn porch'],[21,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Look right above my head: eleven feet wide after three hours with a two-man crosscut saw, and the cheddar hanging ten paces away is fifteen feet across!','Armand said cut till she clears. Nobody checked the timber wall posts until the lintel started groaning!','Step right inside the Great Creamery if you like; our copper curd vats are still warm from this morning’s batch.'],
     again:['Sweeping pale pine sawdust off the sill for the fourth time this week. Least the creamery smells like cedar and fresh butter!','Tell Pascal and Amélie I saw them sneaking yellow curds off the cooling bench not five minutes ago.'],
     evening:['Vats scrubbed shining clean with boiling water from Célestin’s boiler, and the wide doorway latched tight for the night.'],
     rain:['With a doorway sawn eleven feet wide, every east breeze blows rain straight onto my clean floor planks.'],
     winter:['We hang double canvas curtains across Armand’s famous saw-cut once November frost hits.'],
     known:['Good to see you back by the vat hall! Even Armand finally laughed at my chalk sign over the door.'],
     trouble:['Not near the creamery doorway! Put that weapon away!','Keep peace in the dairy yard!'],
     about:['Armand may be stubborn as an oak stump, yet he makes the finest sharp cheddar in northern Ontario.','Célestin keeps the washhouse boiler humming from five in the morning without ever burning a flue.']
    }},
   {id:'marcelin',name:'Marcelin Gagné',sex:'m',age:61,craft:'hoist rigger and carpenter',
    looks:'coil of hemp twine over one shoulder, grey sideburns, brass plumb-bob peeking from his waistcoat',temper:'sheepish',
    day:[[6,[-4.4,-2.8],'checks snapped hoist rope'],[11,[11.6,12.8],'inspects skid-ramp to nowhere'],[16,[-4.8,2.2],'greases oak capstan'],[19,'inn','defends his rigging'],[21,'home']],
    home:'house1',
    lines:{
     hello:['Do not look too hard at that frayed hemp coil by my boots. Two-inch manila rated for two tons, and Armand neglected to mention the cheese weighed three!','Over past the south-east gap sits Plan #2: ten metres of finest greased pine skid-ramp leading straight into empty hayfields because the railway shifted the siding north.','Still, my fourteen-metre gallows frame has not budged a sixteenth of an inch! Give the oak capstan a turn if you want to feel honest timber work.'],
     again:['Everybody teases me about the bent wagon and the ramp, yet nobody else volunteered to lift six thousand pounds of cheddar off the dirt!','Look straight past my ramp into the meadows; nicest open view in Verner, even if no flatcar ever parked under it.'],
     evening:['Capstan pawls pinned and the gallows joints checked before dark. She will hang till next century if Armand wants.'],
     rain:['Wet hemp swells tight and wet pine turns slick as butter; good night to leave the hoist locked.'],
     winter:['Frost locks the ground piers solid as bedrock, and the giant cheddar rides winter gales without creaking.'],
     known:['Best pair of hands ever laid on my hoist capstan! Next time Armand builds a monster cheese, we frame the door first.'],
     trouble:['Whoa, easy! Put that iron down before you nick a hoist rope!','Keep that away from my rigging!'],
     about:['Théodore makes the toughest iron straps on the north shore; without his gussets that balance beam would have folded in June.','Roland Brassard carries two tape measures just in case Armand hides the first one.']
    }},
   {id:'pascal',name:'Pascal Couture',sex:'m',age:11,craft:'curd-stealing boy',
    looks:'yellow cheddar crumbs around his grin, rolled trouser cuffs, pockets bulging with stolen curds',temper:'cheeky',
    day:[[7,[-4.0,5.2],'sneaks yellow cheese curds'],[13,[-3.4,4.8],'shares curds by bench'],[17,[4.2,3.6],'teases loose Jersey cow'],[20,'home']],
    home:'house2',
    lines:{
     hello:['Shhh! Keep your voice down! While Armand argues with the railway man over tape measures, Amélie and I test the fresh curds for quality!','Want one? Squeaks right against your teeth when it is warm from the vat!','My sister bets the giant cheese is going to hang there till we grow beards, and honestly I hope she is right.'],
     again:['Did Simone look this way? Quick, stand in front of the curd tub so she thinks you are inspecting the wood grain!','Rosette the cow followed me twice around the bent wagon trying to lick the salt off my sleeve.'],
     evening:['Pockets empty, supper bell ringing, and only one tiny stain on my shirt that Ma will never notice.'],
     rain:['Watching Armand climb up to tie a giant straw hat on a cheese beats the county circus every time!'],
     winter:['We built a snow fort right under the skid-ramp last January and pretended it was a fort guarding the cheddar.'],
     known:['Hey, you never ratted us out to Simone! Take the biggest yellow curd right off the top of the tub!'],
     trouble:['Whoa! Put that away! We are only taking cheese curds!','Run, Amélie, somebody brought iron into the yard!'],
     about:['Amélie is the best lookout in Verner; she can spot Mathilde’s milking pail from fifty paces.','Armand pretends he never sees us near the bench, then leaves an extra scoop right on the corner every Friday.']
    }},
   {id:'amelie',name:'Amélie Couture',sex:'f',age:10,craft:'curd-stealing girl',
    looks:'ribbon-tied dark braid, apron pocket stuffed with yellow curds, watchful sparkling eyes',temper:'mischievous',
    day:[[7,[-5.2,6.4],'keeps lookout for curds'],[13,[-5.0,5.6],'giggles by tasting bench'],[17,[5.4,4.2],'pets loose cow'],[20,'home']],
    home:'house2',
    lines:{
     hello:['Coast is clear! Simone went back inside the creamery and Armand is waving his brass calliper at the sky again!','Pascal eats half his curds before we reach the fence, while I save mine to feed Rosette the cow and the barn cat.','Look how huge that golden wheel is when you stand right underneath it! Looks like the sun got caught in a wooden trap.'],
     again:['Want to hear a secret? Once they cut a real slice out of the big cheese, half the county is going to line up along Highway 17 with bread!','Do not tell Louise at the weigh-house we borrowed her salt shaker.'],
     evening:['Time to wash yellow cheddar off our fingers at the well before supper!'],
     rain:['The giant straw hat makes the cheese look like a fat yellow mushroom growing over the bent wagon!'],
     winter:['In winter the snow drifts into a giant white frosting all across the top of the hoops.'],
     known:['You are our favourite traveller on Highway 17! Even Rosette likes you!'],
     trouble:['Hey, stop that! Put it away!','Mathilde! Somebody is waving a weapon by the bench!'],
     about:['Pascal swears he could climb the skid-ramp and jump onto the cheese, and I dared him not to break his nose.','Henriette slips us warm oatcakes at the inn back door whenever we help shoo hens out of her herbs.']
    }},
   {id:'celestin',name:'Célestin Robitaille',sex:'m',age:35,craft:'boiler stoker and churn washer',
    looks:'steam-damp linen shirt, heavy rubberised wash-apron, birch stoking poker in hand',temper:'jovial',
    day:[[6,'boiler','fires washhouse boiler'],[9,[15.2,-2.8],'steams milk churns in alley'],[15,[14.2,-5.6],'stacks clean tin cans'],[19,'fire','cools off by yard fire'],[21,'home']],
    home:'cabin1',
    lines:{
     hello:['Step lively through our narrow alley! Between Théodore’s hoop-steam and my scalding churn-water, this lane stays warmer than July.','Clean boiling water makes clean sweet cheddar. One sour milk-can spoils a whole vat, and Armand would chase me all the way to Sturgeon Falls!','Heard Germaine Lefebvre over at St-Charles keeps her little cellar cheeses down in a dark stone vault so nobody sees how small they are!'],
     again:['Forty tinned churns scalded shining bright before noon! Smells cleaner than a spring creek in here.','Look out the south-east gap between my shed and the station; finest breeze off the hayfields whenever the boiler gets too hot.'],
     evening:['Firebox banked with green birch, alley swept dry, and every tin churn upside down on the rack.'],
     rain:['Rain hitting my tin washhouse flue sends up a cloud of white steam you can spot from Highway 17.'],
     winter:['Everybody crowds into our tight cooperage alley in January just to warm their mittens off my flue pipe.'],
     known:['Good steady ally to Verner Siding! Step by my stove anytime your coat gets damp on the road.'],
     trouble:['Whoa now! Put that iron up before you puncture my steam boiler!','Out of our working alley with that!'],
     about:['Théodore can bend a dry white-oak hoop round a fifteen-foot circle without cracking a single splinter.','Armand talks big, yet he pays every milk farmer honest coin to the last copper cent.']
    }},
    {id:'florent',name:'Florent Désormeaux',sex:'m',age:31,craft:'curd pressman',stayIn:true,
     looks:'rolled linen sleeves damp with whey, heavy oak curd-rake at his side, warm cheerful grin',temper:'steady',
     day:[[6,'creamery','heats morning milk vats'],[9,'creamery','turns iron cheese presses'],[15,[-10.4,-1.2],'stacks fresh milk cans'],[19,'inn','shares dairy supper'],[21,'home']],
     home:'bunkhouse',
     lines:{
      hello:['Step right into the steam and mind the wet planks! Four hundred gallons of morning milk scalding in copper, and twelve honest forty-pound rounds tight in the iron presses.','Everybody outside stares at Armand’s three-ton monster on the gallows, while Simone and I quietly turn out real wagon-sized cheeses that actually fit through a door!','Give the iron press wheel half a turn if you want to hear fresh Verner curds sing under pressure.'],
      again:['Back in the warm steam again? Smells twice as sweet in here as any damp stone cellar over at St-Charles!','Tell Armand Vat Two just broke clean and bright; pale crumbly curd you could slice with a linen thread.'],
      evening:['Copper vats scoured bright, iron press screws backed off, and forty fresh cheddar rounds racked up on the loft shelves.'],
      rain:['Nothing beats working beside hot copper milk vats while summer rain rattles on the cedar roof overhead.'],
      winter:['In January the whole parish sneaks into the Vat Hall to thaw their fingers over our steam pipes.'],
      known:['Always welcome inside the Vat Hall, friend! Grab a warm squeaky curd straight off the draining table.'],
      trouble:['Whoa, easy! Keep that iron away from my copper milk vats!','Take that out of the creamery right now!'],
      about:['Simone knows the exact minute curds are ready to salt just by squeezing a fistful between her knuckles.','Armand insists we keep one press screw polished bright in case he ever builds a four-ton sequel.']
     }}
  ],
  jobs:[
   {id:'verner-siding.doorway-wager',giver:'armand',title:'Four Feet Too Wide',kind:'mystery',
    offer:'Roland Brassard keeps waving that yellow railway tape claiming my three-ton exhibition cheddar cannot clear a single door in Verner, even after we sawed the creamery entrance wider! Pure railway pessimism! Check the freshly sawn doorway notch at the Great Creamery, sight Roland’s stretched tape right beside the gallows, and ask Marcelin by the snapped hoist rope what actually happened in May.',
    ask:'Investigate the failed cheese-moving schemes',
    steps:[
     {do:'find',at:'verner-siding',x:-10.4,z:1.5,label:'Measure the sawn-out creamery doorway',text:'Raw pale pine kerfs and fresh sawdust frame an opening sawed out to eleven feet wide, crowned by Simone’s chalk board: SAWN TO 11 FT, STILL SHORT. Across the yard, the hanging cheddar gleams fifteen feet from hoop to hoop.',log:'Confirmed the sawn-out creamery doorway is still four feet narrower than the cheddar.'},
     {do:'find',at:'verner-siding',x:0,z:-5.2,label:'Read Roland’s stretched surveyor tape',text:'Taut yellow linen stretched between two red stakes reads fifteen feet exact right under the cheddar’s shadow. Beside it on the sawhorse rests Armand’s four-foot brass calliper.',log:'Checked the stretched yellow measuring tape confirming the cheddar is fifteen feet wide.'},
     {do:'ask',who:'verner-siding.marcelin',text:'Marcelin rubs his neck laughing beside the frayed hemp coil. “Two-inch rope snapped on Plan #1, the dray wheels splayed flat on Plan #1-B, and Plan #2’s skid-ramp points straight at empty hayfields! Tell Armand if he cuts one generous tasting slice out of her for the parish, folks will ride fifty miles to see it right where she hangs!”',log:'Marcelin admitted every moving scheme failed and suggested cutting the first tasting slice.'}
    ],
    reward:{gold:18,oatcakes:2},after:'Hah! Four feet shy only proves we built a champion! All right, I will carve the first grand tasting wedge for the parish. Ride back next trip and see how golden she looks inside!'},
   {id:'verner-siding.hoist-balance',giver:'armand',title:'Hoops, Grease, and a Loose Cow',kind:'delivery',
    offer:'Now that we carved our first tasting wedge and folks are lining up off Highway 17, I need the hoist rigging greased before rain hits, fresh oak stock brought to Théodore in the cooperage alley so the cut hoops stay tight, and somebody to help Mathilde settle that runaway Jersey cow Rosette before she eats the whole tasting barrel!',
    ask:'Keep the sliced cheddar hooped and safe',
    steps:[
     {do:'bring',good:'oil',n:2,to:'verner-siding.marcelin',
      text:'Marcelin oils the upper pulley pins and twin capstan bearings till they turn without a creak. “Smooth as fresh butter! Drop that squared timber down the tight alley to Théodore next so he can wedge the cut oak hoops tight.”',
      log:'Delivered rigging oil to Marcelin Gagné for the cheese-hoist gallows.'},
     {do:'bring',good:'wood',n:3,to:'verner-siding.theodore',
      text:'Théodore steams two crisp oak cleat blocks inside the cooperage alley and nods. “Those three big hoops will never slip a millimetre, even with a giant wedge missing! Go check on Mathilde out by the loose cow next.”',
      log:'Delivered timber stock to Théodore Lachance in the cooperage alley.'},
     {do:'ask',who:'verner-siding.mathilde',text:'Mathilde laughs wiping her brow while Rosette chews clover happily beside the gallows. “Gave her a pinch of salt and promised she gets her name on the plaque if she stays off Louise’s porch! Tell Armand the whole yard is ready for the Toronto judge’s wire.”',log:'Checked in with Mathilde Poirier and calmed Rosette the loose cow.'}
    ],
    reward:{gold:24,stew:2},after:'Hoops tight, pulleys greased, and the cow behaving herself! Stop by one more time soon; the Toronto exhibition committee just wired about our permanent plaque!'},
   {id:'verner-siding.exhibition-plaque',giver:'armand',title:'Unmoved Since Ninety-Eight',kind:'mystery',
    offer:'Toronto finally answered Roland’s telegrams! Since the three-ton cheddar will not fit a single railway car in Ontario, the Exhibition Board shipped a cast-brass monument plaque declaring Verner Siding a permanent dairy landmark! Fetch that crate from Verner Freight Station, check with Louise at the Highway 17 Weigh-House, and help us decide how we crown the monument for good.',
    ask:'Unpack the Exhibition Monument plaque',
    steps:[
     {do:'find',at:'verner-siding',x:-4.5,z:16.2,label:'Open the brass plaque crate by Verner Freight Station',text:'Wrapped in wood shavings gleams a heavy slate-and-brass monument plaque reading: VERNER EXHIBITION CHEDDAR, 6,140 LBS, UNMOVED SINCE 1898, STILL FOUR FEET WIDER THAN ANY DOOR.',log:'Unpacked the cast-brass Exhibition Monument plaque at Verner Freight Station.'},
     {do:'ask',who:'verner-siding.louise',text:'Louise claps her hands laughing. “Unmoved Since 1898! Wait till travellers on Highway 17 read that! Shall we bolt the plaque right onto the gallows front and cut a second grand celebratory wedge for everybody, or throw a yard-wide curd feast right under the balance beam?”',log:'Showed the Exhibition Monument plaque to Louise Courchesne.'},
     {do:'choose',text:'You hold the gleaming brass Exhibition Monument plaque in the bustling yard while Armand, Roland, the milk carters, and both Couture children crowd around the hanging cheddar.',
      options:[
       {say:'Bolt the brass plaque straight onto the gallows post and carve a second celebratory tasting slice.',then:[
        {do:'ask',who:'verner-siding.armand',text:'With four brass bolts the plaque shines straight toward Highway 17, a second thick golden wedge drops onto the tasting barrel, and even Roland Brassard pockets his tape measure to cheer. Armand beams: “Unmoved since ninety-eight, and proud of every ounce!”',log:'Bolted the Exhibition Monument plaque onto the gallows and celebrated with the parish.'}
       ],end:'plaque'},
       {say:'Host a Highway 17 curd-and-soup feast beneath the gallows and crown Rosette the cow with a ribbon.',then:[
        {do:'ask',who:'verner-siding.armand',text:'Henriette wheels out two kettles of hot soup, Louise slices cheddar for every passing buggy on Highway 17, and Rosette trots proudly round the bent wagon wearing a slate-blue ribbon while Armand bolts the plaque home. “Best monument in northern Ontario!”',log:'Celebrated the Verner Monument plaque with a Highway 17 parish feast.'}
       ],end:'feast'}
      ]}
    ],
    reward:{gold:28,tourtiere:2,cordial:2},after:'There she hangs, brass plaque gleaming and straw hat handy for rain! Whenever you pass Verner Siding, a fresh wedge of sharp cheddar waits on the barrel for you.'},
   {id:'verner-siding.capstan-pawls',giver:'theodore',title:'Oak Wedges for the Hoist Capstan',kind:'build',
    offer:'Last week’s test lift chewed two wooden ratchet wedges loose on the west oak capstan under the cheese gallows. Bring squared pine and oak pins and wedge the capstan pawl solid so two hands can heave the balance beam safe.',
    ask:'Wedge the cheese-hoist capstan',
    steps:[
     {do:'mend',good:{wood:3,peg:2},at:'verner-siding',x:-5.2,z:2.5,label:'Drive fresh oak wedges into the west hoist capstan',text:'You drive stout white-oak wedges and iron-bound pins flush through the capstan collar. Every click of the ratchet bites clean and solid under the three-ton load.',log:'Wedged and pinned the west cheese-hoist capstan at Verner Siding.'}
    ],
    reward:{gold:16,bannock:2},after:'Tight as an iron hoop! Give those capstan bars a heave anytime you want to watch the giant beam tilt.'},
   ...(ST_CHARLES_CREAMERY_ON?[{id:'verner-siding.measuring-rule',giver:'armand',title:'A Proper Measuring Rule',kind:'delivery',
    offer:'I hear Germaine Lefebvre over at St-Charles Stone Creamery has been telling Highway 535 travellers that my three-ton cheddar is an oak-hooped barn ornament! Carry my wax-stamped Verner bragging ribbon and this four-foot brass calliper west to St-Charles so she can see what a real cheese measures, and bring back whatever pocket-sized cellar sock she dares send in answer!',
    ask:'Carry Armand’s brass calliper to St-Charles Creamery',
    steps:[
     {do:'carry',parcel:'Armand’s wax-stamped Verner bragging ribbon and four-foot brass calliper',to:'st-charles-creamery.germaine',
      text:'Germaine Lefebvre eyeballs the four-foot brass calliper with fierce amusement, snorts once, and wraps one of her ripest, most furiously pungent cellar wheels in double cheesecloth. “Give Armand Pelletier this back, traveller, and tell him: At least ours fits through a doorway and tastes of milk, not beeswax!”',
      log:'Delivered Armand’s brass calliper to Germaine Lefebvre and picked up her furiously ripe St-Charles cellar wheel.'},
     {do:'ask',who:'verner-siding.armand',
      text:'Armand holds the double-wrapped cloth parcel at full arm’s length as half the yard steps back laughing. “Sacre bleu! You can smell that cellar sock from Highway 17!” Then he sneaks one tiny crumb, blinks in grudging surprise, and clears his throat loudly. “Not bad milk, mind you. Still fits in a tea-cup! Here is your coin, friend, and not a word to Germaine that I took a second bite!”',
      log:'Delivered Germaine’s ripe cellar wheel to Armand Pelletier at Verner Siding.'}
    ],
    reward:{gold:26,oatcakes:2,cordial:1},after:'Let St-Charles keep their dark stone cellar! Out here on Highway 17 we hang our pride in full daylight where every horse can see it!'}]:[])
  ]
 },
 // ---- CLUSTERS ------------------------------------------------------------------------
 {id:'verret-mill',size:'cluster',kind:'Shingle & grist mill',on:'road',
  name:'Verret’s Grist & Shingle Mill',x:-21140,z:-8720,yaw:-.14,r:26,
  text:'Cedar shingle shavings drift like red snow across the yard of Clovis Verret’s water-side mill, where the grist stone hums beside a stack of freshly split roof bundles.',
  buildings:[
   {id:'mill',type:'mill',x:-6,z:-6,a:0,name:'Verret Shingle Mill',paint:0x7d4c36,seed:41,open:true},
   {id:'cabin',type:'cabin',x:12,z:-8,a:-.4,name:'Verret House',paint:0x8c775c,seed:42,open:true},
   {id:'barn',type:'barn',x:-14,z:8,a:1.2,name:'Shingle Shed',paint:0x783c2c,seed:43,open:false}
  ],
  props:[
   {id:'sawyard',type:'sawhorse',x:-6,z:6,a:.3},
   {type:'woodpile',x:-12,z:-4,a:0},
   {type:'woodpile',x:-5,z:12,a:.2},
   {type:'cart',x:6,z:10,a:-.5},
   {type:'crates',x:4,z:6,a:.2},
   {type:'fire',x:3,z:2,a:0},
   {type:'bench',x:5,z:1,a:-.5},
   {id:'well',type:'well',x:6,z:0,a:0},
   {type:'barrels',x:2,z:-10,a:0},
   {type:'sign',x:-4,z:16,a:0},
   {type:'lantern',x:2,z:14,a:0},
   {type:'lantern',x:-5,z:10,a:0},
   {type:'grindstone',x:0,z:4,a:.2},
   {type:'fence',x:8,z:14,to:[15,14]}
  ],
  paths:[[0,-8,0,43,1.5],[-10,6,8,6,1.2],[0,-4,10,-6,1.1]],
  beasts:[{kind:'horse',x:11,z:10,n:1},{kind:'hen',x:14,z:0,n:5},{kind:'cat',x:4,z:-4,n:1}],
  finds:[
   {id:'shingle-bundle',x:-10,z:5,y:.7,label:'Check behind the cedar shingle stack',text:'Tucked under a damp cedar bolt sits a dry linen pouch of spare oak mill-pegs and two silver coins marked FOR BERTIE’S BELT.',give:{gold:2,peg:4}}
  ],
  people:[
   {id:'clovis',name:'Clovis Verret',sex:'m',age:63,role:'miller',
    looks:'flour dust in his brows, cedar splinter behind his ear, patched wool braces',temper:'stubborn',
    day:[[6,'mill','dresses the millstone'],[11,[-2.5,4.5],'splits shingle bolts'],[15,'mill','grinds oats'],[19,[1.5,3],'forgets supper'],[22,'home']],
    home:'cabin',
    trade:{sells:{grain:2,wood:2,peg:2},buys:{wood:1,oil:4}},
    lines:{
     hello:['Hear that stone hum? One hair tight, she scorches the oats; one hair wide, tabarnac, the horses laugh at your meal!','Odette hides my wrenches when I work past eight, câlisse! As if a shingle saw cares what hour the sun sets!','Clear cedar roofs outlast two mortgages, mon vieux. Bring straight grain or carry your knotty sticks to McNab.'],
     again:['Still chasing the wind? My hopper’s open if you brought honest oats to grind, ça presse pas.','Watch the leather drive-belt by the north gear, ostie. She bit Bertie’s sleeve clean off last Monday.'],
     evening:['Stove damper stuck again, so I ate two cold bannocks standing up. Don’t tell Bridget Muldoon or she brings a skillet.'],
     rain:['Rain slows the wagons and lets me catch up on cedar bundles. Best kind of Tuesday, c’est bon ça.'],
     winter:['Frozen creek locks my lower wheel when it makes cold, so we put the horses on the sweep till April.'],
     known:['Your word is solid as seasoned cedar. Any time you need pins or meal, step straight inside.'],
     trouble:['Touch that drive-lever, crisse, and you fly straight through my gable!','Out of my mill yard, tabarnac!'],
     about:['Odette keeps my accounts sharper than any lawyer in Sturgeon Falls, though she nags me like a bishop.','Arthur Pendergast over at Boompoint tried selling me sweepings as clean salt. Man has brass nerve and lead scales.']
    }},
   {id:'odette',name:'Odette Verret',sex:'f',age:31,role:'bookkeeper',
    looks:'neat dark bun, brass pen-case at her belt, sharp calculating glance',temper:'brisk',
    day:[[7,'cabin','tallies shingle orders'],[11,'mill','checks flour sacks'],[15,'well','washes ink off hands'],[18,'cabin','cooks supper for Clovis'],[22,'home']],
    home:'cabin',
    lines:{
     hello:['Papa would trade half the mill for one clean cedar butt and forget to bill the rest if I weren’t at the scale.','Shingles are fifty cents a square here, sixty at Lamp, and seventy if you try paying in cracked turnips.','If Bridget sent hot soup, put it straight in front of Papa before he wanders back to the shingle bench.'],
     again:['Accounts balanced to the half-cent today. Only miracle in Lavigne country.','Did you pass the Beaudoin place? Tell Laurette her flour sacks are tied dry by the barn.'],
     evening:['Finally got Papa to sit down for supper. Took locking the mill door and hiding the key in the teapot.'],
     rain:['Wet shingles smell sweet as honey, even when the yard turns into a pig wallow.'],
     winter:['Half the parish buys our meal on credit till spring butter comes in. I never lose a single line of it.'],
     known:['Honest traveller. Papa rarely offers anybody his good bench, and he offered you his mug too.'],
     trouble:['Put that down before Réjean comes out with a cant-hook!','Leave our yard immediately!'],
     about:['Bertie Clough can mend a belt with rawhide and a pocketknife while complaining the whole time.','Solange Desrosiers up at Rivière-aux-Joncs buys all our oat meal and pays cash on the nail.']
    }},
   {id:'rejean',name:'Réjean Dufour',sex:'m',age:28,role:'mill hand',days:[34,25],
    looks:'broad shoulders dusted with red cedar sawdust, leather apron, easy smile',temper:'cheerful',
    day:[[6,'sawyard','stacks shingle bolts'],[10,'barn','loads cedar bundles'],[14,[-8,2],'hauls grain sacks'],[19,[5,2.5],'plays cribbage'],[22,'home']],
    home:'cabin',
    lines:{
     hello:['Smell that red cedar! Tabarnac, that beats the fish brine down at Pike’s Narrows any day of the week, eh?','Me, I toss a hundred-pound grain sack on a wagon without dropping my whistle. Try it while your knees are young!','Clovis says a shingle saw builds strong backs and short fingers. Lucky me, I still count all ten, câlisse!'],
     again:['Back on the north road already? Ostie de boue! Me, I left a boot in it by the beaver creek and she can stay there!','Stuff a cedar shaving in your pack if your matches are damp. She burns like coal oil.'],
     evening:['Cribbage with Bertie till nine. He cheats by sliding his peg soon as the kettle whistles, le vieux renard.'],
     rain:['Under the barn eave splitting dry bolts while the rain bangs the tin. Snug as a fox in his hole.'],
     winter:['Soon as it makes cold and the swamp freezes hard enough for a horse, we haul the good cedar out.'],
     known:['You saved Clovis from starving on dry crusts! Odette actually smiled for ten whole minutes.'],
     trouble:['Watch my cant-hook, crisse! Six feet of hickory swings faster than you think!','Step back from the mill, tabarnac!'],
     about:['Percival Finch down on the shore spends all day squinting through brass legs at reeds. Nice fellow, terrible boots.','Bertie swears every squeak in the shafting is personal malice.']
    }},
   {id:'bertie',name:'Bertie Clough',sex:'m',age:54,role:'millwright',
    looks:'grease-stained Yorkshire cap, caliper in his vest, perpetual squint',temper:'grumpy',
    day:[[7,[-1,2],'oils shaft bearings'],[11,[-4.5,2.5],'trues the shingle blade'],[15,[-2,2],'stitches leather belts'],[19,[4.5,-1],'grumbles at cribbage'],[22,'home']],
    home:'cabin',
    lines:{
     hello:['Nobody greases a journal box until it screams like a scalded pig, and then they run for Bertie!','Sixteen teeth on the crown wheel, twelve on the pinion, and one more green poplar log sends me to Sudbury.','Stand clear of the shaft-line. Loose coats belong in a parlour, not a mill.'],
     again:['Hear that steady thump? That is a happy bearing. Do not jinx it by praising it aloud.','Rawhide lacing lasts twice as long if you soak it in tallow first.'],
     evening:['Grease under my nails never leaves till Sunday church, and even then only half.'],
     rain:['Leather belts stretch in damp air and slip off the pulley right when you turn your back.'],
     winter:['Cold grease turns to candle wax. Takes a hot brick under the axle box every morning.'],
     known:['You actually shut the mill door behind you instead of letting the draft in. I like you.'],
     trouble:['Wave that near my gears and you will leave with fewer elbows!','Get out!'],
     about:['Tomaso down at Boompoint is the only smith on the lake who turns a true iron keyway.','Réjean lifts twice what he ought to and laughs while doing it. Youth is wasted on the reckless.']
    }}
  ]},

 {id:'goose-channel-ferry',size:'cluster',kind:'Ferry landing',on:'shore',
  name:'Goose-Channel Ferry Landing',x:-17420,z:-820,yaw:4.97,r:34,
  text:'A weathered cedar scow landing on the eastern nose of the West Bay peninsula, looking straight out toward the Goose Islands with a brass bell on a tall post to summon the ferryman.',
  buildings:[
   {id:'boathouse',type:'boathouse',x:-10,z:12,a:.1,name:'Ouellette Scow Shed',paint:0x606b70,seed:44,open:true},
   {id:'hut',type:'hut',x:12,z:4,a:-.4,name:'Ticket & Waiting Hut',paint:0x866d52,seed:45,open:true},
   {id:'stable',type:'stable',x:-6,z:-12,a:0,name:'Team Shelter',paint:0x73523d,seed:46,open:false}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:32,a:0,to:[0,52]},
   {id:'bellpost',type:'sign',x:6,z:26,a:0},
   {type:'rowboat',x:-12,z:26,a:.4},
   {type:'canoe',x:12,z:24,a:-.5},
   {type:'crates',x:10,z:12,a:.2},
   {type:'crates',x:-5,z:16,a:.3},
   {type:'barrels',x:-6,z:20,a:0},
   {id:'bench',type:'bench',x:9,z:13,a:-.3},
   {type:'fire',x:4,z:10,a:0},
   {type:'woodpile',x:-14,z:-4,a:1.2},
   {type:'woodpile',x:8,z:18,a:.2},
   {type:'lantern',x:2,z:30,a:0},
   {type:'lantern',x:5,z:13,a:0},
   {type:'flag',x:-4,z:26,a:0}
  ],
  paths:[[0,-10,0,34,1.6],[-10,12,12,6,1.3],[12,6,6,26,1.2]],
  beasts:[{kind:'dog',x:8,z:16,n:1},{kind:'duck',x:-10,z:28,n:4}],
  finds:[
   {id:'ferry-tin',x:13,z:2,y:.8,label:'Check behind the waiting-hut stove',text:'A forgotten railway timetable from 1893 wraps three coins and a spare bottle of kerosene lamp oil.',give:{gold:3,oil:1}}
  ],
  people:[
   {id:'phil',name:'Philemon Ouellette',sex:'m',age:51,role:'ferryman',
    looks:'peaked wool cap, heavy brass railway watch on a leather fob, sun-lined neck',temper:'steady',
    day:[[6,'jetty','checks scow lines'],[10,'boathouse','tars deck seams'],[14,[0,36],'watches channel swells'],[19,[2,11.5],'tallies fares'],[22,'home']],
    home:'hut',
    lines:{
     hello:['Ten cents a boot, twenty-five a horse, and câlisse, fifty if your horse tries to swim it himself like the last one!','Rémus tears round this point every fortnight yelling for my railway watch. Good lungs, thin planks, ostie de fou!','East wind bounces whitecaps right off Gander Island and soaks anybody sitting on my bow bench.'],
     again:['You go east after? Good. Tell Baptiste at Portage Landing: tourtière without cubed potato is just dry meat!','Watch the iron ring on the pilings; high water hides her in May and eats your keel.'],
     evening:['Last horn blows at dusk. After dark, only ducks and crazy English tourists try Goose Channel without a lantern.'],
     rain:['Slick deck boards make horses nervous, ciboire. Me, I throw dry sand across the ramp before loading.'],
     winter:['We haul the scow up on logs in November, and everybody walks over my water for free till April, tabarnac.'],
     known:['Beat Rémus’s ten-minute run clean! I have been grinning at my watch hand all afternoon.'],
     trouble:['Step off my slip, ostie, before I cast you adrift without an oar!','Put that iron away on my dock, crisse!'],
     about:['Mathilde runs the post pouch better than Ottawa ever did. Not one letter damp in six years.','Morris Katz has been waiting three days for flat water so his sample cases stay dry. Plays a mean game of checkers though.']
    }},
   {id:'mathilde',name:'Mathilde Ouellette',sex:'f',age:48,role:'post-keeper',
    looks:'waxed oilskin satchel over one shoulder, silver brooch, brisk steady voice',temper:'practical',
    day:[[7,'hut','sorts mail pouches'],[11,'bench','knits socks'],[15,[2,40],'meets incoming skiffs'],[19,'hut','brews willow tea'],[22,'home']],
    home:'hut',
    trade:{sells:{food:2,oil:4,willowtea:4,ink:3},buys:{fish:3,berries:2}},
    lines:{
     hello:['Mail goes in waxed canvas, fares in the tin box, and complaints about the wind go straight to the bishop, mon ami!','I’ve got a sealed mail pouch and river-ice charts for Louise Gagnon at Cinder Switch, and nobody free to run her!','Sit upwind on the waiting bench if you want to keep your eyebrows clear of woodsmoke, c’est mieux.'],
     again:['Boat from Lamp is twenty minutes late again, viarge! Boiler pressure or the captain’s lunch, take your pick.','Need writing ink or dry rations before you shove off? Everything’s weighed honest.'],
     evening:['Stove draws sweet once the lake breeze drops. Best corner on the point after seven, viens te chauffer.'],
     rain:['Waxed oilcloth keeps every letter bone-dry even when Phil’s hat fills like a rain barrel, câlisse.'],
     winter:['Dog-sled post flies twice a week over channel ice when it makes cold. Beats the summer steamers easy!'],
     known:['Louise Gagnon sent word she received the charts dry and uncreased. Best runner I have hired all season.'],
     trouble:['Phil! Fetch the boat-hook, ostie, we’ve got a live one here!','Keep your hands off my mail pouch, tabarnac!'],
     about:['Angus Drummond on Gander Island always sends us two smoked whitefish when we hold his Montreal newspapers dry.','Moïse Cloutier up in the cattail marsh guides city hunters and laughs all the way to the store.']
    }},
   {id:'jamie',name:'Jamie McRae',sex:'m',age:21,role:'deckhand',
    looks:'rolled wool jersey, rope calluses across both palms, tousled sandy hair',temper:'eager',
    day:[[6,'boathouse','bails the scow'],[10,'jetty','coils sweep lines'],[15,'stable','feeds waiting horses'],[19,[6,11.5],'eats bannock'],[22,'home']],
    home:'boathouse',
    lines:{
     hello:['Grab the painter if you tie up here, the cross-swell loves rubbing paint off a soft cedar gunwale.','Phil taught me how to scull a twenty-foot scow with one stern sweep. My shoulders grew two sizes since May.','Morris let me look inside his pedlar case yesterday. Twelve kinds of brass buttons and a clockwork tin frog!'],
     again:['Swell dropped a foot since breakfast. Easy pull out to Gander Island now.','Ever seen a sturgeon jump clear out of Goose Channel? Sounds like somebody dropped a stove off a wharf.'],
     evening:['Coiling wet hemp in the dark is the only part of this job that makes me miss the farm.'],
     rain:['Bailing rain out of an open scow is honest exercise, or so Phil keeps telling me.'],
     winter:['I cut firewood for the waiting hut in January and trap rabbits along the cedar shore.'],
     known:['Phil says you handled that crossing like a lake pilot!'],
     trouble:['Hey! Put that away! Phil’s right behind the shed!','Back off!'],
     about:['The two painters out on the pine island waved us over yesterday just to borrow a tin of sardines.','Josaphat’s little dark skiff slips past our channel at weird hours with no lantern lit.']
    }},
   {id:'morris',name:'Morris Katz',sex:'m',age:43,role:'travelling pedlar',
    looks:'checked wool vest, two tin-bound sample trunks strapped shut, quick warm eyes',temper:'wry',
    day:[[7,'bench','polishes tin samples'],[11,'hut','plays checkers with Mathilde'],[15,[-2,42],'checks wave height'],[19,[8,14],'writes Montreal orders'],[22,'home']],
    home:'hut',
    trade:{sells:{cloth:5,tools:7,oil:4,dressing:4,cordial:5},buys:{furs:6,garnet:12,soapstone:8}},
    lines:{
     hello:['Three days waiting for calm water! My trunks hold Sheffield needles, linen, and cordial that hate lake water.','Trade while I’m stranded and save a trip to Cairnmarket! I pay top silver for garnet or smooth soapstone.','Mathilde beat me four games running at checkers and refuses to play for needles anymore.'],
     again:['Still whitecaps out past the reef? My boots stay on dry cedar until the geese stop surfing.','Look at this linen bolt. Tighter weave than anything in Lamp.'],
     evening:['Not a bad place to be marooned. Warm stove, honest tea, and zero hotel bills.'],
     rain:['Every drop of rain is another hour Phil refuses to untie the scow. Tell me a story before I start pricing the driftwood.'],
     winter:['In winter I trade my trunks for a dog-sled and cross in twenty minutes flat.'],
     known:['Good customer, sharp eye! You know real Sheffield steel when you hold it.'],
     trouble:['Take a bolt of cloth if you must, just do not dent my sample trunks!','Help! Ferryman!'],
     about:['I sold a fine brass pocket-compass to a trapper up near Lavigne back in ninety-four. Heard he hid it in a cairn on the north shore as a joke.','Abbé Fortin across the south bay ordered three dozen brass candlesticks for a church with twelve pews. Optimistic man.']
    }}
  ],
  jobs:[
   {id:'goose-channel-ferry.north-shore-post',giver:'mathilde',title:'The Cinder Switch Mail Pouch',kind:'delivery',
    offer:'I have a waxed oilskin pouch of West Bay timber-raft tallies and river-ice charts marked urgent for Louise Gagnon, the scaler at Cinder Switch twelve miles northeast along the north shore. Carry it across the bay and hand it straight to her dry.',
    ask:'Carry the mail pouch northeast to Cinder Switch',
    steps:[
     {do:'carry',parcel:'a waxed oilskin pouch of timber tallies and ice charts',to:'cinder-switch.louise',text:'“Dry as a bone and ahead of the mill barge! Tell Mathilde Ouellette her waxed canvas beats the railway mail car every week of the year. Here is my counter-sign.”',log:'Delivered the dry oilskin pouch to Louise Gagnon at Cinder Switch.'}
    ],
    reward:{gold:24,cordial:2,oatcakes:2},
    after:'Louise signed the receipt with dry ink! You have saved my six-year spotless record. Take this silver and a couple bottles of cordial for the road.'}
  ]},

 {id:'beaudoin-homestead',size:'cluster',kind:'Three-generation farm',on:'road',
  name:'The Three-Porch Homestead',x:-20720,z:-2180,yaw:.87,r:28,
  text:'Three generations of Beaudoins live under one sprawling roof between West Reach and Cairnmarket, each generation having nailed on its own porch and its own opinion about where the fence ought to run.',
  buildings:[
   {id:'house',type:'house',x:-4,z:-6,a:0,name:'Maison Beaudoin',paint:0xd9ccb2,seed:47,open:true},
   {id:'barn',type:'barn',x:14,z:-8,a:-.4,name:'Beaudoin Barn',paint:0x8a3d2d,seed:48,open:false},
   {id:'sugarshack',type:'sugarshack',x:-16,z:4,a:.8,name:'Cabane à Sucre',paint:0x6d543c,seed:49,open:true},
   {id:'henhouse',type:'henhouse',x:14,z:8,a:-1.2,name:'Hen Coop',paint:0x8c795e,seed:50,open:false}
  ],
  props:[
   {id:'garden',type:'garden',x:-14,z:-12,a:0},
   {id:'well',type:'well',x:4,z:6,a:0},
   {id:'porch',type:'bench',x:-4,z:2,a:0},
   {type:'washing',x:-11,z:11,a:.3},
   {type:'fence',x:6,z:13,to:[13,13]},
   {type:'scarecrow',x:-16,z:-14,a:.2},
   {type:'woodpile',x:6,z:-14,a:0},
   {type:'woodpile',x:6,z:11,a:.2},
   {type:'crates',x:-7,z:6,a:.3},
   {type:'cart',x:10,z:1,a:-.3},
   {type:'sign',x:-4,z:14,a:0},
   {type:'lantern',x:-2,z:4,a:0},
   {type:'lantern',x:6,z:8,a:0}
  ],
  paths:[[0,-4,0,44,2.2],[-14,4,12,4,1.4],[0,-4,12,-6,1.2]],
  beasts:[{kind:'cow',x:18,z:-2,n:2},{kind:'hen',x:10,z:10,n:6},{kind:'dog',x:0,z:6,n:1},{kind:'pig',x:18,z:4,n:2}],
  finds:[
   {id:'maple-crock',x:-15,z:6,y:.7,label:'Check the stone shelf in the sugarshack',text:'A glazed stoneware crock holds two hard blocks of amber maple sugar wrapped in clean birch bark.',give:{sugar:2,oatcakes:1}}
  ],
  people:[
   {id:'zephirin',name:'Zéphirin Beaudoin',sex:'m',age:79,role:'patriarch',
    looks:'white beard tucked into his vest, ash walking-stick, sharp bright eyes',temper:'cantankerous',
    day:[[7,'porch','argues about the weather'],[11,[-11,-10],'inspects cabbages'],[15,'porch','whittles ash'],[19,'house','sits by the hearth'],[21,'home']],
    home:'house',
    lines:{
     hello:['April twenty-seventh, eighty-nine! I watched the ice crack from this porch! Onésime Roy reads calendars upside down, crisse!','Wilfrid built my north porch half an inch crooked and thinks I don’t see her! Me, I spot that with both eyes shut!','Walking north to Rivière-aux-Joncs? Take me along! Laurette hides my good boots soon as I mention Onésime, câlisse!'],
     again:['Still solid in the shins, mon gars? Good, I need a steady shoulder between here and the north parish, pas de farce.','Don’t listen to my son about the fence line. That cedar corner-post sat right there since seventy-four!'],
     evening:['Sun drops faster than she used to, ciboire. Nobody believes an old man till they hit seventy themselves.'],
     rain:['My left elbow told me this rain was coming yesterday afternoon while Wilfrid was still mowing hay, ostie!'],
     winter:['Throw another maple log in the stove and stop whining about thirty below, tabarnac! We slept in bark shanties!'],
     known:['Ha! Did you see Onésime’s face when I showed him my 1889 almanac? Worth every mudhole on the road!'],
     trouble:['I’ve got seasoned white ash and seventy-nine years of temper, ostie!','Get off my porch, crisse!'],
     about:['My granddaughter Émilie makes the best maple taffy on the peninsula, though Ti-Gus eats half before it cools.','Laurette worries too much. A timber wolf would break its teeth trying to chew through my coat.']
    }},
   {id:'wilfrid',name:'Wilfrid Beaudoin',sex:'m',age:51,role:'farmer',
    looks:'sunburned neck, rolled flannel sleeves, fence-staples in his shirt pocket',temper:'patient',
    day:[[6,'barn','milks cows'],[10,[7,12],'mends rail fence'],[14,'sugarshack','stacks stovewood'],[19,[6,6],'checks barn latch'],[22,'home']],
    home:'house',
    trade:{sells:{grain:2,food:2,sugar:3,wood:2},buys:{tools:6,wedge:4}},
    lines:{
     hello:['Papa built the front porch, I built the side, and Ti-Gus nailed a hutch out back. Porches outnumber rooms now.','Half my day goes mending pig-rooted rails, the other half hearing Papa measure my post-holes by half an inch.','Road to Cairnmarket is dry today if you stay off the clay ditch by the bend.'],
     again:['Need fresh grain or maple sugar? Take it off the barn bench before the hens inspect it.','Watch Papa if he talks about walking north. His knees are seventy-nine even if his tongue is still twenty.'],
     evening:['Chores done and the lantern lit. Only hour nobody asks me to move a fencepost.'],
     rain:['Good rain for the oats. Bad rain for my barn roof where a cedar shingle lifted last gale.'],
     winter:['We tap forty maples behind the ridge the first week of March when the nights still bite hard.'],
     known:['Bringing Papa home safe and smiling after arguing with Onésime is the finest favour done this farm all year.'],
     trouble:['Put that iron down before I fetch the shotgun from over the hearth!','Get off my land!'],
     about:['Laurette keeps three generations fed on one stove without burning a single loaf.','Clovis Verret grinds all our wheat and never takes a heavy toll.']
    }},
   {id:'laurette',name:'Laurette Beaudoin',sex:'f',age:48,role:'homesteader',
    looks:'linen apron dusted with rye flour, warm tired eyes, brass thimble on her thumb',temper:'warm',
    day:[[5,'house','bakes rye bannock'],[9,'henhouse','gathers eggs'],[13,[-12,-9],'weeds turnips'],[17,'house','simmers stew'],[21,'home']],
    home:'house',
    trade:{sells:{bannock:2,stew:4,oatcakes:3},buys:{berries:2,cloth:5,meat:4}},
    lines:{
     hello:['Step onto whichever porch has shade and rest your boots. I just pulled hot bannock off the range.','Father Zéphirin packed his 1889 almanac to walk to Rivière-aux-Joncs and fight Onésime. He’ll get lost alone!','Between three porches and five Beaudoins, my broom never gets a day off.'],
     again:['Hungry again? Nobody leaves this yard on an empty stomach if I can catch them at the gate.','Émilie is boiling birch-bark baskets in the sugarshack if you smell sweet steam.'],
     evening:['Soup pot stays warm on the back plate till ten for anyone coming down from Cairnmarket.'],
     rain:['Three porches and somehow mud still finds the kitchen floor before I set the pail down.'],
     winter:['Quilting frames come down from the rafters in November and stay up till the crows come back.'],
     known:['Zéphirin slept ten straight hours when he got back and hasn’t grumbled once at Wilfrid’s fence! Bless you.'],
     trouble:['Get away from my children and my house!','Wilfrid! Come quick!'],
     about:['Solange Desrosiers up at Rivière-aux-Joncs sends me dry cinnamon every autumn.','Ti-Gus spends too much time watching the circus balloon over West Reach and not enough weeding beans.']
    }},
   {id:'emilie',name:'Émilie Beaudoin',sex:'f',age:21,role:'sugar-maker',
    looks:'braided chestnut hair, sticky maple spoon tucked in her apron string, quick laugh',temper:'lively',
    day:[[7,'sugarshack','boils maple syrup'],[11,'well','washes sap pails'],[15,[-15,-9],'picks berries'],[19,[-5.5,2.5],'sings folk songs'],[22,'home']],
    home:'house',
    lines:{
     hello:['Taste a spoonful off the cool stone! Late-run maple is dark as rum and twice as good on snow or oatcakes.','Grand-père swears he could still paddle a birch canoe to Sturgeon Falls in three hours, right after his nap.','When the wind blows south-west we can hear the fiddle band tuning up over at the Midsummer Stage.'],
     again:['Watch the sticky step by the sugarshack! Ti-Gus spilled half a pan there chasing a barn cat.','Bring me wild blueberries any time; Maman makes a grunt that makes Papa forget the fence.'],
     evening:['Porch rail is the best seat on the road at dusk. Every wagon slows down just to smell Maman’s stew.'],
     rain:['Sap runs slow in cold rain, which gives me time to mend the birch-bark baskets.'],
     winter:['Best day of winter is pouring boiling maple syrup straight onto clean snow drifts.'],
     known:['Grand-père bragged three times how fast you walked him past the creek! He’s already planning a spring rematch.'],
     trouble:['Stay away from the house!','Papa! Someone is at the gate!'],
     about:['Flavie Lavoie up at Rivière-aux-Joncs taught me how to break a colt without yelling.','The two painters out on the island bought six cakes of our maple sugar and drew Grand-père’s beard on a napkin.']
    }},
   {id:'tigus',name:'Ti-Gus Beaudoin',sex:'m',age:17,role:'farmhand',
    looks:'straw hat with a jay feather, rolled cuffs, slingshot tucked in his pocket',temper:'restless',
    day:[[6,'henhouse','feeds hens'],[10,'barn','mucks stalls'],[14,'well','skips pebbles'],[18,[-2.5,2.5],'listens to Grand-père'],[22,'home']],
    home:'barn',
    lines:{
     hello:['I built that cedar lean-to behind the barn myself, so this is the Four-Porch Homestead. Nobody listens though.','Ever seen the balloon rise behind West Reach? One Tuesday I’m riding it high enough to see over Goose Islands!','Papa makes me chase the pigs out of the turnips twice a day. Those pigs can read my mind.'],
     again:['Got any news from Elmwatch? Heard a survey crew has a brass telescope that can count buttons across the bay.','Watch the red rooster by the coop. He holds a grudge against shiny boots.'],
     evening:['Bats come out over the barn ridge right at sundown. Best show on the road.'],
     rain:['Mud fights with the hens are the only sport left on a wet afternoon.'],
     winter:['I run rabbit snares along the cedar ridge once the snow holds tracks.'],
     known:['Grand-père says you outwalked him on the north road! Nobody has outwalked Grand-père since 1882!'],
     trouble:['Hey! Leave my family alone!','Dog! Sick ’em!'],
     about:['Benoît Proulx over at Pike’s Narrows showed me how to tie a clean brass wire snare.','Those prospectors up on the west ridge threw a rock at me when I peeked into their ore pit.']
    }}
  ],
  jobs:[
   {id:'beaudoin-homestead.grandpere-walk',giver:'laurette',title:'Grand-Père’s 1889 Almanac',kind:'escort',
    offer:'Father Zéphirin is seventy-nine years old and determined to walk all the way to Rivière-aux-Joncs to prove to Onésime Roy that the 1889 ice went out on April twenty-seventh. He refuses to stay home. Please escort him safely there and see him settle his argument without losing him to a wolf or a ditch.',
    ask:'Escort Zéphirin to Rivière-aux-Joncs',
    steps:[
     {do:'escort',who:'beaudoin-homestead.zephirin',to:'riviere-aux-joncs',log:'Escorted Zéphirin Beaudoin safely to Rivière-aux-Joncs.'},
     {do:'ask',who:'riviere-aux-joncs.onesime',text:'“April twenty-seventh?! Zéphirin, you old goat, you wrote that in pencil over the twenty-fourth! Still, good to see your ugly beard on my porch. Honoré, pour two mugs and one for their sensible guide!”',log:'Zéphirin and Onésime settled their 1889 ice-out argument over spruce beer.'}
    ],
    reward:{gold:22,sugar:3,bannock:2,stew:2},
    after:'Both old men grinning like boys and not a blister on Papa’s heels! Take these loaves and our best maple sugar with my gratitude.'}
  ]},

 {id:'dominion-survey',size:'cluster',kind:'Survey base',on:'road',
  name:'Dominion Survey Base',x:-20380,z:3540,yaw:-2.61,r:26,
  text:'Staked red-and-white range poles frame a neat log depot and a heavy canvas headquarters tent beside the Thornweir road, where Dominion surveyors chart railway grades and lake soundings.',
  buildings:[
   {id:'depot',type:'depot',x:-8,z:-5,a:.25,name:'Survey Instrument Depot',paint:0x786852,seed:51,open:true},
   {id:'bigtent',type:'bigtent',x:8,z:-3,a:-.4,name:'Drafting Tent',paint:0xcfc6b0,seed:52,open:true},
   {id:'cookhouse',type:'cookhouse',x:0,z:-14,a:0,name:'Mess Tent & Kitchen',paint:0x7e5f43,seed:53,open:false}
  ],
  props:[
   {id:'tripod',type:'telescope',x:2,z:8,a:0},
   {id:'easel',type:'easel',x:9,z:6,a:-.5},
   {type:'flag',x:-9,z:9,a:0},
   {type:'table',x:4,z:3,a:.1},
   {type:'bench',x:4,z:1,a:-.2},
   {type:'crates',x:-5,z:5,a:.2},
   {type:'barrels',x:-6,z:1,a:-.2},
   {type:'fire',x:-1,z:3,a:0},
   {type:'kettle',x:-1,z:4.5,a:0},
   {id:'woodpile',type:'woodpile',x:-10,z:-11,a:.4},
   {type:'sign',x:-4,z:13,a:0},
   {type:'lantern',x:2,z:11,a:0},
   {type:'lantern',x:-5,z:8,a:0}
  ],
  paths:[[0,-14,0,49,1.5],[-8,-4,10,-4,1.2],[0,6,12,6,1.1]],
  beasts:[{kind:'horse',x:-16,z:-8,n:2},{kind:'dog',x:6,z:10,n:1}],
  finds:[
   {id:'survey-plumb',x:-10,z:2,y:.7,label:'Inspect the brass plumb-bob crate',text:'Packed in dry cedar shavings sits a spare surveyor’s ink bottle and three silver assay tokens.',give:{gold:3,ink:2}}
  ],
  people:[
   {id:'alistair',name:'Major Alistair Reid',sex:'m',age:54,role:'chief surveyor',
    looks:'waxed tweed coat, grey handlebar moustache, brass protractor sticking from his pocket',temper:'clipped',
    day:[[6,'tripod','takes sun bearings'],[10,[1.5,9.5],'checks grade profiles'],[15,'depot','audits instruments'],[19,[-2.5,3],'takes supper by fire'],[22,'home']],
    home:'depot',
    lines:{
     hello:['Kindly do not step within four feet of the brass tripod; my level bubble took twenty minutes to settle.','Three highwaymen jumped my chainman south of here and stole a fifty-guinea brass theodolite into a ravine.','The Crown pays for accuracy to the tenth of a foot. Everything else is guesswork and swamp fever.'],
     again:['Report cleanly. Have you spotted any men carrying a mahogany instrument box south of the grade?','If you know where the rock outcrops dip below ten feet, mark it on Matteo’s slate.'],
     evening:['Lanterns over the linen charts until ten. Mosquitoes love lamp grease more than they love Ottawa clerks.'],
     rain:['Wet parchment stretches an eighth of an inch and ruins a week of plotting. We keep the tent flaps double-laced.'],
     winter:['Winter chaining across frozen bays is the only honest pleasure in Canadian surveying.'],
     known:['Not a scratch on the vernier lens! You have done the Dominion Survey a signal service.'],
     trouble:['Stand down at once! This is Crown survey property!','Cormac! Fetch the camp rifle!'],
     about:['Miss Vance draws rock strata cleaner than a camera, though she refuses to hurry for anybody’s schedule.','Sing Lee keeps my men fed and healthy on half the budget Ottawa allotted. Finest cook on the line.']
    }},
   {id:'harriet',name:'Harriet Vance',sex:'f',age:34,role:'geological illustrator',
    looks:'charcoal smudges on her sleeve, leather sketch-folio, wide wool hat pinned against wind',temper:'sharp',
    day:[[7,'easel','sketches granite ridges'],[11,[8,6.5],'inks cross-sections'],[15,'easel','paints marsh reeds'],[19,'cookhouse','drinks hot tea'],[22,'home']],
    home:'bigtent',
    lines:{
     hello:['Stand still two seconds! Your shadow just made that granite boulder make sense on my wash-sheet.','The Major measures angles to the second; I draw rock faces so Toronto engineers stop blasting solid diabase.','Don’t confuse me with those two sentimental painters on West Bay island. I draw bedrock, not rosy clouds.'],
     again:['Charcoal keeps snapping in this damp wind. Have you seen any pale green soapstone ledges south of here?','My folio stays dry inside oiled canvas even when my boots fill at the creek.'],
     evening:['Best light for checking rock grain is the last twenty minutes before dusk, when shadows stretch flat.'],
     rain:['Watercolour runs in rain, so I switch to iron-gall ink and glare at the clouds.'],
     winter:['Frozen paint freezes to the brush mid-stroke. I pack my graphite sticks and draw snow drifts instead.'],
     known:['You returned the Major’s precious brass box, so he finally stopped pacing in front of my easel. Thank you.'],
     trouble:['Put that away before you knock over my ink bottle!','Major Reid! Trouble at the tent!'],
     about:['Dr. Holloway at the north herbarium camp trades pressed ferns with me for my outcrop sketches.','Matteo has a better eye for level ground than half the junior engineers from Kingston.']
    }},
   {id:'matteo',name:'Matteo Conti',sex:'m',age:29,role:'chainman',
    looks:'red-and-white stadia rod resting on his shoulder, mud-caked lace boots, bruised jaw',temper:'steady',
    day:[[6,[4,8],'calibrates Gunter chain'],[10,[-4,6],'repairs survey stakes'],[14,[3.5,8],'sights range poles'],[19,[1,3],'eats double by fire'],[22,'home']],
    home:'bigtent',
    lines:{
     hello:['My jaw looks worse than it feels. Three men with clubs jumped me in the cedars and took the Major’s brass box.','My cousin Dario lays ties with the railway gang north of Lamp. At least nobody steals his sledgehammer.','Sixty-six feet to a chain, eighty chains to a mile, and every swamp in Ontario swallows the last three links.'],
     again:['Ovila Deschamps down the road saw those thieves duck south past his broken wagon. Ask him which gully they took.','Hold a range pole straight for two hours in blackfly season and you learn real patience.'],
     evening:['Feet soaked in warm salt water by the fire. Best cure for twelve miles of muskeg.'],
     rain:['Wet steel chains rust overnight if you do not wipe them down with tallow rags.'],
     winter:['Snowshoes make chaining through cedar swamps twice as easy as summer mud.'],
     known:['You got the theodolite back and flattened the thugs who clocked my jaw! I owe you good wine once rail arrives!'],
     trouble:['Not again! Cormac, grab an axe-handle!','Back off, thief!'],
     about:['Cormac can cut a straight sight-line through thick alder faster than any man in the bush.','Sing Lee’s ginger broth fixed my bruised ribs in two days flat.']
    }},
   {id:'cormac',name:'Cormac Doyle',sex:'m',age:36,role:'bush axeman',
    looks:'broad-brimmed felt hat, double-bit axe across his knees, forearms scarred by spruce',temper:'dry',
    day:[[6,'woodpile','hones axe blades'],[10,[3.5,4.5],'cuts birch range-poles'],[15,[0,9],'clears sight-lines'],[19,[3,1],'eats fast'],[22,'home']],
    home:'depot',
    lines:{
     hello:['The Major points through five hundred yards of cedar and asks for a four-foot sight-line by tea. Simple life.','Always peel the collar on a green birch stake, or surveyors complain they can’t spot it through the lens.','A sharp double-bit weighs four pounds at seven in the morning and forty by five o’clock.'],
     again:['Keep your shins clear when I am trimming poles. Chips fly further than folks guess.','South bush gets thick fast past the ridge. Carry a compass or mark your blazes.'],
     evening:['Stone on steel, oil on hickory. Axe goes to bed cleaner than I do.'],
     rain:['Wet bark slips under your boots on granite. Only thing worse is wet spruce roots.'],
     winter:['Frozen poplar bounces an axe right back at your kneecap if you swing lazy.'],
     known:['Clean work in that ravine. Those rats picked the wrong survey camp to rob.'],
     trouble:['You brought trouble to a man holding a fresh-honed double-bit!','Step off the line!'],
     about:['Major Reid acts stiff as starch, then sits up all night nursing a sick chainman. Good officer.','Gideon Hart at the bark yard south of here buys all the hemlock bark I strip off our lines.']
    }},
   {id:'singlee',name:'Sing Lee',sex:'m',age:46,role:'camp cook',
    looks:'clean white duck apron over wool trousers, iron cleaver, calm observant eyes',temper:'dry',
    day:[[5,'cookhouse','builds the breakfast fire'],[9,'cookhouse','simmers venison broth'],[14,[-4,1],'checks salt and flour tins'],[17,'cookhouse','serves supper'],[21,'home']],
    home:'cookhouse',
    trade:{sells:{venison:5,peasoup:4,bannock:2,willowtea:4},buys:{meat:4,fish:3,berries:2,yarrow:3}},
    lines:{
     hello:['Surveyors walk ten miles arguing over two inches of grade, then eat like starving bears. Hot venison stew?','Fresh willow tea and hot broth keep swamp chill out of men’s joints better than whiskey, ask the Major.','Keep your muddy boots outside my kitchen tarp. Everything else is welcome.'],
     again:['Good appetite is a good sign. Take bannock while the crust is still crisp.','If you find wild blueberries or clean yarrow in the south bush, I pay silver on the spot.'],
     evening:['Fire banked clean and every tin scrubbed bright. Bears hate a clean kitchen and I hate bears.'],
     rain:['Damp wood makes smoky soup if you are careless. I keep two dry cedar splits tucked under my cot just for wet mornings.'],
     winter:['Hot broth at noon keeps a chainman’s fingers moving when the frost hits twenty below.'],
     known:['The Major finally ate his whole dinner without grumbling once since you brought back his brass box. Thank you.'],
     trouble:['Out of my kitchen! Cormac!','Put that weapon away right now!'],
     about:['Miss Vance drinks three cups of strong tea before noon and sketches my spice tins when it rains.','Bridget Muldoon up at Boompoint sent me her pea-soup trick on a postcard. Respectable cook.']
    }}
  ],
  jobs:[
   {id:'dominion-survey.stolen-theodolite',giver:'alistair',title:'The Stolen Theodolite',kind:'rescue',
    offer:'Three armed highwaymen jumped my chainman Matteo yesterday and made off into the bush east-southeast of camp with our brass Crown theodolite. Ovila Deschamps two miles east along the road saw which way they bolted. Track them down, clear their camp, and recover my instrument.',
    ask:'Recover the brass theodolite',
    steps:[
     {do:'ask',who:'deschamps-wagon.ovila',text:'“Three rough fellows carrying a shiny mahogany box! They crossed the creek a mile south-southwest of my wagon yesterday afternoon, cursing how heavy it was, heading into the granite gully.”',log:'Ovila Deschamps saw the thieves heading a mile south-southwest into a granite gully.'},
     {do:'clear',x:-18200,z:4200,n:3,grade:2,who:'the ravine highwaymen',log:'Cleared the three highwaymen out of the granite ravine.'},
     {do:'find',at:'dominion-survey',x:2,z:8,label:'Inspect the recovered theodolite on the tripod',text:'You set the mahogany box back onto the brass tripod and test the vernier ring. Every crosshair and spirit level is unbroken.',log:'Returned and checked the intact brass theodolite on Major Reid’s tripod.'},
     {do:'ask',who:'dominion-survey.alistair',text:'“Spotless glass, true bubble, and not a dent in the brass! Matteo will sleep easier tonight, and my report to Ottawa stays on schedule.”',log:'Reported the recovery to Major Alistair Reid.'}
    ],
    reward:{gold:26,tools:1,venison:2,ink:1},
    after:'Fine discipline and steady nerve. Should you ever tire of travelling alone, the Dominion Survey could use a scout with your eyes.'}
  ]},

 {id:'sainte-cecile-church',size:'cluster',kind:'Oversized parish',on:'road',
  name:'Sainte-Cécile-des-Marais',x:-11700,z:2140,yaw:-3.08,r:28,
  text:'A towering white-clapboard parish church built to seat four hundred railway workers before the line went north instead, leaving twelve families rattling inside like peas in a copper kettle.',
  buildings:[
   {id:'chapel',type:'chapel',x:0,z:-10,a:0,name:'Église Sainte-Cécile',paint:0xebe4d4,seed:54,open:true},
   {id:'house',type:'house',x:-16,z:0,a:1.2,name:'Presbytère Fortin',paint:0xd4cbb8,seed:55,open:true},
   {id:'school',type:'school',x:16,z:0,a:-1.2,name:'Salle Paroissiale',paint:0xc8b59a,seed:56,open:false}
  ],
  props:[
   {id:'bell',type:'flag',x:6,z:6,a:0},
   {id:'bench',type:'bench',x:-8,z:10,a:.4},
   {type:'bench',x:7,z:10,a:-.4},
   {id:'organ-bench',type:'piano',x:-7,z:-4,a:.5},
   {type:'well',x:-10,z:14,a:0},
   {id:'garden',type:'garden',x:-18,z:-12,a:0},
   {id:'woodpile',type:'woodpile',x:18,z:-10,a:1.2},
   {type:'crates',x:11,z:8,a:-.2},
   {type:'hitch',x:10,z:14,a:0},
   {type:'sign',x:-4,z:17,a:0},
   {type:'lantern',x:3,z:11,a:0},
   {type:'lantern',x:-5,z:11,a:0},
   {type:'cart',x:14,z:12,a:-.4}
  ],
  paths:[[0,-8,0,52,1.6],[-14,0,14,0,1.3],[-10,14,10,14,1.1]],
  beasts:[{kind:'horse',x:12,z:16,n:1},{kind:'hen',x:-14,z:-10,n:4},{kind:'cat',x:-6,z:6,n:1}],
  finds:[
   {id:'vestry-box',x:-4,z:-8,y:.8,label:'Check the empty pew box by the door',text:'A cedar hymnal box holds two forgotten silver coins and a folded parish map marking where a wagon spilled choir books a mile west down the road.',give:{gold:2,ink:1}}
  ],
  people:[
   {id:'cyrille',name:'Abbé Cyrille Fortin',sex:'m',age:57,role:'parish priest',
    looks:'broad-brimmed black hat, brass spectacles, booming voice meant for a cathedral',temper:'optimistic',
    day:[[6,'chapel','opens the wide doors'],[10,'garden','tends parsnips'],[14,'house','writes letters to the diocese'],[18,'chapel','hears evening prayers'],[22,'home']],
    home:'house',
    lines:{
     hello:['Mind the echo, mon ami! We built this nave for four hundred railway families before the track went north instead.','Cousin Octave laughs at my empty pews. Wait ten years, me, I tell him! Good roads always catch up to a fine roof!','Poor Mireille is wrestling the reed organ again. Her leather bellows leak so badly she wheezes like an old mare.'],
     again:['Bienvenue! Twelve families came last Sunday, and mon Dieu, they sang loud enough for sixty souls!','Seen any hymn books west of here? Stan’s sled tipped last fall and half our choir parts blew right into the bush.'],
     evening:['Twelve candles down a sixty-foot aisle look quiet till the crickets start outside and fill the back benches.'],
     rain:['That steep tin roof sheds rain like a waterfall. Nobody hears my sermon in a storm, which some quietly prefer.'],
     winter:['When it makes cold, we pull all twelve families round the front stove and call the back forty pews a cold cellar.'],
     known:['Listen to the organ now! Clear as brass from the altar all the way to the hitching rail!'],
     trouble:['Have you no shame drawing iron before the house of God, mon enfant?!','Stan! Ring the big bell!'],
     about:['Napoléon Gauthier framed this roof without a single sagging rafter. Finest carpenter south of the lake.','Stan Kowalski rings our bell so hard the crows scatter two miles east toward Driftwood.']
    }},
   {id:'napoleon',name:'Napoléon Gauthier',sex:'m',age:60,role:'verger & carpenter',
    looks:'level tucked under his arm, grey muttonchops, cedar dust on his black coat',temper:'proud',
    day:[[7,[-5,-2],'checks nave timbers'],[11,[16,-9],'splits stovewood'],[15,'school','patches window sashes'],[19,'bench','smokes quietly'],[22,'home']],
    home:'house',
    lines:{
     hello:['Look at that sixty-foot hand-hewn pine ridge-beam. If the railway went north, that’s the railway’s poor taste.','I sweep forty empty pews every Saturday just in case three hundred strangers happen to show up on Sunday.','Keep your muddy boots off the white pine steps unless you want to scrub them alongside me.'],
     again:['Not a single loose shingle after last week’s gale. Honest timber pays you back.','If you need dry stovewood for the road, take two splits from the end of the stack.'],
     evening:['Quiet dusk on the bench. Only place on the south road where you can hear both the lake and the owls.'],
     rain:['Check the gutter spout on the east side, not a drip out of place.'],
     winter:['Heating a forty-pew church for twelve people takes twelve cords of maple and three prayers.'],
     known:['Good leatherwork on those bellows. You have neat hands.'],
     trouble:['Put that away before I lay a pine scantling across your shoulders!','Out of the churchyard!'],
     about:['Alcide Arsenault up at Rivière-aux-Joncs builds lovely trim, though he never framed a forty-foot steeple.','Mireille refuses to play a single flat note even when the organ begs for mercy.']
    }},
   {id:'mireille',name:'Mireille Fortin',sex:'f',age:46,role:'organist',
    looks:'knit shawl over her wrists, sheet music rolled tight, resolute chin',temper:'exact',
    day:[[7,[5,-2],'practises hymns'],[11,[-6,-2.5],'tests leaky bellows'],[15,[-9,2],'copies music sheets'],[18,'chapel','leads choir rehearsal'],[21,'home']],
    home:'house',
    lines:{
     hello:['Hear that awful wheeze on F-sharp? Mice chewed two holes straight through our reed-organ bellows.','Bring me soft tanned leather and three lumps of spruce gum to patch the folds, and this nave will sing again.','My brother Cyrille believes faith moves mountains. I believe good hide glue and fresh leather move air.'],
     again:['Do not touch the bass stops while the bellows are half-dead; it groans like a bull moose in a bog. Pas beau, ça.','Gideon Hart over at the Mashkinonje bark yard tans the cleanest leather south of the bay.'],
     evening:['Nothing steadies the nerves like playing Bach to forty empty benches while the lamps flicker.'],
     rain:['Damp weather swells the wooden keys until B-flat refuses to come back up until Thursday.'],
     winter:['I play in fingerless wool mitts from December to March. Faster than you would think.'],
     known:['Hear that sustained chord?! Not a whisper of leaked air! You are welcome in the front pew any Sunday.'],
     trouble:['Step away from my organ!','Abbé! Stan! Help!'],
     about:['Stan lost half our hymn books when his sled hit a stump down the Driftwood road. He swears the wind carried them south toward the beaver creek.','Célestine up at Rivière-aux-Joncs borrows my music primers every spring.']
    }},
   {id:'stan',name:'Stanislas Kowalski',sex:'m',age:35,role:'bell-ringer',
    looks:'thick rope calluses, wool vest, sheepish grin when hymn books are mentioned',temper:'good-natured',
    day:[[6,'bell','rings matins'],[10,[19,-7],'hauls birch logs'],[14,'chapel','polishes brass'],[18,'bell','rings evening angelus'],[22,'home']],
    home:'school',
    lines:{
     hello:['Pull the bell rope smooth and let go before it lifts your boots off the floor! Learned that week one.','Don’t mention the tipped sled to Mireille. One cedar root sent the whole crate of choir books flying south!','Twelve souls or four hundred, the bronze bell doesn’t care. She shakes pine needles off the roof every dawn.'],
     again:['Did you hear the noon bell from Elmwatch? Abbé says it carries four miles over flat water.','My knees are still sore from hauling stovewood up the hill.'],
     evening:['Evening bell rung, lantern trimmed, and the horse fed. Honest day.'],
     rain:['Wet hemp rope swells tight and burns your palms if you pull careless.'],
     winter:['In frost the bell rings a quarter-tone brighter. Makes the crows swear in the pines.'],
     known:['The organ sounds like a cathedral in Warsaw now! Mireille even forgave me about the tipped sled!'],
     trouble:['Hey! Drop that before I ring the alarm bell and bring every axe on the road!','Back off the steps!'],
     about:['The Tremblay horse place down the road lends me their bay whenever our stovewood cart sticks in the clay.','Napoléon checks every nail I drive with his thumb, then nods once if it passes.']
    }}
  ],
  jobs:[
   {id:'sainte-cecile-church.organ-bellows',giver:'mireille',title:'Breath for the Big Organ',kind:'collection',
    offer:'Mice chewed right through the leather folds of our parish reed organ, and it wheezes like a winded ox. Bring me two pieces of tanned leather and three lumps of spruce gum so I can patch and seal the bellows before Sunday.',
    ask:'Bring leather and spruce gum for the organ',
    steps:[
     {do:'bring',good:'leather',n:2,to:'sainte-cecile-church.mireille',text:'“Supple as a glove! Gideon’s tanning yard never cuts corners. Now I just need spruce gum to pitch the wood joints airtight.”',log:'Delivered two pieces of tanned leather to Mireille Fortin.'},
     {do:'bring',good:'gum',n:3,to:'sainte-cecile-church.mireille',text:'“Clean golden spruce resin. Warm that over a candle and no mouse will chew through this seam for twenty years.”',log:'Delivered three lumps of spruce gum to seal the bellows.'}
    ],
    reward:{gold:16,cordial:2,poultice:2},
    after:'Listen to that F-sharp hold steady clear down the empty nave! Abbé Cyrille nearly dropped his spectacles.',
    changes:{prop:'organ-tuned'}}
  ]},

 {id:'gander-station',size:'cluster',kind:'Island fishing station',on:'island',
  name:'Gander Island Fishing Station',x:-14640,z:-6480,yaw:2.36,r:34,
  text:'Four tarred timber buildings crouch behind a granite windbreak on the largest of the Goose Islands, where whitefish crews pack catches in winter ice before the steamer collects them.',
  buildings:[
   {id:'netshed',type:'netshed',x:-10,z:8,a:.3,name:'Salonen Net House',paint:0x626059,seed:57,open:true},
   {id:'icehouse',type:'icehouse',x:12,z:4,a:-.4,name:'Gander Ice Vault',paint:0x736d62,seed:58,open:false},
   {id:'smokehouse',type:'smokehouse',x:10,z:-10,a:-.8,name:'Island Smoke Kiln',paint:0x52453b,seed:59,open:false},
   {id:'bunkhouse',type:'bunkhouse',x:-10,z:-10,a:.4,name:'Station Bunkhouse',paint:0x6f5b47,seed:60,open:true}
  ],
  props:[
   {id:'jetty',type:'jetty',x:0,z:28,a:0,to:[0,48]},
   {id:'racks',type:'fishrack',x:-6,z:18,a:.2},
   {type:'nets',x:8,z:18,a:-.2},
   {type:'rowboat',x:10,z:24,a:-.4},
   {type:'canoe',x:-10,z:24,a:.4},
   {type:'barrels',x:6,z:10,a:0},
   {type:'barrels',x:-5,z:14,a:.3},
   {type:'crates',x:-4,z:10,a:.1},
   {type:'crates',x:5,z:15,a:.2},
   {type:'bench',x:3,z:2,a:-.5},
   {type:'fire',x:0,z:-2,a:0},
   {type:'kettle',x:0,z:0,a:0},
   {type:'woodpile',x:-14,z:0,a:1.57},
   {type:'lantern',x:2,z:25,a:0},
   {type:'lantern',x:-3,z:4,a:0},
   {type:'flag',x:-6,z:24,a:0}
  ],
  paths:[[0,-8,0,30,1.6],[-10,8,12,4,1.2],[-10,-10,10,-10,1.1]],
  beasts:[{kind:'dog',x:2,z:12,n:1},{kind:'cat',x:-2,z:-6,n:1}],
  finds:[
   {id:'island-oil',x:8,z:10,y:.8,label:'Check the tarred storm crate on the wharf',text:'Inside a latched cedar storm-box sit two tins of lamp oil and a waxed roll of smoked lake whitefish.',give:{oil:2,whitefish:2}}
  ],
  people:[
   {id:'angus',name:'Captain Angus Drummond',sex:'m',age:58,role:'station boss',
    looks:'salt-and-pepper beard, brass spyglass slung on leather, oilskin coat',temper:'crusty',
    day:[[5,[0,32],'reads morning sky'],[9,'netshed','weighs island catch'],[14,[0,36],'watches channel traffic'],[19,[2,-1],'logs steamer tallies'],[22,'home']],
    home:'bunkhouse',
    trade:{sells:{whitefish:3,fish:2,oil:4,grease:5},buys:{wood:3,food:3,cloth:5}},
    lines:{
     hello:['Tie up on the lee side of the pilings or the north swell will chew your gunwale to toothpicks!','From this rock I watch every tug, skiff, and sneak-thief between Lamp and Pike’s Narrows. Nothing slips past.','Ice holds till September under two feet of Boompoint sawdust. Fresh whitefish beats mainland salt pork daily.'],
     again:['Barometer steady. Good water if you are running south toward Elmwatch.','Bring firewood next time you row out; islands burn through drift cedar faster than folks guess.'],
     evening:['Lantern goes up the flagstaff at dusk so the night steamers do not park on my granite point.'],
     rain:['Island rain drives sideways. Pull your hat down and step inside the bunkhouse for dry coffee.'],
     winter:['We haul our last catch before the channel locks, then skate back to Lamp with our wages in our pockets.'],
     known:['Good sailor! Glad Léopold got his roe kegs back before Josaphat rowed them to North Bay.'],
     trouble:['Start trouble on my island and we will drop you on a bare shoal at low water!','Drop that iron right now!'],
     about:['Eero Salonen reads water depth by the colour of the ripple. Best Finnish net-boss on the lake.','My wife Sadie cooks better chowder on a two-hole camp stove than Nora does with a whole tavern range.']
    }},
   {id:'eero',name:'Eero Salonen',sex:'m',age:43,role:'net-boss',
    looks:'knitted wool cap, calloused hands smelling of pine tar, quiet steady stare',temper:'stoic',
    day:[[5,'racks','hangs wet gill-nets'],[9,[-5,12],'mends mesh'],[14,[-2,38],'checks lead weights'],[19,'bunkhouse','carves cedar floats'],[22,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Four-inch mesh takes market whitefish and spares the young. Tighter twine steals from next winter’s supper.','My cousin Oskar runs the ice vault at Pike’s Narrows. Good ice, too many people talking around him.','Cedar floats last ten seasons if you char the ends lightly over birch coals.'],
     again:['Water cleared up after yesterday’s blow. Fish will sit deep along the south ledge till noon.','Check your oars before leaving the channel; current pulls east off the point.'],
     evening:['Carving twenty cedar floats by lamp light keeps the hands quiet.'],
     rain:['Wet twine knots tighter than dry. Good evening for mending torn panels.'],
     winter:['Under-ice nets pay best, though your fingers go white in three minutes if you drop a glove.'],
     known:['You keep your word and stay off my clean nets. Respect.'],
     trouble:['Move back from the netshed!','Leave this dock!'],
     about:['Tommy Walsh learns quick on the oars, though he talks to every cormorant that lands on the pilings.','Léa packs fish faster and neater than any two men from Sturgeon Falls.']
    }},
   {id:'lea',name:'Léa Gagné',sex:'f',age:29,role:'fish packer',
    looks:'rolled wool sleeves, heavy canvas gloves, quick mocking smile',temper:'brisk',
    day:[[6,'icehouse','crushes lake ice'],[10,'jetty','packs whitefish boxes'],[15,'smokehouse','turns alder racks'],[19,[3,2],'plays euchre'],[22,'home']],
    home:'bunkhouse',
    lines:{
     hello:['Crushed ice, belly down to drain clean, cedar lid nailed tight. That’s how Gander fish hits Toronto fresh.','Folks think island work is lonely. I call it peaceful: nobody drops in to borrow flour and talk two hours.','Mind the ice-pick on the barrel lid unless you want an extra buttonhole.'],
     again:['Steamer whistle sounded off Cache Bay twenty minutes back. We will be loaded before she drops her fender.','Smell the alder smoke? Sadie’s supper is almost ready.'],
     evening:['Hands warm up fast around a tin mug of spruce beer after eight hours in crushed ice.'],
     rain:['Rain washes the fish scales straight off the wharf. Saves me scrubbing with a cedar broom.'],
     winter:['I head back to Verner in November and thaw out till ice-out.'],
     known:['Clean work sorting out that roe business. Angus actually stopped muttering about sneak-skiffs.'],
     trouble:['I hold an eight-inch ice-pick all morning! Step back!','Captain Angus!'],
     about:['Redge Harker over on the outer east reef rows over once a week begging Sadie for fresh biscuits.','Sadie keeps this whole station running while Angus pretends it is all his spyglass.']
    }},
   {id:'tommy',name:'Tommy Walsh',sex:'m',age:18,role:'boat-boy',
    looks:'barefoot on warm planks, patched wool jersey, bailing scoop tucked in his belt',temper:'bright',
    day:[[6,[2,34],'bails skiffs'],[10,'racks','cleans seaweed off nets'],[14,[2,42],'watches for steamers'],[19,[-2.2,-1.5],'tells tall tales'],[22,'home']],
    home:'bunkhouse',
    lines:{
     hello:['See that cormorant on the end piling? Named him Alderman because he does nothing all day and steals big fish!','Captain Angus promised real leather sea-boots if I row the dory to Goose Ferry without scraping one rock.','Heard a cracked fog-bell ringing off an east island in mist! Eero says driftwood knocks an old tug bell.'],
     again:['Saw a bald eagle grab a four-pound pike right off our buoy ten minutes ago!','Need a hand shoving off? South ledge drops sharp right past the third post.'],
     evening:['Best view of the whole lake from the north rock when the stars come out double in the flat water.'],
     rain:['Bailing boats in a squall builds arms like a blacksmith, or so Captain Angus claims.'],
     winter:['Can’t wait to try an ice-boat out here once the snow blows off the black ice.'],
     known:['Hey, you beat Rémus’s skiff time! Wait till I tell Eero!'],
     trouble:['Whoa, put that down! Captain!','Help!'],
     about:['Silas Crooker at Pike’s Narrows gave me an old brass compass that only sticks when you point it north.','Redge Harker’s crew out east are rough customers, though Ole gave me a carved pine gull.']
    }},
   {id:'sadie',name:'Sadie Drummond',sex:'f',age:55,role:'station cook',
    looks:'wool cardigan pinned with a cairngorm brooch, iron skillet, shrewd warm eyes',temper:'warm',
    day:[[5,'bunkhouse','bakes oatcakes'],[10,'smokehouse','checks smoked trout'],[14,'bunkhouse','simmers fish chowder'],[18,'bunkhouse','feeds the crew'],[21,'home']],
    home:'bunkhouse',
    trade:{sells:{chowder:4,oatcakes:3,mapletrout:5,spitfish:3},buys:{berries:3,sugar:4,grain:2}},
    lines:{
     hello:['Step out of the bay wind for hot chowder! My husband forgets guests have stomachs till someone faints outside.','Bring wild berries or maple sugar from the shore and I’ll swap you the finest smoked trout on Nipissing.','Three men, one sharp-tongued girl, and a boy who eats like two oxen. My range never cools down before nine.'],
     again:['Warm oatcakes fresh off the griddle! Take two for your boat pocket.','Angus claims his spyglass spots everything, yet he still cannot find his own spectacles on top of his head.'],
     evening:['Lanterns glow warm against the black water. Wouldn’t trade this rock for a brick street in Toronto.'],
     rain:['Nothing finer than listening to rain hammer a cedar roof while the chowder pot simmers slow.'],
     winter:['Before we shut up for winter I pack every tin with dry oatmeal in case a stranded trapper breaks in during a blizzard.'],
     known:['You are always welcome at my table, day or squall.'],
     trouble:['Get out of my bunkhouse before I introduce your skull to cast iron!','Angus! Fetch the boat-hook!'],
     about:['Mathilde Ouellette across the channel saves our Montreal papers dry in oilskin. Good friend.','Aino Koskinen at Boompoint trades me spruce gum salve for smoked whitefish every month.']
    }}
  ]},

 {id:'bark-yard',size:'cluster',kind:'Tannery & bark yard',on:'bush',
  name:'Mashkinonje Bark Yard',x:-19900,z:5650,yaw:2.92,r:26,
  text:'Stacks of curled red hemlock bark perfume a bush clearing south of the Elmwatch road, where Gideon Hart boils tan-liquor in iron kettles and stretches deer and moose hides on cedar frames.',
  buildings:[
   {id:'cabin',type:'cabin',x:-8,z:-8,a:.3,name:'Hart Tannery Cabin',paint:0x6d5640,seed:61,open:true},
   {id:'smokehouse',type:'smokehouse',x:10,z:-6,a:-.4,name:'Bark & Cure Shed',paint:0x594433,seed:62,open:true},
   {id:'stable',type:'stable',x:0,z:-18,a:0,name:'Mule Shelter',paint:0x6b4e38,seed:63,open:false}
  ],
  props:[
   {id:'frames',type:'hides',x:-6,z:6,a:.2},
   {type:'hides',x:8,z:6,a:-.3},
   {id:'kettle',type:'kettle',x:0,z:4,a:0},
   {type:'fire',x:0,z:6,a:0},
   {id:'woodpile',type:'woodpile',x:-14,z:2,a:1.2},
   {type:'woodpile',x:8,z:11,a:.3},
   {type:'crates',x:-5,z:10,a:.2},
   {type:'bench',x:-3,z:5,a:.4},
   {type:'barrels',x:12,z:2,a:0},
   {id:'cart',type:'cart',x:-10,z:-16,a:.5},
   {type:'well',x:6,z:-14,a:0},
   {type:'sign',x:-4,z:13,a:0},
   {type:'lantern',x:2,z:11,a:0},
   {type:'lantern',x:-5,z:1,a:0}
  ],
  paths:[[0,-14,0,24,1.6],[-8,-6,10,-6,1.2],[-6,6,8,6,1.1]],
  beasts:[{kind:'horse',x:3,z:-10,n:1},{kind:'dog',x:-4,z:2,n:2}],
  finds:[
   {id:'bark-spud',x:11,z:0,y:.7,label:'Check the hemlock bark curing rack',text:'Tucked beneath a dry curl of hemlock bark sits a bundled strip of finished leather and a small pouch of spruce gum.',give:{leather:1,gum:2}}
  ],
  people:[
   {id:'gideon',name:'Gideon Hart',sex:'m',age:52,role:'tanner',
    looks:'bark-stained forearms to the elbow, heavy leather apron, calm creased face',temper:'plain',
    day:[[6,'kettle','boils hemlock liquor'],[10,'frames','scrapes deer hides'],[15,'smokehouse','checks cured leather'],[19,[-2.2,6],'tallies hides'],[22,'home']],
    home:'cabin',
    trade:{sells:{leather:5,furs:6,gum:3},buys:{hide:5,pelt:7,moosehide:12,bearskin:16}},
    lines:{
     hello:['If hemlock vat-liquor bothers your nose, stand upwind. To me it smells like dry winter boots and paid bills.','Timber wolves smelled my green moose hides and chased Paddy’s mule twice! Thin that pack and bring two pelts.','Hemlock bark peeled in June holds twice the tannin of autumn bark. Every cobbler to North Bay knows my stamp.'],
     again:['Got green deer hides or wolf pelts? Lay them on the bench and I will price them honest.','Mireille Fortin at the big church asked for soft bellows leather. Tell her my cleanest calfskin is set aside.'],
     evening:['Vats covered with cedar planks so raccoons do not fall in and turn themselves into boots.'],
     rain:['Keep the dry bark stacked under birch sheets; wet bark molds before it ever sees the kettle.'],
     winter:['Frozen hides wait till we thaw them by the cabin stove. Cold work, clean leather.'],
     known:['Not a single wolf track near my fence since dawn! Paddy’s mule actually stood still long enough to be harnessed.'],
     trouble:['My fleshing knife is fourteen inches of razor steel! Walk away!','Get out of my yard!'],
     about:['My daughter Pearl knows hemlock sap better than half the bushmen on the south shore.','Jules Mercier can strip a four-foot cylinder of bark off a felled hemlock in ninety seconds flat.']
    }},
   {id:'jules',name:'Jules Mercier',sex:'m',age:38,role:'bark-peeler',
    looks:'iron bark-spud tucked in his belt, red flannel shirt, resin-sticky knuckles',temper:'lively',
    day:[[6,'woodpile','sharpens his bark-spud'],[10,'smokehouse','stacks curled bark'],[15,'frames','helps stretch hides'],[19,[2.2,6],'plays harmonica'],[22,'home']],
    home:'cabin',
    lines:{
     hello:['June sap pops hemlock bark off the log like a ripe pea pod! Hear that clean crack? Music to a peeler’s ears.','I haul bark off every windfall from the Thornweir road to the cedar swamp. Nothing wastes with a sharp spud.','Watch the bush south-east of here; saw three grey wolves trotting bold as dogs along the blueberry ridge.'],
     again:['Smell fresh hemlock and woodsmoke! Beats any town street in Ontario.','Cormac Doyle up at the survey camp leaves us every hemlock he clears on his sight-lines. Fine neighbour.'],
     evening:['Harmonica by the fire keeps the wolves polite and the hounds howling on key.'],
     rain:['Slippery bark peels fast in rain, though your elbows stay soaked till midnight.'],
     winter:['When bark freezes tight to the wood I switch to trapping marten with Raoul Picard further west.'],
     known:['Two fewer wolves eyeing my lunch pail! Best news all week!'],
     trouble:['Step back before I peel you like a June hemlock!','Gideon! Dogs!'],
     about:['Paddy swears his mule can smell wolves half a mile upwind. Mostly the mule just smells an excuse not to pull.','Somebody has been lighting tiny smokeless fires deeper in the cedar swamp east of here. Probably a runaway.']
    }},
   {id:'pearl',name:'Pearl Hart',sex:'f',age:20,role:'tanner apprentice',
    looks:'braided fair hair tied in rawhide, stained canvas cuffs, quick steady gaze',temper:'focused',
    day:[[7,'frames','trims cured hides'],[11,'kettle','tests liquor strength'],[15,'cabin','stitches leather straps'],[19,'cabin','reads botany books'],[22,'home']],
    home:'cabin',
    lines:{
     hello:['Weak bark liquor leaves hide stiff; too strong scorches it brittle. Judge by the copper tint on your thumb.','Papa wanted to send me to town for dressmaking. I said city folks still need boots that don’t leak in April.','Mind the soaking barrels behind the shed; they smell strong enough to make a horse sneeze.'],
     again:['Bring clean bear grease if you have any; nothing softens finished harness leather faster.','Watch the bush trail south toward the creek, soft moss hides sharp granite slabs.'],
     evening:['Stitching bridle leather by lantern light while Jules plays the same three reels on his mouth-organ.'],
     rain:['Rainwater makes the softest soaking bath in the world, far better than hard well-water.'],
     winter:['We cure rabbit pelts for mitten linings all January. Warmest hands in the bush.'],
     known:['The hounds finally slept through the night without barking at the treeline! Thank you.'],
     trouble:['Touch one hide on those frames and you answer to me and both hounds!','Step away from our bark shed!'],
     about:['Harriet Vance from the survey camp lent me two sketching pencils and showed me how to draw oak leaves.','Edgar Plum hiding east in the swamp came by once at dusk to trade silver for dry bread, looking over his shoulder the whole time.']
    }},
   {id:'paddy',name:'Paddy Flynn',sex:'m',age:49,role:'mule-driver',
    looks:'chewed pipe stem, battered felt cap, mud halfway up his shins',temper:'dry',
    day:[[6,'stable','argues with his mule'],[10,'cart','loads dry bark cords'],[14,'woodpile','patches harness'],[19,[0,8],'nurses his shins'],[22,'home']],
    home:'stable',
    lines:{
     hello:['That mule’s named Duchess: oats first, respect second, and zero miles if one wolf howls nearby.','I haul cured leather to Elmwatch and haul back salt, flour, and whatever gossip the livery invented Tuesday.','Give Duchess six feet of room behind her heels. She has a memory like a parish clerk.'],
     again:['Still keeping your feet dry? Better luck than me in the alder hollow.','Corduroy poles on the south road saved my axle twice this month.'],
     evening:['Duchess fed, traces oiled, and my shins still unbroken. Call it a draw.'],
     rain:['Mule walks slower in rain out of pure spite. She knows my coat leaks at the shoulders.'],
     winter:['Sled runners beat mud every time, though Duchess still refuses to pass a steaming moose.'],
     known:['Wolves gone and Duchess walked the whole trail without bolting once! You deserve a medal!'],
     trouble:['Whoa there! Step back before I turn Duchess loose on your shins!','Clear out of the clearing!'],
     about:['Dougal McTavish deeper in the woods makes a clear drop in his copper still that would start a frozen steam engine.','Ovila Deschamps up on the road broke his singletree right past the hill; I lent him a spare iron pin.']
    }}
  ],
  jobs:[
   {id:'bark-yard.wolves-on-the-tannery',giver:'gideon',title:'Wolves at the Hide Frames',kind:'hunt',
    offer:'A bold pack of timber wolves has been drawn by my green moose hides and chased Paddy’s mule into the bog twice this week. Track them down half a mile southeast of the yard in the bush and bring back two pelts so my tannery can work in peace.',
    ask:'Hunt the timber wolves raiding the tannery',
    steps:[
     {do:'hunt',animal:'wolf',n:3,x:-19400,z:6100,r:180,log:'Tracked and drove off the three timber wolves stalking Mashkinonje Bark Yard.'},
     {do:'bring',good:'pelt',n:2,to:'bark-yard.gideon',text:'“Thick winter coats already starting. I will tan both clean and Paddy’s mule can finally walk the trail without bolting.”',log:'Delivered two wolf pelts to Gideon Hart.'}
    ],
    reward:{gold:22,leather:3,salve:2},
    after:'The hounds slept quiet all night and the hide frames are untouched. Take three pieces of my finest tanned leather and a pair of salve jars.'}
  ]},
 // ---- CAMPS ---------------------------------------------------------------------------
 {id:'red-creek-trappers',size:'camp',kind:'Trappers’ camp',on:'bush',
  name:'Red-Creek Trappers',x:-22620,z:6420,yaw:1.18,r:16,
  text:'A spruce-bough lean-to tucked in a south-west hollow, ringed with cedar fur-stretchers and smelling of woodsmoke, beaver castoreum, and wet hound.',
  buildings:[
   {id:'leanto',type:'leanto',x:0,z:-4,a:0,name:'Trappers’ Lean-To',paint:0x63503b,seed:71,open:true}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:3,a:0},
   {type:'kettle',x:1,z:3,a:0},
   {id:'racks',type:'hides',x:-6,z:0,a:.4},
   {type:'trap',x:6,z:2,a:-.3},
   {type:'woodpile',x:-7,z:-5,a:.8},
   {type:'crates',x:5,z:-4,a:.2},
   {type:'lantern',x:2,z:-1,a:0}
  ],
  paths:[[0,-4,0,14,1.2],[-6,0,6,2,1.0]],
  beasts:[{kind:'dog',x:3,z:5,n:1}],
  finds:[
   {id:'trap-tin',x:5,z:-4,y:.7,label:'Check the greased trapper’s tin',text:'Wrapped in tallow rags sit two clean steel snares and a bundle of dried venison.',give:{snare:2,meat:2}}
  ],
  people:[
   {id:'raoul',name:'Raoul Picard',sex:'m',age:46,role:'trapper',
    looks:'marten-fur cap with loose earflaps, scarred thumb, quiet amber eyes',temper:'dry',
    day:[[5,'racks','scrapes mink pelts'],[10,'fire','boils pine tea'],[15,'leanto','oils steel traps'],[19,'fire','feeds the hound'],[22,'home']],
    home:'leanto',
    trade:{sells:{furs:5,hide:5,pelt:7,snare:4},buys:{powder:4,shot:3,bannock:3}},
    lines:{
     hello:['Step around the iron springs on the left unless you fancy hopping back to Elmwatch on one ankle.','Fergus and I split forty miles of creek line and still argue nightly over whose turn it is to scrub the maudit pot.','Mink tracks run thick down red creek south of here, and a cow moose has browsed the alder bend all week.'],
     again:['Quiet boots on you. Half the town folk sound like a runaway coal cart in dry leaves.','Need prime furs or clean snares? Cash or dry powder, either suits me.'],
     evening:['Hound curls against my feet and the coals glow red till frost. Better roof than any hotel.'],
     rain:['Spruce bark sheds a three-day pour if you lay the lap facing north. Learn that once, sleep dry forever.'],
     winter:['Best pelts come in January when the cold makes the underfur thick as butter.'],
     known:['Good bush sense. My hound did not even raise his hackles when you stepped out of the cedars.'],
     trouble:['You walked into a trapper’s fire with iron out? Foolish move.','Back into the bush, stranger!'],
     about:['Benoît Proulx over at Pike’s Narrows trades me waxed twine for mink tails every October.','Gideon Hart at the bark yard pays honest silver for moose hide without pinching the scale.']
    }},
   {id:'fergus',name:'Fergus Bain',sex:'m',age:51,role:'trapper',
    looks:'bushy red-grey beard, wool tartan scarf, cedar stretcher over his knee',temper:'cantankerous',
    day:[[6,'fire','fries salt pork'],[10,'racks','trims cedar stretchers'],[15,'fire','mends moccasins'],[19,'leanto','argues with Raoul'],[22,'home']],
    home:'leanto',
    lines:{
     hello:['I washed the kettle Monday and Wednesday, and Raoul says boiling tea counts as rinsing! Pure slander!','A mink stretcher has to taper smooth as a fiddle neck, or West Reach buyers dock you twenty cents a pelt.','Mind the hound’s tail; he has been dreaming of raccoons all morning and kicks like a foal.'],
     again:['Brought dry bannock or just more unsolicited advice? Either way, sit by the coals.','South-west ridge holds wild blueberries big as marbles once July warms the granite.'],
     evening:['Two pipes of strong tobacco and an argument about who heard the owl first. Simple life.'],
     rain:['Wet moccasins stretch two sizes and shrink three by the fire. Never set them closer than a span to the blaze.'],
     winter:['Snowshoes beat boots by three miles an hour once the swamp drifts level.'],
     known:['Bring us fresh oatcakes next time you pass a store and Raoul might actually forgive my snoring.'],
     trouble:['Drop that before I test my skinning knife on your coat buttons!','Clear off our fire!'],
     about:['Those two cousins running the copper still further east leave us a jar of clear drop every Christmas. Finest neighbours in the woods.','Dougal McTavish can track a hare across bare granite.']
    }}
  ]},

 {id:'nickel-prospectors',size:'camp',kind:'Prospectors’ camp',on:'bush',
  name:'Nickel-Vein Prospectors',x:-22780,z:-3840,yaw:-.86,r:16,
  text:'A canvas wedge tent and a rough rock-sorting lean-to crouch beside rust-stained outcrops north-west of West Reach, littered with hammered ore chunks and loud arguments over Sudbury-style assays.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Assay Tent',paint:0xcfc5ae,seed:72,open:true},
   {id:'leanto',type:'leanto',x:7,z:-3,a:-.4,name:'Core Shed',paint:0x6e5d49,seed:73,open:false}
  ],
  props:[
   {id:'fire',type:'fire',x:1,z:3,a:0},
   {id:'samples',type:'stones',x:-2,z:6,a:0},
   {type:'crates',x:6,z:4,a:.3},
   {type:'barrels',x:-7,z:2,a:0},
   {type:'woodpile',x:8,z:-7,a:1.1},
   {type:'lantern',x:0,z:0,a:0}
  ],
  paths:[[0,-4,0,14,1.2],[-5,4,6,4,1.0]],
  beasts:[],
  finds:[
   {id:'ore-sack',x:-2,z:6,y:.6,label:'Check the numbered ore-sample sack',text:'A stamped canvas sample bag holds two rust-heavy lumps of rich nickel ore and a scrawled note: DO NOT TELL TORONTO YET.',give:{nickel:2,ore:2}}
  ],
  people:[
   {id:'rufus',name:'Rufus Pettigrew',sex:'m',age:49,role:'prospector',
    looks:'geologist’s pick hooked through his belt, magnifying glass on twine, rust dust on his cheeks',temper:'excitable',
    day:[[6,[-4,4],'chips rust-red ore'],[11,'tent','writes assay notes'],[15,[-4,4],'argues with Giacomo'],[19,[-1.5,3],'heats beans'],[22,'home']],
    home:'tent',
    trade:{sells:{nickel:9,ore:4,stone:2,wedge:4},buys:{food:3,tools:7,powder:4}},
    lines:{
     hello:['See that bronze glint? Chalcopyrite off the Sudbury basin! Giacomo calls it fool’s iron; he’s blind as a mole!','Keep your compass three feet back from that boulder or the needle swings thirty degrees west. That’s ore!','We need black powder, clean wedges, and somebody who will not blab our strike to the brokers in Cairnmarket.'],
     again:['Still keeping our ridge quiet? Good. Let the big syndicates chase moss further east.','Bring me steel wedges any time; this northern granite eats soft iron like cheese.'],
     evening:['Staring at ore chips by lantern light makes every speck glitter like a sovereign. Dangerous habit.'],
     rain:['Rain washes the dust off a rock face and shows every rust vein clear as paint. Best prospecting weather there is.'],
     winter:['Frozen rock shatters clean under a sledge, though you lose half your toes waiting for the blast smoke to clear.'],
     known:['Trustworthy tongue on you. I set aside two clean lumps of high-grade nickel if you are buying.'],
     trouble:['Claim-jumper! Grab the hammers, boys!','Step off our staked ledge!'],
     about:['Nels Lindholm swings a four-pound drill hammer all morning without sweating a drop. Quiet Swede, worth ten clerks.','Tomaso down at Boompoint pays top silver for our nickel ore to make boiler steel.']
    }},
   {id:'giacomo',name:'Giacomo Rossi',sex:'m',age:37,role:'miner',
    looks:'muscular arms, red bandana round his throat, powdered rock on his lashes',temper:'skeptical',
    day:[[6,[-2,5],'splits test boulders'],[11,'fire','boils dark coffee'],[14,'leanto','sorts rock cores'],[19,[1.8,3],'plays cards with Nels'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Every red stone Rufus finds is worth a million till the assay lands! Still, this vein is heavy enough to dig.','Cousin Tomaso at Boompoint said dig deeper if rock turns green-white after rain. It turned green Tuesday.','Drink a cup of my coffee before you leave. It floats a horse-nail.'],
     again:['Hands still bruised from granite, pockets still hopeful. Prospector’s life.','See a boy in a straw hat sneaking behind our spruces? Tell him his father Wilfrid wants his turnips weeded.'],
     evening:['One pot of black coffee, three cracked jokes, and sleep hard on hemlock boughs.'],
     rain:['Tent leaks straight onto Rufus’s maps whenever the wind backs north-west. He blames me for pitching it crooked.'],
     winter:['We pack our sample sacks out to West Reach on toboggans once the bog freezes.'],
     known:['Good friend to have on a lonely ridge. Take a sip of real espresso-strong boil before you walk out.'],
     trouble:['You try stealing our ore and you meet a six-pound drill hammer!','Get out of camp!'],
     about:['Lorenzo De Luca up on the railway grade worked the copper cuts with me before coming to Nipissing.','Rufus talks like a promoter, yet he splits every fair dime three ways without cheating a penny.']
    }},
   {id:'nels',name:'Nels Lindholm',sex:'m',age:44,role:'driller',
    looks:'broad blond beard, heavy iron drill-steel across his lap, calm grey eyes',temper:'quiet',
    day:[[6,[-5,2],'turns hand-drills'],[11,'leanto','sharpens steel bits'],[15,[-5,2],'sets wedge cracks'],[19,[0,5],'smokes quietly'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Strike, turn a quarter, strike, turn a quarter. Eighteen inches in black granite by lunch if nobody talks.','Rufus shouts, Giacomo laughs, the rock stays quiet until the wedge bites. I side with the rock.','Good vein runs north-east under the moss. Worth another month of beans.'],
     again:['Still solid ground under your boots. Good.','Keep clear when we fire a test plug; granite chips fly two hundred yards.'],
     evening:['Hands quiet by the coals. Fire says enough without me adding words.'],
     rain:['Wet steel slips in bare palms. Wrap the shank in dry burlap.'],
     winter:['Snow hides loose rock, so I mark our pit corners with eight-foot peeled birch poles.'],
     known:['Quiet traveller. Always room by my fire.'],
     trouble:['Drop the weapon now.','Move off our claim.'],
     about:['Ole Nystrom out on Goose Reef is from the next valley back home in Sweden. Stubborn as granite, both of us.','Those loggers further north cut clean pine for our crib timbers.']
    }}
  ]},

 {id:'level-surveyors',size:'camp',kind:'Hydrographic camp',on:'shore',
  name:'Level-Book Surveyors',x:-19240,z:-8040,yaw:4.97,r:16,
  text:'A neat canvas A-tent and brass levelling tripod stand beside the north-shore marsh edge, where two hydrographic chainmen log spring flood marks in hip boots.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Bench-Mark Tent',paint:0xd4cbb5,seed:74,open:true}
  ],
  props:[
   {id:'tripod',type:'telescope',x:3,z:6,a:0},
   {id:'canoe',type:'canoe',x:5,z:12,a:-.4},
   {id:'fire',type:'fire',x:-1,z:2,a:0},
   {type:'table',x:-5,z:3,a:.2},
   {type:'crates',x:6,z:-3,a:0},
   {type:'sign',x:0,z:10,a:0},
   {type:'lantern',x:-3,z:0,a:0}
  ],
  paths:[[0,-4,0,26,1.2],[-4,2,5,6,1.0]],
  beasts:[],
  finds:[
   {id:'level-book',x:-5,z:3,y:.8,label:'Read the oilskin bench-mark table',text:'Pinned beside a water-level table sits a spare bottle of waterproof black ink and two silver coins tucked under the brass paperweight.',give:{gold:2,ink:1}}
  ],
  people:[
   {id:'percival',name:'Percival Finch',sex:'m',age:31,role:'hydrographer',
    looks:'mud-caked rubber hip boots, brass plumb-line in his coat, neat wire spectacles',temper:'prim',
    day:[[6,'tripod','reads marsh water gauges'],[11,'tent','logs elevation tables'],[15,'canoe','sounds shallow bays'],[19,'fire','dries his wool socks'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Six-forty-three point four feet above sea level! Clara laughs at decimals till spring floods her cellar.','Don’t jar the tripod leg! Took Denis twenty minutes driving three birch pegs into clay under this peat.','Left my dry wool socks on Clara’s porch across the bay and regretted it through every reed bed since Monday.'],
     again:['Barometric pressure dropped two-tenths since sunrise. Expect a stiff chop off Cache Bay by four.','If you row east toward the herbarium camp, tell Dr. Holloway our bench-mark post is ready for her marsh map.'],
     evening:['Drying two pairs of wet socks on green alder sticks while Denis burns the bacon. Science in northern Ontario.'],
     rain:['Measuring rain-rise in a downpour is wonderfully accurate and thoroughly miserable.'],
     winter:['Ice-level readings are far tidier; the lake actually holds still for ten seconds.'],
     known:['Good steady footsteps! You walked clear round my tripod without bumping a single brass thumbscrew.'],
     trouble:['Good heavens, put that away! Those are Dominion instruments!','Denis! Grab an oar!'],
     about:['Major Reid south of the bay thinks hydrography is easy because water is flat. Let him try levelling through six-foot cattails in a crosswind.','Denis Caron knows every hidden mudbar from Lavigne to Lamp by the tilt of the reeds.']
    }},
   {id:'denis',name:'Denis Caron',sex:'m',age:27,role:'rodman',
    looks:'rolled wool trousers, red-and-white stadia rod, perpetual easy grin',temper:'cheerful',
    day:[[6,'canoe','paddles soundings'],[10,'tripod','holds stadia rod in marsh'],[15,'fire','fries pickerel'],[19,'tent','patches rubber boots'],[22,'home']],
    home:'tent',
    lines:{
     hello:['My job is standing waist-deep in marsh holding a striped pole while Percival yells from dry ground. Maudit Percival.','Fresh pickerel sizzling in the pan if you want a bite before heading along the Lavigne shore.','Mind the soft peat thirty yards east of our canoe; looks like grass right until it swallows your boot whole.'],
     again:['Still dry above the ankles? You beat my weekly record already.','Saw a great blue heron stand beside my striped pole for ten minutes yesterday thinking it was his taller cousin.'],
     evening:['Pickerel bones in the fire, boots steaming by the coals. Beats clerking in Ottawa.'],
     rain:['When you spend all morning wet to the ribs, rain is just free rinsing.'],
     winter:['I trap muskrat along this exact reed line once the snow locks the swamp solid.'],
     known:['Always happy to share a warm fire and a clean bearing across the bay!'],
     trouble:['Drop your iron, stranger, or fourteen feet of maple stadia-rod will measure your ribs!','Back off the camp!'],
     about:['Clovis Verret up the road lets us dry our linen notebooks beside his mill chimney whenever we get swamped.','Percival acts stiff until you hand him a frying pan of fried perch, then he talks faster than a fairground barker.']
    }}
  ]},

 {id:'birch-painters',size:'camp',kind:'Painters’ island camp',on:'island',
  name:'The Birch-Bark Painters',x:-20920,z:385,yaw:3.14,r:15,
  text:'Two wooden sketching easels face the white-pine horizon on a sheltered West Bay island, beside a bright canvas tent surrounded by empty sardine tins and turpentine-smelling rags.',
  buildings:[
   {id:'tent',type:'tent',x:0,z:-5,a:0,name:'Painters’ Canvas Tent',paint:0xdfd5be,seed:75,open:true}
  ],
  props:[
   {id:'easel1',type:'easel',x:-5,z:4,a:.3},
   {id:'easel2',type:'easel',x:5,z:4,a:-.3},
   {id:'canoe',type:'canoe',x:0,z:12,a:.2},
   {id:'fire',type:'fire',x:0,z:2,a:0},
   {type:'crates',x:-6,z:-2,a:0},
   {type:'crates',x:4,z:2,a:-.3},
   {type:'woodpile',x:-4,z:0,a:.4},
   {type:'table',x:5,z:-2,a:0},
   {type:'lantern',x:2,z:-2,a:0}
  ],
  paths:[[0,-5,0,15,1.2],[-5,4,5,4,1.0]],
  beasts:[],
  finds:[
   {id:'paint-box',x:5,z:-2,y:.8,label:'Inspect the tin watercolour box',text:'Beside half-squeezed tubes of Prussian blue sits a tiny folded sketch of West Reach in rain and three silver coins left for the grocery skiff.',give:{gold:3,ink:1}}
  ],
  people:[
   {id:'evelyn',name:'Evelyn Halstead',sex:'f',age:33,role:'landscape painter',
    looks:'cobalt paint streak across her cheekbone, broad linen smock, bundle of sable brushes',temper:'absorbed',
    day:[[6,'easel1','paints sunrise light'],[11,'fire','heats tinned sardines'],[14,'easel1','studies wind on white pines'],[19,'tent','cleans brushes in turpentine'],[22,'home']],
    home:'tent',
    trade:{sells:{ink:3,cloth:5},buys:{food:3,bannock:3,berries:3,oatcakes:4}},
    lines:{
     hello:['Freeze! Wind just bent that red pine into a copper cloud and I’ve forty seconds before the light dies!','Toronto critics think the north is flat green mud. Wait till they see West Bay granite after a west squall.','Walter forgot flour and packed forty-two tins of Norwegian sardines. Bring fresh bannock and I pay city rates.'],
     again:['Mind the wet canvases propped on the spruce trunk; a red squirrel already left cobalt paw-prints across my sky.','The blue past Pike’s Narrows is nothing like the blue off Cairnmarket. Nobody believes me till they row both.'],
     evening:['Gold water, violet islands, and twenty mosquitoes dying heroically inside my yellow ochre.'],
     rain:['Rain turns the pine needles dark iron-green and makes the wet granite shine like silver plate. I paint under an oilskin umbrella!'],
     winter:['We are staying until the first October frost turns the maples scarlet, then catching the last steamer before our oil paint turns to lard.'],
     known:['Fresh camp bread! You have rescued two artists from turning permanently into salted herring.'],
     trouble:['Good lord, do not slash the canvases! Take the sardine tins instead!','Walter! Fetch the canoe paddle!'],
     about:['Harriet Vance at the survey base calls our work romantic nonsense, yet she borrowed half my cobalt tube last week.','Émilie Beaudoin sold us maple sugar cakes that kept us painting three hours past lunch.']
    }},
   {id:'walter',name:'Walter Broom',sex:'m',age:36,role:'landscape painter',
    looks:'wire spectacles perched low, stained tweed waistcoat, sardine key on a string',temper:'dreamy',
    day:[[7,'easel2','sketches charcoal clouds'],[11,[-2.6,10.5],'watches loons'],[14,'easel2','paints lake chop'],[19,'fire','opens another sardine tin'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Sardines are compact, waterproof, and require zero culinary philosophy! Evelyn simply lacks maritime discipline.','Look at the shadow under that cedar ledge. Not black at all, pure deep indigo mixed with burnt sienna.','Our canoe leaks a tablespoon every ten minutes, which keeps our crossings brisk and purposeful.'],
     again:['Have you noticed how West Bay changes colour three times between breakfast and noon?','Watch where you set your boots; I left my palette flat on that mossy ledge to dry.'],
     evening:['Nothing beats watching the lamps blink awake across the water at West Reach while the kettle hums.'],
     rain:['I painted three sketches inside the tent doorway this morning. Mostly wet boots and steam.'],
     winter:['If we stay till snow flies, I shall finally figure out how to paint white snow without using white paint.'],
     known:['Bless you for real provisions! Evelyn actually stopped glaring at my sardine pyramid!'],
     trouble:['I say! Put that ghastly thing away! We are harmless painters!','Stay clear of the easels!'],
     about:['Jamie McRae at the ferry landing rowed past twice offering to tow our leaky canoe for a quarter. Polite boy.','A strange fellow in a dark skiff slipped past our cove at two in the morning with two heavy oak barrels. Made a marvellous silhouette.']
    }}
  ]},

 {id:'pine-shanty',size:'camp',kind:'Logging camp',on:'bush',
  name:'White-Pine Shanty Gang',x:-22600,z:-10600,yaw:-2.94,r:18,
  text:'Five shantymen work a virgin white-pine stand north-west of Cache Bay, camped beside a bark-roofed lean-to and a wide canvas bunk tent around a cast-iron pea-soup kettle.',
  buildings:[
   {id:'bigtent',type:'bigtent',x:-6,z:-6,a:.2,name:'Shanty Bunk Tent',paint:0xc8bea6,seed:76,open:true},
   {id:'leanto',type:'leanto',x:8,z:-4,a:-.4,name:'Cook & Tool Lean-To',paint:0x66513c,seed:77,open:true}
  ],
  props:[
   {id:'fire',type:'fire',x:2,z:3,a:0},
   {id:'kettle',type:'kettle',x:2,z:5,a:0},
   {id:'skid',type:'woodpile',x:-8,z:6,a:.3},
   {id:'sledge',type:'sledge',x:8,z:6,a:-.4},
   {id:'sawhorse',type:'sawhorse',x:-2,z:10,a:.1},
   {id:'grindstone',type:'grindstone',x:6,z:1,a:0},
   {type:'crates',x:4,z:9,a:-.2},
   {type:'bench',x:4,z:2,a:-.6},
   {type:'barrels',x:10,z:-8,a:0},
   {type:'lantern',x:0,z:-1,a:0},
   {type:'lantern',x:-5,z:7,a:0}
  ],
  paths:[[0,-6,0,22,2.4],[-6,6,8,6,1.4]],
  beasts:[{kind:'horse',x:-12,z:-2,n:2}],
  finds:[
   {id:'shanty-wedge',x:-8,z:6,y:.8,label:'Check the notched white-pine skid',text:'Driven half into a butt-log sits a clean forged iron splitting wedge and a tin tobacco box holding three coins.',give:{gold:3,wedge:1,wood:3}}
  ],
  people:[
   {id:'alphonse',name:'Alphonse Royer',sex:'m',age:48,role:'shanty foreman',days:[34,25],
    looks:'red-checked mackinaw shirt, massive forearms, pine pitch on his thumb',temper:'booming',
    day:[[5,[-6,6],'marks felling cuts'],[10,'sawhorse','checks crosscut teeth'],[15,[-6,6],'tallies white pine'],[19,[0,3],'eats pea soup'],[22,'home']],
    home:'bigtent',
    trade:{sells:{wood:2,maple:6,wedge:4},buys:{peasoup:4,bannock:3,salve:5}},
    lines:{
     hello:['Forty-inch clear white pine, straight as a steeple! Callum pays double, and Jean-Luc, câlisse, he still docks me for the bark!','Grab a tin plate if you’re hungry, just mind shanty law: shut your mouth at the kettle while the boys eat!','Watch the widow-makers up in the crowns when the north wind starts howling, ostie!'],
     again:['Good legs on you coming this deep off the north road, mon homme! Most folks never leave the wagon ruts.','Need split pine or dry hard maple? Take what your pack holds, ça me fait plaisir.'],
     evening:['Wet wool socks ten deep over the fire-pole and four languages snoring under one canvas roof, ciboire.'],
     rain:['Rain keeps the bush safe from fire, sure, but she softens the skid trail till the horses swear in French.'],
     winter:['Wait till December when it makes cold and we ice the haul-road; two horses pull twelve tons straight to the Sturgeon!'],
     known:['Solid bush traveller. Any time you pass our hollow, there is a clean ladle waiting.'],
     trouble:['Five shantymen with sharp crosscuts and double-bits, tabarnac! Rethink your afternoon!','Get off our skidway, crisse!'],
     about:['Mikko Laine can drop a hundred-foot pine straight onto a tin cup driven in the moss. Never misses by two inches.','Those cousins at the sugar bush south-east of here bring us fresh maple cakes every April.']
    }},
   {id:'mikko',name:'Mikko Laine',sex:'m',age:36,role:'feller',
    looks:'razor-honed double-bit axe, wool cap pulled low, calm steady blue eyes',temper:'laconic',
    day:[[5,[-9,7],'notches big pine'],[11,'grindstone','hones axe edge'],[14,[-9,7],'bucks crown limbs'],[19,[2,1.2],'whittles birch spoon'],[22,'home']],
    home:'bigtent',
    lines:{
     hello:['Read the lean, read the wind, cut the notch clean. A tree falls where you tell it, never where it argues.','A dull axe tires twice and slips thrice. Ten minutes on the wet stone saves a hospital trip to Sturgeon Falls.','Stand uphill when a big pine starts talking. Never downhill.'],
     again:['Good blade today. Pine splits sweet in cool air.','Spotted a pair of wolves crossing the beaver ditch west of here before sunrise.'],
     evening:['Quiet fire, warm wool, clean edge wrapped in oiled burlap.'],
     rain:['Wet hickory handles turn slippery unless you rub a pinch of dry spruce gum across the grip.'],
     winter:['Frost makes timber ring like glass. Best felling weather on earth.'],
     known:['You walk quiet in timber. Good habit.'],
     trouble:['Move away from the camp.','Put that steel down.'],
     about:['Toivo Koskinen down at Boompoint files our six-foot crosscuts better than any factory in Hamilton.','Hughie pulls the far end of my crosscut smooth and never rides the blade.']
    }},
   {id:'pat',name:'Pat Kelly',sex:'m',age:43,role:'camp teamster',
    looks:'mud-streaked leather leggings, coil of skidding chain, crooked grin',temper:'wry',
    day:[[6,'bigtent','harnesses the greys'],[10,[-6.5,6.5],'hauls butt-logs'],[15,'sledge','mends runner bolts'],[19,[4.2,3],'tells loud jokes'],[22,'home']],
    home:'bigtent',
    lines:{
     hello:['My greys haul five-ton pine butts through mud that stalls engines, just for clean oats and polite talk.','Never stand inside the bight of a tight skidding chain unless you want to learn flying without Hobb’s balloon.','Alphonse yells louder than the saw, then slips extra sugar lumps to my team when he thinks nobody is looking.'],
     again:['Still intact? Good, the mudhole west of our trail claimed two boots last Thursday.','Mind the loose iron bolt on the sledge runner; I am hammering a fresh key into it after tea.'],
     evening:['Horses rubbed down with dry straw, chains hung clear of frost. My work ends an hour after the fellers.'],
     rain:['Wet clay turns a skidway into soap. Great fun if you enjoy watching logs slide sideways.'],
     winter:['Snow season is teamster heaven once the water-tank freezes the ruts into blue glass.'],
     known:['Always glad to see a traveller who knows better than to walk behind a working mare.'],
     trouble:['Drop that or my boys will skid you straight back to Lamp!','Move along, quick!'],
     about:['Marcel Lefebvre down at Boompoint runs the only team on the north shore that can match my greys.','Léo Girard makes pea soup thick enough to caulk a barge.']
    }},
   {id:'leo',name:'Léo Girard',sex:'m',age:24,role:'shanty cookee',
    looks:'flour-dusted apron over plaid flannel, tin horn, soot smear on his nose',temper:'eager',
    day:[[4,'fire','lights breakfast blaze'],[8,'kettle','simmers pea soup'],[13,'leanto','bakes sourdough bannock'],[17,'kettle','blows supper horn'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Four AM I break ice, eight AM I stir forty pounds of peas, and heavy bread gets five giant men staring silent!','Take a warm biscuit off the Dutch oven lid before Hughie wakes up from his break and inhales all six.','Mother in Verner taught me to drop a spruce tip in the kettle when salt pork gets tired. Works every time.'],
     again:['Smell that crust? Not a single burnt bottom all week!','If you pass Rivière-aux-Joncs, tell Solange I need two sacks of raisins before Christmas.'],
     evening:['Dishwater dumped far downwind so bears visit the creek instead of my pantry barrel.'],
     rain:['Keeping dry birch under the lean-to tarp is the whole secret to peaceful logging camps.'],
     winter:['Frozen potatoes bounce like cannonballs till you thaw them slow in cold water.'],
     known:['You actually praised my sourdough! Alphonse only grunts twice when it is good!'],
     trouble:['Whoa! Put that away! Alphonse! Mikko!','Leave my stove alone!'],
     about:['Bridget Muldoon at Boompoint showed me how to keep a sourdough starter alive at twenty below.','Hughie plays the Jew’s harp every Saturday night until Pat throws a dry boot at him.']
    }},
   {id:'hughie',name:'Hughie MacKinnon',sex:'m',age:32,role:'sawyer',
    looks:'broad shoulders, six-foot crosscut over his back, missing one front tooth',temper:'cheerful',
    day:[[6,'sawhorse','sets raker teeth'],[10,[-9.5,6.5],'pulls crosscut with Mikko'],[15,[-8,8.5],'wedges kerf cuts'],[19,[2,6.5],'plays Jew’s harp'],[22,'home']],
    home:'bigtent',
    lines:{
     hello:['Never push a two-man crosscut! Pull smooth when your partner yields, or Mikko glares hard enough to freeze soup!','We bucked eighteen big sticks before noon and barely broke a sweat. Course, Léo’s pea soup helped.','Lost my front tooth to a snapped maple branch in ninety-one, which left a neat notch for whistling.'],
     again:['Hands steady today? Ever pulled a misery-whip through a forty-inch white pine?','There is an old abandoned beaver ditch half a mile west of us where a trapper dropped his tin box.'],
     evening:['Two tunes on the Jew’s harp after supper and everybody forgets their sore backs.'],
     rain:['Pitch on the saw blade cleans right off with a rag dipped in kerosene.'],
     winter:['Cold air keeps you pulling brisk just to stay warm in your wool vest.'],
     known:['Good company by a bush fire! Stay for a tune if your boots need drying.'],
     trouble:['Five big fellers against one? Bad arithmetic, friend!','Drop it now!'],
     about:['Alphonse can spot rot inside a standing tree just by rapping the bark with his axe-poll.','Pat talks to his grey mares cleaner than he talks to the parish priest.']
    }}
  ]},

 {id:'railway-navvies',size:'camp',kind:'Railway navvy camp',on:'road',
  name:'Grade-Zero Railway Navvies',x:-14580,z:-12480,yaw:.56,r:18,
  text:'Two weathered canvas gang-tents sit beside stacked cedar railway ties and iron spike-kegs along the north road, where four Italian and Irish track-layers wait out a delayed wage-car.',
  buildings:[
   {id:'tent1',type:'tent',x:-6,z:-5,a:.2,name:'Foreman’s Tent',paint:0xcbc1ab,seed:78,open:true},
   {id:'tent2',type:'tent',x:7,z:-4,a:-.3,name:'Crew Tent',paint:0xc2b8a3,seed:79,open:true}
  ],
  props:[
   {id:'fire',type:'fire',x:0,z:3,a:0},
   {id:'ties',type:'woodpile',x:-8,z:6,a:.1},
   {type:'crates',x:7,z:5,a:-.2},
   {type:'barrels',x:9,z:1,a:0},
   {type:'cart',x:-10,z:-2,a:.4},
   {type:'kettle',x:1,z:4,a:0},
   {type:'sign',x:4,z:12,a:0},
   {type:'lantern',x:-2,z:1,a:0}
  ],
  paths:[[0,-4,0,34,1.4],[-6,5,7,5,1.1]],
  beasts:[],
  finds:[
   {id:'spike-keg',x:7,z:5,y:.7,label:'Check the open iron spike-keg',text:'Beneath a burlap sack of wrought track spikes sit two steel billets and a folded union handbill from Sudbury.',give:{bar:2,wedge:1}}
  ],
  people:[
   {id:'lorenzo',name:'Lorenzo De Luca',sex:'m',age:40,role:'gang foreman',
    looks:'heavy black wool vest, brass pocket-watch, sledgehammer calluses on both thumbs',temper:'fierce',
    day:[[6,[-6,4],'counts cedar ties'],[10,[-1.5,2],'writes wage tallies'],[15,[-6,4],'checks spike kegs'],[19,'tent1','cooks polenta'],[22,'home']],
    home:'tent1',
    trade:{sells:{bar:5,wedge:4,tools:7,wood:2},buys:{food:3,peasoup:4,tourtiere:6}},
    lines:{
     hello:['Three weeks laying ties in muskeg, and the contractor claims our payroll vanished! Four hundred bucks stolen.','My pal Tomaso hammers boilers at Boompoint for Friday pay. Once we collect here, I buy land and plant garlic.','Sit on a dry cedar tie if your feet ache. Just watch the tar; sun melts it soft by noon.'],
     again:['News from the south shore? Heard a city newspaperman bolted into the cedar swamp with a crooked ledger.','We still have spare iron wedges and steel billets if you need honest metal.'],
     evening:['Polenta bubbling in the black pot and Sean singing loud enough to wake the frogs in Cache Bay.'],
     rain:['Rain washes the ballast clean and turns our ditch into a canal. Still beats laying rail in a blizzard.'],
     winter:['Frozen ballast breaks pick-handles like dry matchsticks. We switch to cutting cedar ties in the bush.'],
     known:['That bribery ledger proved every cent skimmed off our crew! The inspector paid us full silver this morning!'],
     trouble:['Four track-layers with twelve-pound spiking sledges! Think carefully!','Get off our camp!'],
     about:['Dario Conti is cousin to Matteo down at the Dominion Survey. Both of them measure twice and eat thrice.','Sean Gallagher can drive a six-inch iron spike flush in three swings without bruising the tie.']
    }},
   {id:'marco',name:'Marco Ferri',sex:'m',age:28,role:'spiker',
    looks:'rolled linen shirt, red kerchief, iron track-gauge across his knees',temper:'lively',
    day:[[6,[-4,5],'sorts tie plates'],[10,'ties','sets rail gauges'],[15,'fire','roasts salted meat'],[19,[3,-2],'plays accordion notes'],[22,'home']],
    home:'tent2',
    lines:{
     hello:['Four feet eight and a half inches inside gauge! One eighth wide and the engine steps off into the blueberries.','Lorenzo’s right on wages: my boots have no soles and Rivière-aux-Joncs wants silver, not paper promises.','Try lifting one soaked tamarack tie onto your shoulder before you say track work is simple!'],
     again:['Sun is warm on the grade today. Makes the cedar smell like a carpenter’s shop.','If you see Évariste the fiddler up the road, tell him I remembered the second half of that tarantella!'],
     evening:['My hands ring from the sledge till seven o’clock, then quiet down over hot cornmeal.'],
     rain:['Wet iron rails throw sparks sideways when a hammer glances. Keep your shins clear.'],
     winter:['Nothing colder than gripping a steel crowbar at dawn in January.'],
     known:['Back wages paid to the penny! Tonight we buy tourtière for the whole tent at Honoré’s inn!'],
     trouble:['Hey! Put that down before we spike your boots to a cedar tie!','Lorenzo!'],
     about:['Sean claims an Irishman can out-swing any Italian, then shares his last dry wool socks when mine tear. Good man.','Dario writes letters home to Naples every Sunday by lantern light.']
    }},
   {id:'sean',name:'Sean Gallagher',sex:'m',age:35,role:'spiker',
    looks:'thick forearms, battered clay pipe, faded wool braces',temper:'boisterous',
    day:[[6,[-7,6],'swings spiking maul'],[11,[1.8,2],'boils black tea'],[14,[-7,6],'levers tie stacks'],[19,'fire','sings ballads'],[22,'home']],
    home:'tent2',
    lines:{
     hello:['Three blows sink a spike straight through tamarack! Marco takes four when he’s hungry, though he denies it!','They told us north of Nipissing was flat gravel. Turned out to be moss on bottomless soup and granite walls.','Grab a mug of tea! Strong enough to peel paint off a steamboat.'],
     again:['Road south to Lamp is dry past the milestone, though the culvert shakes if you cross fast.','Seen that crooked paymaster? Tell him Sean Gallagher’s holding a clean maul-handle with his name on it.'],
     evening:['A song, a pipe, and four tired backs leaning against dry cedar ties.'],
     rain:['Rain washes the dust out of your beard and fills your tea mug for free.'],
     winter:['Give me minus ten over blackfly June any day of the calendar!'],
     known:['Silver in our pockets and the crooked boss hauled before the magistrate! Raise a mug to you!'],
     trouble:['Picking a scrap with a railway spiker? Brave and foolish!','Step off the grade!'],
     about:['Bridget Muldoon down at Boompoint is from the next county in Ireland. Sends us a loaf of soda bannock whenever a cart passes.','Lorenzo never pockets a penny of his gang’s pay. Rare foreman.']
    }},
   {id:'dario',name:'Dario Conti',sex:'m',age:25,role:'grader',
    looks:'chalk-marked cap, neatly folded letter paper in his vest, steady dark eyes',temper:'thoughtful',
    day:[[6,[-3,6],'levels tie beds'],[11,'tent1','checks grade stakes'],[15,[-3,6],'packs gravel ballast'],[19,'tent2','writes letters home'],[22,'home']],
    home:'tent2',
    lines:{
     hello:['Cousin Matteo runs brass chains for Major Reid across the bay. He draws neat lines; I shovel rock under them.','Graded two miles past the marsh without losing one bank to spring melt. Good stone under rail lasts a century.','If you are passing Rivière-aux-Joncs, drop a penny stamp by the store for my mother’s letter?'],
     again:['Still travelling between the two shores? You see more of Nipissing in a week than we see in a season.','Watch the loose stack of iron fishplates beside the cart; they bite ankles.'],
     evening:['Writing home by candle flame while the others argue over cards. Keeps Italy close.'],
     rain:['Gravel packs tighter in rain if you tamp it quick before the clay rises underneath.'],
     winter:['When frost locks the ballast we head south to the rail yards or cut ties till spring.'],
     known:['Thank you for bringing us that ledger! I sent half my back wages home to my sister this afternoon.'],
     trouble:['Keep your weapon away from our tents!','Step back!'],
     about:['Lorenzo reads contracts better than the engineers, which is why the contractor tried to hide our sheet.','Marco learns every French tune he hears off the passing hay-wagons.']
    }}
  ]},

 {id:'upturned-skiff',size:'camp',kind:'Night fishermen’s camp',on:'island',
  name:'Upturned-Skiff Fishermen',x:-18145,z:-3530,yaw:5.5,r:15,
  text:'An eighteen-foot cedar skiff lies propped hull-up on forked poles beside a low spruce lean-to on a rocky island south of Cairnmarket, hiding salt kegs and tarred night-lines from passing steamers.',
  buildings:[
   {id:'leanto',type:'leanto',x:-4,z:-4,a:.3,name:'Driftwood Shelter',paint:0x5f5344,seed:80,open:true}
  ],
  props:[
   {id:'skiff',type:'rowboat',x:4,z:2,a:-.4},
   {id:'kegs',type:'barrels',x:-2,z:2,a:0},
   {type:'nets',x:5,z:-4,a:.3},
   {id:'fire',type:'fire',x:0,z:5,a:0},
   {type:'lantern',x:2,z:1,a:0},
   {type:'woodpile',x:-6,z:2,a:1.1}
  ],
  paths:[[0,-4,0,26,1.2],[-4,2,5,2,1.0]],
  beasts:[],
  finds:[
   {id:'night-line',x:5,z:-4,y:.6,label:'Check the tarred sturgeon night-line',text:'Coiled under dry spruce boughs sits a bundle of heavy brass hooks and two smoked whitefish wrapped in oilcloth.',give:{fish:3,whitefish:2}}
  ],
  people:[
   {id:'josaphat',name:'Josaphat Leblanc',sex:'m',age:39,role:'night fisherman',
    looks:'slick oilskin coat, darting eyes, Boompoint tarred twine knotted round his wrist',temper:'evasive',
    day:[[6,'skiff','caulks dark hull planks'],[11,'leanto','sleeps through noon'],[16,[-4,5],'checks salt barrels'],[20,[-1.5,3],'preps night lanterns'],[22,'home']],
    home:'leanto',
    lines:{
     hello:['Easy! Just two boatmen drying nets out of steamer wake. Nothing under that hull but damp cedar and salt!','Try living off forty yards of net while Cairnmarket merchants squeeze till the bank owns your skiff.','Keep your lantern shaded if you row past our rock after dusk; bright light spooks the big bottom-feeders.'],
     again:['Back on our shingle? Look, we are only fishing pickerel for our own skillet today, swear on my rudder.','Billy talks too loud when he gets nervous. Pay him no mind.'],
     evening:['Best hours on West Bay start when the town docks go dark and the wind lies flat.'],
     rain:['Turned-up skiff keeps two men dry through any squall, provided you remember to plug the garboard drain!'],
     winter:['Ice fishing is honest and cold. Nobody checks your mesh size in a snowstorm.'],
     known:['I’m keeping clean and salting honest nets since we settled with Desjardins. No more midnight borrowing for me.'],
     trouble:['Whoa! Put that away! We are fishermen, not highwaymen!','Billy, push off the boat!'],
     about:['Captain Angus over on Gander Island watches every channel with that brass spyglass like he owns the whole lake.','Léopold Desjardins has oak kegs worth more than my entire skiff.']
    }},
   {id:'billy',name:'Billy Crouse',sex:'m',age:26,role:'net hand',
    looks:'knitted toque pulled over his ears, nervous twitch, fish scales on his knuckles',temper:'jumpy',
    day:[[6,'fire','boils bitter coffee'],[11,'skiff','patches hull seams'],[15,[-6,4],'baits set-lines'],[19,[1.8,3],'watches for patrol boats'],[22,'home']],
    home:'leanto',
    lines:{
     hello:['Whoa, not the fishery warden from Lamp, are you? Good! Those oak kegs behind the spruce are strictly turnips!','Josaphat swore nobody saw our skiff pass Gander Island before dawn. I told him Angus Drummond never sleeps!','Never haul a live eighty-pound sturgeon across your lap in a narrow skiff unless you enjoy bruised ribs.'],
     again:['Still clear out toward Cairnmarket? Every steamer smoke-plume makes my stomach jump.','Coffee is burnt as usual, take a cup if your hands are cold.'],
     evening:['Dusk makes every cedar snag look like a constable’s launch. My nerves are shot.'],
     rain:['Sleeping under an upside-down boat smells like wet cedar and last Tuesday’s pike.'],
     winter:['I am getting an honest logging job next December. At least pine trees do not call the magistrate.'],
     known:['Honestly, working straight for Desjardins beats jumping every time a loon laughs in the dark!'],
     trouble:['I didn’t steal nothing! Josaphat planned the whole thing!','Don’t hit me!'],
     about:['Marguerite Desjardins knows every knot I tie, which is terrifying.','Those painters south of us waved while we slipped past at dawn. Thank heaven they only cared about the clouds.']
    }}
  ]},

 {id:'deschamps-wagon',size:'camp',kind:'Family on the move',on:'road',
  name:'The Deschamps Wagon',x:-17380,z:2680,yaw:.06,r:16,
  text:'A heavy Quebec settler’s wagon sits jacked up beside the Thornweir road beneath a rigged canvas awning, loaded with apple saplings, kitchen kettles, and a shrouded parlour pump-organ.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Wagon Awning',paint:0xd8cfb8,seed:81,open:true}
  ],
  props:[
   {id:'wagon',type:'cart',x:4,z:-2,a:-.2},
   {id:'organ',type:'piano',x:4,z:-5,a:0},
   {id:'fire',type:'fire',x:0,z:4,a:0},
   {type:'kettle',x:1,z:4,a:0},
   {type:'bench',x:3,z:5,a:-.5},
   {type:'woodpile',x:-5,z:7,a:.3},
   {id:'crates',type:'crates',x:-6,z:3,a:.3},
   {id:'washing',type:'washing',x:-8,z:-1,a:.5},
   {type:'sign',x:-4,z:10,a:0},
   {type:'lantern',x:2,z:1,a:0}
  ],
  paths:[[0,-4,0,35,1.4],[-5,3,5,3,1.1]],
  beasts:[{kind:'horse',x:8,z:-6,n:2}],
  finds:[
   {id:'sapling-crate',x:-6,z:3,y:.7,label:'Check the wet burlap apple-sapling crate',text:'Packed in damp moss beside the grafted apple twigs sit two fresh loaves of travel bannock and a jar of birch-bark salve.',give:{bannock:2,salve:1}}
  ],
  people:[
   {id:'ovila',name:'Ovila Deschamps',sex:'m',age:44,role:'homesteader',
    looks:'grease-stained cuffs, cracked oak singletree under his arm, weary stubborn smile',temper:'steady',
    day:[[6,'wagon','carves replacement singletree'],[11,[-1.8,4.5],'eats travel stew'],[14,[3,0],'checks mare shoes'],[19,[-1.8,4],'reads land-grant map'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Three hundred miles from Quebec without cracking a teacup, and one crisse de root snaps my singletree in two!','Yes, that’s my wife’s parlour pump-organ under canvas. She’ll cross Ontario in mud, never without music.','Three rough men lugging a mahogany instrument box bolted past our fire yesterday toward the south-east ravine.'],
     again:['Paddy Flynn at the bark yard lent me an iron bolt. Two hours shaping ash and we roll west at dawn.','Keep an eye on the culvert east of here; loose plank spooked my near mare.'],
     evening:['Not a bad roadside parlour once Berthe gets the soup kettle singing and the stars open up.'],
     rain:['Tarp over the pump-organ first, tarp over the apple saplings second, tarp over Ovila third. Family order of priority.'],
     winter:['We will have our log walls chinked and our chimney drawing well before November snow hits the west arm.'],
     known:['Glad Major Reid got his brass box back! Those ravine rats had mean eyes.'],
     trouble:['Step away from my family and my wagon! I have a double-barrel behind the seat!','Berthe, take the children inside!'],
     about:['Théophile Gagnon up north warned me about the roots on this road; wish I had listened two miles sooner.','Major Reid’s chainman Matteo stopped to help us lift the wheel before those highwaymen jumped him.']
    }},
   {id:'berthe',name:'Berthe Deschamps',sex:'f',age:41,role:'homesteader',
    looks:'neat dark shawl, wooden soup spoon, protective eye on her organ tarp',temper:'resolute',
    day:[[6,[-1.5,4],'simmers pea soup'],[10,'organ','checks oilcloth ties'],[14,'washing','hangs linen shirts'],[18,[2.5,5],'feeds the family'],[21,'home']],
    home:'tent',
    trade:{sells:{peasoup:3,bannock:2},buys:{wood:2,oil:4,berries:2}},
    lines:{
     hello:['Neighbours called me mad hauling a walnut organ and twelve apple saplings west. Wait till cider season!','Have a warm mug of soup while you rest your heels. A stopped wagon still keeps a hospitable fire.','Mind the damp burlap around those apple roots; Simone waters them twice a day like babies.'],
     again:['Ovila swears his new singletree beats the factory one. Men always say that right before the next hill.','Could you spare clean lamp oil if you pass a store? Our wick is running low.'],
     evening:['Once the children are tucked under the canvas, I lift one corner of the oilcloth and play one quiet hymn without waking the horses.'],
     rain:['Double waxed canvas over the walnut keys! Not one drop has touched my reeds since Montreal.'],
     winter:['A warm kitchen stove and our own roof will feel like heaven after three weeks of tent pegs.'],
     known:['Safe roads to you! Stop by our clearing past Thornweir next summer for fresh pie!'],
     trouble:['Do not dare step near my children! Ovila!','Get away from our camp!'],
     about:['Paddy Flynn was kind enough to bring us a spare iron pin and two turnips from the bush yard.','Aimé keeps trying to catch every chipmunk along the ditch to bring to our new farm.']
    }},
   {id:'simone',name:'Simone Deschamps',sex:'f',age:15,role:'eldest daughter',
    looks:'twin dark braids, watering pail in hand, curious steady eyes',temper:'practical',
    day:[[7,'crates','waters apple saplings'],[11,[2.2,4.5],'watches her brother'],[15,[5,-1],'polishes brass harness'],[19,'tent','reads primer by lantern'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Twelve Fameuse apple trees from our uncle’s orchard, not one leaf wilted! I water their moss every morning.','Papa says I am going to be the best wheelwright in Nipissing by the time we reach our lot.','Those three men who ran past yesterday dropped a brass compass screw by the ditch. Definitely on the run.'],
     again:['Aimé swears he saw a moose peering at the pump-organ at dawn. Mostly it was just our bay mare’s shadow.','Is Elmwatch really built right on a rocky cliff over the lake?'],
     evening:['Listening to loons from the roadside is strange and lovely. We never heard birds like that back home.'],
     rain:['Rain saves me hauling two buckets up from the spring for the saplings.'],
     winter:['Maman promised we can set up the pump-organ the very first evening our cabin floor is nailed down.'],
     known:['Papa says you caught the thieves who stole the surveyor’s brass box! Did you get to look through the lens?'],
     trouble:['Papa! Maman! Someone has a weapon!','Stay back!'],
     about:['Maman will not let Aimé climb onto the wagon box after he loosened the rope on the clock crate.','Matteo the survey man gave me a piece of red survey chalk to draw maps on flat stones.']
    }},
   {id:'aime',name:'Aimé Deschamps',sex:'m',age:9,role:'youngest son',
    looks:'missing two front teeth, pocket bulging with shiny pebbles, oversized cap',temper:'mischievous',
    day:[[7,[1.5,5],'pokes embers with a stick'],[11,'crates','hunts chipmunks'],[15,[5,-3],'hands Ovila pegs'],[19,'tent','listens to stories'],[21,'home']],
    home:'tent',
    lines:{
     hello:['Counted forty-seven chipmunks, six turtles, and ONE giant snapper since the river! Wanna see my lucky rock?','Papa won’t let me ride the pump-organ like a boat, even though it has pedals just like a skiff!','Wait till we get to our new woods. I am building a fort twice as tall as Simone’s apple trees!'],
     again:['Look! I found a frog with gold stripes right under the wheel hub!','Do bears really eat smoked fish straight off the racks?'],
     evening:['Stars are bigger out here than over Montreal. Simone says it is because there are no chimneys blocking them.'],
     rain:['Best puddles on the whole road are right beside our wagon! Maman made me take my boots off first though.'],
     winter:['I want snowshoes the minute frost comes so I can outrun Simone to the spring!'],
     known:['Whoa, you chased off real bandits in the ravine! Can I have a souvenir button?'],
     trouble:['Maman!!','Leave my horse alone!'],
     about:['Paddy’s mule Duchess stared right into my face and snorted my hat off! Best mule ever!','Simone thinks she is boss of the saplings just because she is fifteen.']
    }}
  ]},

 {id:'cedar-hider',size:'camp',kind:'Hidden bush camp',on:'bush',
  name:'The Man in the Cedar Swamp',x:-16540,z:6380,yaw:-1.42,r:15,
  text:'A low spruce-masked lean-to hides deep in the south-central cedar swamp, surrounded by ink-smudged proof sheets, a locked tin dispatch box, and a very jumpy newspaperman.',
  buildings:[
   {id:'leanto',type:'leanto',x:0,z:-4,a:0,name:'Camouflaged Lean-To',paint:0x4e5941,seed:82,open:true}
  ],
  props:[
   {id:'tinbox',type:'crates',x:-3,z:2,a:.2},
   {type:'table',x:4,z:0,a:-.3},
   {id:'fire',type:'fire',x:0,z:4,a:0},
   {type:'lantern',x:3,z:-1,a:0},
   {type:'woodpile',x:-6,z:-2,a:.8}
  ],
  paths:[[0,-4,0,12,1.0]],
  beasts:[],
  finds:[
   {id:'proof-sheet',x:4,z:0,y:.8,label:'Inspect the ink-smudged woodcut proof',text:'A freshly inked satirical broadsheet shows a fat Toronto railway senator eating wooden bridge pilings with a silver fork. Tucked under it are three coins and a bottle of printer’s ink.',give:{gold:3,ink:2}}
  ],
  people:[
   {id:'edgar',name:'Edgar P. Plum',sex:'m',age:35,role:'fugitive pamphleteer',
    looks:'ink-blackened fingertips, torn city frock coat, nervous darting spectacles',temper:'jumpy',
    day:[[6,'leanto','peeks through cedar boughs'],[10,'tinbox','guards bribery ledger'],[15,'fire','boils smokeless twigs'],[19,'leanto','carves satirical woodblocks'],[22,'home']],
    home:'leanto',
    lines:{
     hello:['Shhh! Keep your voice down! Working for Senator Vance-Harrow’s detectives, or just out feeding mosquitoes?','I drew one honest bridge cartoon and swiped the contractor’s bribery ledger. Now half Toronto wants my collar!','Only burn dead dry cedar twigs here. Green wood makes white smoke, and white smoke brings hired goons.'],
     again:['You stepped on three dry twigs coming in. Kindly step on moss next time; my heart is not built for bush warfare.','That tin box proves the contractor stole four hundred in navvy wages to bribe a Toronto bridge inspector.'],
     evening:['Owls sound alarmingly like whistle signals when you have a bounty on your spectacles.'],
     rain:['Rain is my dearest ally! Washes away boot-tracks and keeps Toronto detectives inside warm inns where they belong.'],
     winter:['If snow falls before this ledger reaches honest hands, I shall have to learn how to walk backwards on snowshoes.'],
     known:['Printed, delivered, and the senator’s goons recalled! I might leave this swamp before moss claims my coat!'],
     trouble:['Aha! Hired thugs! I knew it! Stay back, I am armed with printer’s ink and sheer desperation!','Do not touch the tin box!'],
     about:['Lorenzo De Luca up at the railway navvies’ camp would use that ledger to force back-pay for his whole crew.','Major Alistair Reid at the Dominion Survey pays a handsome Crown bounty for proof of crooked railway tenders, though the navvies might wait months for Ottawa to settle.']
    }}
  ],
  jobs:[
   {id:'cedar-hider.two-sides-of-the-ledger',giver:'edgar',title:'The Double-Entry Ledger',kind:'wager',
    offer:'Inside my tin box lies the railway contractor’s secret bribery ledger proving he pocketed his crew’s back wages and bribed a bridge inspector. I cannot walk out of this swamp without getting collared. Read the pages yourself, then decide whether to carry it north to Lorenzo’s cheated navvies or west to Major Reid for a Crown bounty.',
    ask:'Read Edgar’s stolen bribery ledger',
    steps:[
     {do:'find',at:'cedar-hider',x:-3,z:2,label:'Read the mud-stained bribery ledger',text:'Two columns side by side: four hundred dollars docked from Lorenzo De Luca’s Grade-Zero navvy gang as phantom tool fines, matched to the penny by a cash payment to a Toronto bridge inspector.',log:'Read the ledger: $400 stolen from the navvies and paid as a bridge bribe.'},
     {do:'choose',text:'Choose who receives the contractor’s secret bribery ledger.',
      options:[
       {say:'Carry the ledger north to Lorenzo De Luca so the navvies get their back wages',then:[
        {do:'carry',parcel:'the sealed railway bribery ledger',to:'railway-navvies.lorenzo',text:'“Madonna mia! Every stolen dollar in his own handwriting! The district inspector is at Lamp right now; we march straight there and collect every cent owed to my crew! Take this silver from our gratitude.”',log:'Delivered the ledger to Lorenzo De Luca; the navvies forced full back-pay.'}
       ],end:'navvies-paid'},
       {say:'Turn the ledger in to Major Alistair Reid at Dominion Survey for an official Crown bounty',then:[
        {do:'carry',parcel:'the sealed railway bribery ledger',to:'dominion-survey.alistair',text:'“Damning proof of fraudulent bridge estimates! Ottawa will revoke that contractor’s charter before Friday. Here is the Crown’s official informer’s bounty, well earned.”',log:'Turned the ledger over to Major Reid for the official Crown bounty.'}
       ],end:'crown-bounty'}
      ]}
    ],
    reward:{gold:28,ink:2,cordial:1},
    after:'Word reached the bark yard before sundown that the senator’s detectives packed their bags for Toronto! Next time you see me, I will be sitting in a clean shirt at Honoré’s inn.'}
  ]},

 {id:'cattail-hunters',size:'camp',kind:'Duck-hunters’ blind',on:'shore',
  name:'Cattail Duck-Hunters',x:-18560,z:-1540,yaw:6.02,r:16,
  text:'A waxed canvas hunting tent and a neat row of hand-carved cedar mallard decoys sit behind the reeds of a West Bay marsh point, run by a local guide with infinite patience for two Toronto sportsmen.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Sportsmen’s Tent',paint:0x7c8266,seed:83,open:true}
  ],
  props:[
   {id:'canoe',type:'canoe',x:5,z:10,a:-.3},
   {id:'fire',type:'fire',x:0,z:3,a:0},
   {id:'decoys',type:'crates',x:6,z:-2,a:.2},
   {type:'hides',x:-6,z:3,a:.4},
   {id:'table',type:'table',x:3,z:-4,a:0},
   {type:'lantern',x:-2,z:0,a:0}
  ],
  paths:[[0,-4,0,28,1.2],[-5,3,6,2,1.0]],
  beasts:[{kind:'dog',x:2,z:6,n:1}],
  finds:[
   {id:'decoy-box',x:6,z:-2,y:.7,label:'Check the carved mallard decoy box',text:'Tucked between painted cedar ducks sit twelve brass shotgun shells and a silver pocket flask of juniper cordial.',give:{shot:10,cordial:1}}
  ],
  people:[
   {id:'moise',name:'Moïse Cloutier',sex:'m',age:47,role:'marsh guide',
    looks:'weathered canvas hat stuck with duck feathers, cedar duck-call on rawhide, dry wink',temper:'wry',
    day:[[5,[-2,8],'sets cedar decoys'],[10,'fire','plucks mallards'],[15,'decoys','touches up decoy paint'],[19,[-1.5,2],'roasts marsh duck'],[22,'home']],
    home:'tent',
    trade:{sells:{meat:3,roast:4,shot:3,powder:4},buys:{berries:2,cordial:5}},
    lines:{
     hello:['Mr. Graves brought three tweed suits and a horn like a crushed accordion, câlisse! We shot six ducks out of pity.','Stay low past the sedges at dawn and the blue-winged teal swing right over this point like clockwork, mon ami.','My dog Beau swims through October slush and still refuses to fetch Bernard’s dropped monocle. Smart dog, eh.'],
     again:['Quiet paddle on you! Come eat roast duck once my two London gentlemen stop arguing over choke-bores, ciboire.','Need dry shot or roast game? Best prices on the peninsula, pas de vol.'],
     evening:['Marsh frogs tune up at dusk and the city gentlemen finally put away their brass horns. Merci mon Dieu.'],
     rain:['Best duck weather in the country, ostie! Low clouds drop the flocks straight into our cedar decoys.'],
     winter:['When the reeds freeze, the Toronto boys catch the train south and me, I enjoy the silence till spring.'],
     known:['Good sporting company! Beau likes you better than either of my paying clients.'],
     trouble:['Whoa, tabarnac! Three loaded shotguns in this blind! Put that iron down!','Back off the point, crisse!'],
     about:['Phil Ouellette over at Goose-Channel Ferry sends us fresh ice and laughs at my city hunters’ trunks.','Benoît Proulx across the bay makes the cleanest cedar decoys on Nipissing.']
    }},
   {id:'reginald',name:'Reginald Graves',sex:'m',age:51,role:'sportsman',
    looks:'pristine checked tweed Norfolk jacket, double-barrelled shotgun case, handlebar moustache',temper:'pompous',
    day:[[6,[2,8],'misses morning flights'],[11,'table','polishes brass shells'],[15,'tent','reads Toronto papers'],[19,[1.8,2],'boasts over cordial'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Splendid marsh! I’d have bagged a brace of canvasbacks before breakfast if Bernard hadn’t sneezed right then!','Moïse claims my London brass duck-call scares the birds. Nonsense, it merely invites discerning waterfowl!','Do you happen to know whether the steamer at Cairnmarket stocks decent marmalade?'],
     again:['Ah, the local woodsman returns! Tell Bernard a twenty-yard lead on a crosswind mallard is entirely orthodox!','Careful near the wet reeds; I lost a perfectly good calfskin gaiter to the muck Tuesday.'],
     evening:['Nothing rivals roast mallard and juniper cordial after ten hours of vigorous outdoorsmanship! Mostly sitting in a punt, naturally.'],
     rain:['A proper waxed Macintosh laughs at Nipissing rain, though my moustache droops dreadfully.'],
     winter:['Back to Toronto before November! One respects winter best from a leather club chair.'],
     known:['First-rate wilderness manners! Do call on us if you ever visit King Street!'],
     trouble:['Good gracious! Moïse! We are being accosted by a ruffian!','Stand back, sir!'],
     about:['Bernard insists he winged two birds that plainly collided in mid-air from shock.','Moïse is worth his weight in sovereigns, though he smirks far too quietly for my liking.']
    }},
   {id:'bernard',name:'Bernard Penny',sex:'m',age:48,role:'sportsman',
    looks:'fogged pince-nez on a black ribbon, oversized rubber waders, cheerful flustered air',temper:'amiable',
    day:[[6,'fire','forgets his shells'],[10,'canoe','tangles decoy lines'],[15,'table','sketches duck wings'],[19,[0,4],'toasts marshmallows'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Between us, I can’t hit a teal to save my life, and I’m having a grand fortnight just watching herons!','Reginald spent forty guineas on bespoke tweed and still got out-hunted by a retriever who eats dry bannock.','Don’t tell Reginald I dropped his spare brass duck-call in four feet of black mud. Moïse just winked at me.'],
     again:['Splendid morning! Only tipped the punt halfway over once while reaching for my spectacles!','Beau is a magnificent dog; he retrieved my floating cap twice without puncturing the brim.'],
     evening:['Best supper of my life! Roast bird, woodsmoke, and no stock-exchange telegrams for two hundred miles.'],
     rain:['My rubber waders fill from the top instead of the bottom when it pours. Curious physics.'],
     winter:['I intend to frame Moïse’s carved mallard decoy right over my office fireplace in December.'],
     known:['Delightful seeing you again! Have a drop of cordial to keep the marsh chill out!'],
     trouble:['I say! Gently now! We have zero intention of shooting anything accurately!','Moïse, help!'],
     about:['Reginald means well; he simply believes every duck in Ontario ought to fly in straight parade lines.','Evelyn Halstead on the island south of here refused to sell Reginald a painting because he asked if she could add three dead geese in the corner.']
    }}
  ]},

 {id:'sugar-camp',size:'camp',kind:'Sugar-bush camp',on:'bush',
  name:'The Sugar-Bush Camp',x:-20380,z:-10680,yaw:2.66,r:16,
  text:'A steep-roofed cedar sugarshack and lean-to stand among towering hard maples north of Lavigne, where three Charron cousins boil late-run amber syrup and carve maple pins for the lake mills.',
  buildings:[
   {id:'sugarshack',type:'sugarshack',x:-4,z:-4,a:.2,name:'Charron Sugarshack',paint:0x6b5239,seed:84,open:true},
   {id:'leanto',type:'leanto',x:7,z:-3,a:-.4,name:'Wood & Pin Shed',paint:0x766149,seed:85,open:false}
  ],
  props:[
   {id:'fire',type:'fire',x:1,z:4,a:0},
   {id:'kettle',type:'kettle',x:1,z:6,a:0},
   {type:'barrels',x:-6,z:4,a:0},
   {id:'woodpile',type:'woodpile',x:8,z:4,a:1.2},
   {id:'sawhorse',type:'sawhorse',x:5,z:8,a:-.2},
   {type:'lantern',x:-2,z:0,a:0},
   {id:'boil-post',type:'sign',x:-1.8,z:8.6,a:.12},
   {id:'evaporator',type:'kettle',custom:'maple-evaporator',days:[26,33],x:-3.5,z:6.8,a:.25},
   {id:'boil-table',type:'table',days:[26,33],x:3.4,z:2.2,a:-.3}
  ],
  doings:[
   {id:'boil-book',do:'ledger',book:'boil',x:-1.8,z:8.1,label:'Read the Charron Boil-Book'},
   {id:'pour-taffy',do:'feed',days:[26,33],x:-2.6,z:6.4,label:'Pour hot taffy on the snow',sound:'sizzle',
    lines:[
     'Amber syrup ribbons across clean snow and winds round a cedar stick before your knuckles go cold.',
     'Gérard nods at the pan. “Forty pails to one, unless you ask Alphonse, who claims twelve.”',
     'Lucille wipes her ladle on her apron. “Mind your teeth; that batch went past soft-ball.”'
    ]}
  ],
  paths:[[0,-4,0,14,1.2],[-6,4,8,4,1.0]],
  beasts:[],
  finds:[
   {id:'sugar-mould',x:-6,z:4,y:.8,label:'Check the carved birch sugar-mould',text:'Wrapped in waxed cheesecloth inside a hollow maple mould sit two dense cakes of maple sugar and a handful of carved hard-maple pins.',give:{sugar:2,peg:6}}
  ],
  people:[
   {id:'gerard',name:'Gérard Charron',sex:'m',age:45,role:'sugar-maker',
    looks:'sweet woodsmoke in his wool cap, brass ladle in his belt, sticky knuckles',temper:'easy',
    day:[[5,'sugarshack','stokes the evaporator'],[10,'kettle','skims maple foam'],[15,'woodpile','splits dry beech'],[19,[-1.5,3],'pours taffy'],[22,'home']],
    home:'sugarshack',
    trade:{sells:{sugar:3,maple:6,peg:2,oatcakes:3},buys:{wood:2,food:3,tools:6}},
    lines:{
     hello:['Forty pails of sap for one pail of amber syrup, and half a cord of beech to boil her! Viens goûter à ça, mon ami!','Soon as sap stops in May, we rive windfall maple into boat-pegs for Ewan MacLeod and Alcide Arsenault, eh.','Watch the hot iron evaporator pan inside; one elbow on her rim leaves a brand till Christmas, câlisse!'],
     again:['Smell that maple steam? You follow a sugarshack nose-first from half a mile downwind, c’est pas compliqué!','Need hard maple billets or fresh sugar cakes for your pack? Step right up.'],
     evening:['Night boiling is the sweetest watch on the lake. Owls outside, golden steam inside, Lucille’s oatcakes on the rim.'],
     rain:['Rainwater ruins an open sap bucket in ten minutes, ostie, unless you nail cedar lids over every spile.'],
     winter:['Wait for that first March day when she thaws at noon and freezes at midnight. That’s when the maples wake up.'],
     known:['Good neighbour! Grab a fresh maple sugar cake for the trail!'],
     trouble:['Put that away, tabarnac, before you tip boiling sap on your own boots!','Clear out of our sugar bush, crisse!'],
     about:['Alphonse Royer’s shanty boys further north-west trade us clean spruce logs for maple taffy every spring.','Émilie Beaudoin makes fine sugar across the bay, though she still uses birch pails instead of tin.']
    }},
   {id:'lucille',name:'Lucille Charron',sex:'f',age:41,role:'sugar-maker',
    looks:'linen kerchief, wooden paddle scraping sugar sand, crisp practical smile',temper:'brisk',
    day:[[6,[3,-1],'strains warm syrup'],[11,'fire','moulds maple sugar cakes'],[15,'leanto','packs tin cans'],[19,[1.8,3],'bakes maple oatcakes'],[22,'home']],
    home:'sugarshack',
    lines:{
     hello:['Gérard loves stirring and talking; me, I watch the drop-test so we get clean grained sugar, not black tar, voyons!','Shoo the squirrels off the sap pails, ostie! One fat red thief got dizzy Tuesday and dropped straight in Ti-Paul’s hat!','My oatcakes pack enough maple sugar to walk twenty miles on two squares, c’est garanti.'],
     again:['Clean boots on my sugarshack floor, s’il vous plaît! Mud and hot syrup make cement, câlisse.','Solange Desrosiers buys every sugar cake we spare and never haggles one cent.'],
     evening:['Cooling racks full of golden blocks and the steam finally lifting out of the rafters. C’est bon, ça.'],
     rain:['Damp air makes maple sugar slow to grain, viarge. Takes twice the wrist work with the maple paddle.'],
     winter:['In February before the thaw, we sit by the stove and solder every leaky tin sap-bucket.'],
     known:['Always glad to trade with somebody who appreciates honest maple work.'],
     trouble:['Touch one boiling pan, tabarnac, and I ladle hot foam straight onto your boots!','Gérard! Viens ici!'],
     about:['Ti-Paul carves straighter maple pins than any lathe in North Bay, when he is not napping under a beech tree.','Philomène Bélanger trades us clover honey for dark late-run syrup every autumn.']
    }},
   {id:'tipaul',name:'Ti-Paul Charron',sex:'m',age:23,role:'pin-carver',
    looks:'curly maple shavings all over his vest, sharp froe and mallet, lazy grin',temper:'relaxed',
    day:[[7,'sawhorse','rives hard maple pins'],[11,'woodpile','hauls dry beech'],[15,'sawhorse','trims wooden pegs'],[19,[0,5],'eats warm taffy'],[22,'home']],
    home:'leanto',
    lines:{
     hello:['Hard maple splits straight down the grain when you read the rings. Eight clean boat-pins from every block!','Lucille says I rest too often under the beech. I tell her maple has to breathe between blows to stay polite.','Try lifting that beech log if you think sugar-making is just eating taffy!'],
     again:['Need pegs for mending a bridge or a boat? Fresh batch right by the shaving horse.','Saw a black bear sniffing our empty sap barrels at dawn; banged a tin pail and he trotted off insulted.'],
     evening:['Nothing beats hot taffy cooled on a wet cedar shingle after eight hours of splitting wood.'],
     rain:['Shaving pegs under the lean-to roof while rain drums on the bark is the finest job in Nipissing.'],
     winter:['Hauling sap pails on snowshoes builds legs like a moose.'],
     known:['Good hands on you! Take a couple spare maple pins for your kit.'],
     trouble:['Hey! Put that away! I swing a four-pound hickory club all day!','Drop it right now!'],
     about:['Alcide Arsenault up at Rivière-aux-Joncs buys two hundred of my maple pins every spring.','Clovis Verret down the road taught me how to keep a froe bevel true.']
    }},
   {id:'alphonse',name:'Alphonse Royer',sex:'m',age:48,role:'shanty foreman',days:[26,33],
    looks:'maple taffy stuck to his red-checked sleeve, tin mug held high, huge grin',temper:'booming',
    day:[[7,'evaporator','boasts about sap yields'],[12,'boil-table','drinks hot maple tea'],[16,'boil-post','reads the boil-book aloud'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Me, I walked from the shanty soon as she thawed, tabarnac! Ninety-three gallons and a polite black bear in the book!','Every March, Gérard’s pan boils honest syrup, and round the fire we stretch the tally. C’est la tradition, eh!','Take a cedar stick and pull snow-taffy before Réjean eats the whole drift, ostie de gourmand!'],
     again:['You again? From the shanty to here, me, I am faster, eh! Check the boil-book: nobody lies taller than a foreman.','Left Mikko and Pat minding the pine skids till she settles. A man needs one week of maple steam, voyons!'],
     evening:['Firebox glowing red under the arch and maple steam rising past the hemlocks. Best week of March, mon ami.'],
     rain:['Wet snow only makes the taffy pull harder, câlisse! Come stand closer to the brick arch, she’s warm.'],
     winter:['Freeze at midnight, drip by noon. Two more days like this and Gérard runs out of barrels, tabarnac!'],
     known:['Sign your biggest lie in the Charron Boil-Book, friend! Every traveller on Nipissing reads it till next spring.'],
     trouble:['Save the rough talk for a log jam, ostie! Nobody ruins a March sugar-boil!','Step back from the hot pan, crisse!'],
     about:['Réjean walked up from Verret’s mill claiming forty-one gallons before breakfast. Pure fiction, and fine company.','Gérard pretends he only boils thirty-eight gallons, just to keep the neighbours humble.']
    }},
   {id:'rejean',name:'Réjean Dufour',sex:'m',age:28,role:'mill hand',days:[26,33],
    looks:'cedar shavings shaken off his wool coat, snow-taffy stick in hand, bright eyes',temper:'cheerful',
    day:[[7,'boil-table','winds taffy on snow'],[11,'evaporator','stokes dry beech'],[16,'boil-table','bets on the boil-book'],[21,'home']],
    home:'leanto',
    lines:{
     hello:['Clovis’s creek wheel is still frozen solid, ostie, so I walked two miles for hot taffy and fresh March lies!','Write your claim in the Charron Boil-Book on the post! Alphonse swore a black bear signed his receipt, viarge!','Stay upwind of the brick arch unless you want maple steam gluing your eyelashes shut, mon vieux.'],
     again:['We met at the mill, no? Don’t tell Lucille I am here. Câlisse, she hides the dark syrup when she sees me!','Tell Bertie I’m back at the shingle mill soon as the ice lets go, with both pockets stuck shut.'],
     evening:['Lanterns on the snow, dry beech in the arch, and three shanties arguing over one tin ladle. C’est beau, ça.'],
     rain:['Sleet hisses right off the stovepipe, crisse. Best excuse on the lake to stay parked beside the pan.'],
     winter:['March thaw is my favourite holiday on Nipissing, mon ami. Not one ostie de moustique for fifty miles.'],
     known:['There you are! Come see whose boast sits on top of the Charron Boil-Book tonight.'],
     trouble:['Hey, tabarnac! Tip that boiling pan and we all run home in our socks!','Calm down by the fire, ostie!'],
     about:['Alphonse talks louder than Clovis’s circular saw, and twice as fast when maple sugar is involved.','Ti-Paul carved twenty extra taffy paddles just for this week.']
    }}
  ]},

 {id:'tamarack-still',size:'camp',kind:'Hidden copper still',on:'bush',
  name:'The Tamarack Still',x:-18240,z:7440,yaw:.94,r:16,
  text:'Tucked behind a wall of swamp tamarack beside a cold south-bush creek, a gleaming copper still and worm-coil drip clear spirit into stone jugs under a bark lean-to.',
  buildings:[
   {id:'leanto',type:'leanto',x:-4,z:-4,a:.2,name:'Still Shelter',paint:0x594a38,seed:86,open:true}
  ],
  props:[
   {id:'still',type:'still',x:4,z:-2,a:-.3},
   {id:'kettle',type:'kettle',x:1,z:3,a:0},
   {id:'fire',type:'fire',x:1,z:5,a:0},
   {type:'barrels',x:-6,z:3,a:0},
   {type:'barrels',x:6,z:1,a:-.2},
   {type:'crates',x:-4,z:6,a:.3},
   {type:'bench',x:4,z:6,a:-.5},
   {type:'woodpile',x:7,z:4,a:1.2},
   {type:'lantern',x:0,z:-1,a:0}
  ],
  paths:[[0,-4,0,14,1.1],[-5,3,6,3,1.0]],
  beasts:[],
  finds:[
   {id:'copper-jug',x:-6,z:3,y:.8,label:'Check the stone jug behind the mash barrel',text:'A corked stoneware jug holds clean distilled apothecary spirit and a sprig of juniper berries.',give:{spirit:2,cordial:1}}
  ],
  people:[
   {id:'dougal',name:'Dougal McTavish',sex:'m',age:56,role:'distiller',
    looks:'bushy grey eyebrows, copper dipper on his belt, smell of juniper and mash',temper:'secretive',
    day:[[6,'still','checks the copper coil'],[11,'fire','tends slow hardwood coals'],[15,'still','tests spirit bead'],[19,'leanto','corks stone jugs'],[22,'home']],
    home:'leanto',
    trade:{sells:{spirit:5,cordial:5,tonic:6,nightdrops:6},buys:{grain:3,sugar:4,juniper:3,berries:2}},
    lines:{
     hello:['Wearing a revenue badge? Walk straight back north! Buying clean medicinal cordial? Show silver quiet.','Cold creek water round a clean copper worm, zero lead solder! North Bay druggists sell my extract as Scottish.','Burn only dry tamarack and beech here. Smoke brings revenue men faster than blueberries bring bears.'],
     again:['Quiet feet, honest silver. Two best qualities in a deep-woods visitor.','Bring wild juniper or clean grain any time and I’ll swap tonic that puts iron right back in tired knees.'],
     evening:['Blue flame off the test spoon says the run is pure heart. Nothing sweeter in the tamaracks.'],
     rain:['Low mist hides even the faintest steam off our worm-tub. Grand distilling weather.'],
     winter:['Ice-cold creek water condenses spirit twice as crisp in January. Worth the cold thumbs.'],
     known:['Your mouth stays shut and your coin rings true. Best customer south of the Elmwatch road.'],
     trouble:['Revenue spy or robber, neither walks out of this creek hollow smiling!','Drop that iron!'],
     about:['Raoul Picard and Fergus west of here trade us clean deer meat for our winter cordial.','Paddy Flynn at the bark yard claims one spoon of my tonic cured his mule’s cough, though I suspect Paddy drank it himself.']
    }},
   {id:'aimee',name:'Aimée McTavish',sex:'f',age:49,role:'herbal distiller',
    looks:'plaited dark-grey hair, glass phials in a waxed leather roll, sharp cool gaze',temper:'cool',
    day:[[6,'kettle','steeps juniper & berries'],[10,'still','watches condenser temperature'],[15,'leanto','seals tonic bottles'],[19,'fire','labels apothecary phials'],[22,'home']],
    home:'leanto',
    lines:{
     hello:['Dougal thinks folks buy for warmth; half come for my night-drops because no doctor lives within twenty miles.','Toss the first cup off the worm and toss the tail. Keep only the clean heart so nobody wakes blind or sorry.','Touch my copper valves without asking and you lose the privilege of having ten unblistered fingers.'],
     again:['Need night-drops for dark bush trails or restorative tonic? Sealed tight with beeswax.','Keep your voice down near the ridge; surveyors sometimes wander south chasing elevation stakes.'],
     evening:['Creek talks loud enough after sundown to drown out the drip of the copper worm.'],
     rain:['Rain fills the cooling tub without me hauling twenty buckets up the mossy bank.'],
     winter:['Winter runs yield the clearest extract of the year, sharp as frost on pine needles.'],
     known:['Discreet and fair. I save my finest batch of juniper cordial for friends who forget where this creek lies.'],
     trouble:['Step away from the still before I shatter a jar of high-proof over the coals!','Dougal!'],
     about:['Aino Koskinen at Boompoint buys my clean extract for her salves and never asks where the creek runs.','That twitchy city fellow hiding north-east in the cedar swamp traded me two silver dollars for dry matches last Tuesday.']
    }}
  ]},

 {id:'reef-salvagers',size:'camp',kind:'Salvage boatmen’s camp',on:'island',
  name:'Goose-Reef Salvagers',x:-11610,z:-4960,yaw:1.05,r:16,
  text:'Bleached barge planks, heavy hemp grappling coils, and a rough salvage lean-to mark a windy outer Goose Reef island where three hard boatmen raise brass and iron off sunken hulls.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.3,name:'Salvage Tent',paint:0x9c8f78,seed:87,open:true},
   {id:'leanto',type:'leanto',x:7,z:-3,a:-.4,name:'Gear Lean-To',paint:0x63574a,seed:88,open:false}
  ],
  props:[
   {id:'boat',type:'rowboat',x:5,z:12,a:-.3},
   {id:'raft',type:'raft',x:-5,z:12,a:.2},
   {id:'fire',type:'fire',x:0,z:4,a:0},
   {type:'crates',x:6,z:3,a:.2},
   {type:'barrels',x:-6,z:3,a:0},
   {type:'woodpile',x:-8,z:-2,a:1.1},
   {type:'lantern',x:2,z:1,a:0}
  ],
  paths:[[0,-4,0,30,1.2],[-5,4,6,4,1.1]],
  beasts:[],
  finds:[
   {id:'salvage-brass',x:6,z:3,y:.7,label:'Inspect the wet salvage grappling crate',text:'Packed in oily hemp sit two wrought steel billets and a brass pressure whistle stamped NIPISSING STEAM.',give:{bar:2,oil:1}}
  ],
  people:[
   {id:'redge',name:'Captain Redge Harker',sex:'m',age:54,role:'salvager',
    looks:'salt-bleached wool cap, missing ear-tip, brass grappling hook beside his boot',temper:'rough',
    day:[[6,'boat','checks grappling lines'],[11,'fire','sorts brass fittings'],[15,'raft','rigs sheer-legs'],[19,'tent','drinks rum-strong tea'],[22,'home']],
    home:'tent',
    trade:{sells:{bar:5,nsteel:12,tools:7,oil:4},buys:{food:3,peasoup:4,cordial:5}},
    lines:{
     hello:['Nipissing swallows three good scows a decade and spits half their brass on Goose Reef if you dare dive cold.','Armand wants my salvaged brass steam manifold? Bring two steel billets, or boot three thugs off my east ledge!','Mind the rusty spikes in the driftwood pile. Lockjaw is a miserable way to spend July.'],
     again:['Calm water lets you spot sunken iron twelve feet down over white sand. Today is chop, so we sort bolts on land.','Got steel billets or hot food? Island salvage burns through biscuits faster than coal.'],
     evening:['Driftwood burns green and blue from old copper hull-paint. Gives Hector over at Boompoint fits in his fire tower!'],
     rain:['Squall off the open east lake hits this rock first. Double-peg the tent or sleep under the raft.'],
     winter:['We drag our brass haul across the ice to Lamp in January and live like kings till May.'],
     known:['Fair deal and steady nerve! Tell Armand I hope the Mudhen’s whistle wakes every goose to Sturgeon Falls.'],
     trouble:['You brought iron onto Goose Reef?! Ole! Benji! Grab the boat-hooks!','Get off my rock!'],
     about:['Ole Nystrom can hold his breath ninety seconds in forty-degree water to shackle a sunken boiler chain. Iron lungs.','There is an old tug payroll box wedged under a ledge on the little island just north-east of here if the water ever drops a foot.']
    }},
   {id:'ole',name:'Ole Nystrom',sex:'m',age:41,role:'diver & rigger',
    looks:'thick knitted sweater, rope-scarred forearms, calm weathered face',temper:'steady',
    day:[[6,'raft','checks sheer-leg tackles'],[10,'boat','coils heavy hemp'],[15,'fire','greases iron blocks'],[19,[-2,-2],'carves pine gulls'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Cold water clears the head faster than church bells. Dive on a weighted line, hook the ring, kick up fast.','Redge talks rough, yet he never sends Benji down in heavy swell and splits every salvage dollar clean.','Keep your bow two lengths clear of the south granite shelf. Stripped two keels off it already this summer.'],
     again:['Wind easing off the east channel. Good evening for rowing back to Boompoint.','I carved a little white pine gull for Tommy Walsh over on Gander Island. Good lad.'],
     evening:['Hot tea and dry wool after six hours on wet rock. Nothing else needed.'],
     rain:['Wet hemp swells stiff and bites your palms. Wear thick mittens even in August.'],
     winter:['Back home in Sweden we froze harder than this by October. Nipissing is mild.'],
     known:['You handled those claim-jumpers clean. Good to know honest folk still row these waters.'],
     trouble:['Put that away before you go swimming with an anchor!','Shove your skiff off this rock!'],
     about:['Nels Lindholm prospecting west of Cairn is from my own home valley. Both of us chase heavy metal in stubborn places.','Sadie Drummond on Gander Island feeds us fresh oatcakes whenever we row past.']
    }},
   {id:'benji',name:'Benji Tate',sex:'m',age:20,role:'salvage hand',
    looks:'sunburned nose, patched wool cap, brass wrench tucked in his trousers',temper:'cheeky',
    day:[[6,'fire','collects driftwood'],[10,'raft','pumps bilge water'],[14,'boat','scrapes barnacles off brass'],[19,'fire','cooks salt pork'],[22,'home']],
    home:'leanto',
    lines:{
     hello:['Pulled a brass porthole, half a stove, and three ginger beers off that barge! Redge took brass, I kept ginger!','Rowing round the east shoal? Watch for three mean fellows with rifles who tried stealing our grappling hooks.','Ole taught me how to splice an eye in two-inch manila rope so tight a tugboat cannot pull it apart!'],
     again:['Got any fresh bannock? Salt pork three meals a day makes a man dream of butter!','Look at that blue flame off the old copper-painted driftwood! Better than fireworks!'],
     evening:['Watching the steamers crawl past far out on the horizon while we toast bread on driftwood coals.'],
     rain:['Water runs straight through our lean-to when the wind blows south, so I curl up beside the crates like a hound.'],
     winter:['Next spring Redge says we are raising the sunken sawmill engine off Cache Bay!'],
     known:['Wait till Armand bolts that brass manifold onto the Mudhen! I want to hear her blow!'],
     trouble:['Hey! Captain! Ole! We got trouble on the shore!','Don’t touch the boat!'],
     about:['Tommy Walsh on Gander Island trades me smoked fish for shiny brass screws we pull off wrecks.','Hector Fraser at Boompoint waves his fire-horn at us whenever we build a big driftwood blaze.']
    }}
  ]},

 {id:'herbarium-camp',size:'camp',kind:'Botanists’ marsh camp',on:'shore',
  name:'The Herbarium Camp',x:-13895,z:-8640,yaw:4.45,r:15,
  text:'Wooden plant-presses weighted with smooth lake stones line a canvas folding table on the quiet Cache Bay shore, where two Toronto botanists catalogue marsh herbs and deadly water hemlock.',
  buildings:[
   {id:'tent',type:'tent',x:-4,z:-4,a:.2,name:'Specimen Tent',paint:0xdfd8c5,seed:89,open:true}
  ],
  props:[
   {id:'press',type:'table',x:4,z:0,a:-.2},
   {id:'easel',type:'easel',x:5,z:6,a:-.4},
   {id:'canoe',type:'canoe',x:0,z:12,a:.2},
   {id:'fire',type:'fire',x:-1,z:4,a:0},
   {type:'crates',x:-6,z:3,a:.3},
   {type:'lantern',x:2,z:-1,a:0}
  ],
  paths:[[0,-4,0,30,1.2],[-5,3,5,3,1.0]],
  beasts:[],
  finds:[
   {id:'herb-press',x:4,z:0,y:.8,label:'Inspect the strapped wooden specimen press',text:'Between clean sheets of blotting paper lie dried yarrow heads, willow bark strips, and a neat warning card about water hemlock, beside two prepared poultices.',give:{yarrow:2,willow:2,poultice:1}}
  ],
  people:[
   {id:'beatrice',name:'Dr. Beatrice Holloway',sex:'f',age:46,role:'botanist',
    looks:'stout laced leather boots, brass hand-lens on a silk cord, wooden plant-press under her arm',temper:'incisive',
    day:[[6,'canoe','gathers marsh specimens'],[10,'press','presses leaves & blooms'],[15,'easel','labels Latin plates'],[19,'tent','writes university notes'],[22,'home']],
    home:'tent',
    trade:{sells:{poultice:5,charcoal:5,willowtea:4,yarrow:3,willow:2},buys:{hemlock:6,gum:3,juniper:3,berries:2}},
    lines:{
     hello:['Don’t touch those white umbels on the right! That’s northern water hemlock; one thumb of root kills a horse.','On the left sit clean yarrow, sweet willow bark, and charcoal draught in case anybody ignored my first sentence.','Cache Bay marsh holds forty-eight wetland species within half a mile of my tent. Most travellers only see mud.'],
     again:['Clean boots and sharp eyes! Gather fresh water hemlock or spruce gum and I’ll pay university rates.','Tell Aino Koskinen at Boompoint I verified her spruce-gum antiseptic notes and cited her by name!'],
     evening:['Changing damp blotting paper by lantern light while Édouard sketches root structures. Thrilling evening to a botanist.'],
     rain:['Marsh plants look twice as luminous in drizzle, though my blotting sheets take forever to dry.'],
     winter:['We pack three hundred pressed plates back to Toronto in October before frost turns the sedges brown.'],
     known:['A careful observer! Take a clean yarrow poultice for your pack; northern granite bites ankles.'],
     trouble:['Step away from my specimen presses! That hemlock root is lethal!','Édouard! Grab the canoe pole!'],
     about:['Philomène Bélanger up at Rivière-aux-Joncs knows more practical marsh botany than three Toronto lecturers combined.','Harriet Vance south of the bay draws granite faces with astonishing accuracy; we trade sketches by ferry post.']
    }},
   {id:'edouard',name:'Édouard Lemieux',sex:'m',age:24,role:'botany assistant',
    looks:'wire spectacles, leather specimen drum slung over his coat, ink-stained thumbs',temper:'earnest',
    day:[[6,'press','changes blotting paper'],[10,'canoe','paddles reed channels'],[15,'press','inks Latin specimen tags'],[19,'fire','boils tea and oats'],[22,'home']],
    home:'tent',
    lines:{
     hello:['Three rules with Dr. Holloway: never mix parsnip with hemlock, keep blotters dry, never drop the brass lens!','Grew up near Verner walking past marsh orchids twenty years without knowing they had fancy Latin names.','Mind the loose cedar strap on the specimen box; fifty dried sedges burst out like confetti if it slips.'],
     again:['Found a rare hooded ladies-tresses orchid behind the alder point today! Dr. Holloway nearly cheered aloud!','Watch the shallow granite shoal fifty yards south of our landing if you bring a deep skiff in.'],
     evening:['Warm tea and thirty crisp Latin labels written straight before my eyelids close.'],
     rain:['Drying blotting paper over a smokeless birch fire without scorching the edges is a delicate science.'],
     winter:['Next winter I am sorting all our Nipissing plates in the university attic while dreaming of dry socks.'],
     known:['Thank you for stepping clear of our drying racks! Most visitors treat them like picnic benches.'],
     trouble:['Whoa, stay clear of the table! There is real hemlock poison on those boards!','Dr. Holloway!'],
     about:['Percival Finch west along the marsh lent us his exact shoreline elevation numbers for our zone chart.','Aino Koskinen gave me willow bark tea last week when I sprained my wrist hauling our canoe.']
    }}
  ]},
// --- 45 STOPS (15 road, 15 shore/island, 15 bush) ---
 // Chain 1: Tin-Can Mileposts (stop-can-one -> stop-can-two -> stop-can-three)
 {id:'stop-can-one',size:'stop',kind:'Trail blaze',on:'road',
  name:'First Tin-Can Milepost',x:-23385,z:-8950,yaw:-2.78,r:15,
  text:'Three nail-punched biscuit tins hang from a leaning cedar post beside the north-west road, ringing gently in the lake breeze like a trapper’s wind-chime.',
  buildings:[],
  props:[
   {type:'sign',custom:'tin-can-milepost',x:-2,z:2,a:.1},
   {type:'stump',x:-3,z:-2,a:0},
   {type:'stones',x:3,z:-1,a:.4},
   {type:'crates',x:1,z:-2,a:.2},
   {type:'lantern',x:2,z:2,a:0}
  ],
  paths:[[0,-3,0,18,1.8]],
  finds:[
   {id:'can-one-clue',x:0,z:2,y:1.1,label:'Read the nail-punched biscuit tin',text:'Punched cleanly into the bottom of the lowest tin are letters and an arrow: "OLD PETE’S CACHE, PART I. WALK THREE-QUARTERS OF A MILE SOUTHEAST INTO THE BIRCH RIDGE FOR TIN TWO." Tucked behind the bark sit two copper nails and a dry pouch of pemmican.',give:{pemmican:1,peg:2}}
  ]},

 {id:'stop-can-two',size:'stop',kind:'Trail blaze',on:'bush',
  name:'Second Tin-Can Birch',x:-22520,z:-8220,yaw:1.90,r:15,
  text:'A weathered lard pail dangles by baling wire from a lightning-split stump in the yellow-birch bush, stacked stones below it pointing steadily east toward the water.',
  buildings:[],
  props:[
   {type:'stump',x:0,z:0,a:.2},
   {type:'stones',x:3,z:2,a:-.3},
   {type:'woodpile',x:-4,z:-2,a:.7},
   {type:'lantern',x:3,z:-2,a:0}
  ],
  paths:[[0,-3,0,8,1.0]],
  finds:[
   {id:'can-two-clue',x:0,z:0,y:.9,label:'Reach inside the wired lard pail',text:'Inside a waxed oilcloth scrap lies a charcoal sketch of the bay shore: "TIN TWO FOUND. FOLLOW THE GRAVEL CREEK A MILE EAST-NORTHEAST TO THE RED GRANITE POINT WHERE THE BENCH FACES THE OPEN WATER." Beside the paper sits a coil of snare wire and two silver coins.',give:{gold:2,snare:2}}
  ]},

 {id:'stop-can-three',size:'stop',kind:'Hidden cache',on:'shore',
  name:'Old Pete’s Tin-Can Point',x:-20800,z:-8580,yaw:.52,r:15,
  text:'A driftwood bench faces the open north bay from a flat shelf of red granite, with a final nail-punched biscuit tin wired tight beneath the seat planks.',
  buildings:[],
  props:[
   {type:'bench',custom:'tincan-point-bench',x:0,z:0,a:0},
   {type:'stones',x:-4,z:2,a:.2},
   {type:'canoe',x:5,z:6,a:-.4},
   {type:'lantern',x:3,z:-2,a:0}
  ],
  paths:[[0,-2,0,24,1.1]],
  finds:[
   {id:'can-three-cache',x:0,z:0,y:.6,label:'Pry up the cedar cache box under the bench',text:'Old Pete kept his promise: wrapped in oiled moosehide beneath the granite slab sit a brass pocket compass, eight coins, a prime cured marten pelt, and a flask of pine cordial.',give:{gold:8,pelt:1,cordial:1,nsteel:1}}
  ]},

 // Chain 2: The Mudhen's Lost Logbook (buoy -> winch -> bell -> strongbox)
 {id:'stop-mudhen-buoy',size:'stop',kind:'Washed-up buoy',on:'island',
  name:'The Mudhen’s Channel Buoy',x:-21660,z:185,yaw:5.50,r:15,
  text:'A scarred white-and-red cedar channel buoy lies wedged high among driftwood boulders on a West Bay islet, its iron mooring ring still tangled in frayed hemp.',
  buildings:[],
  props:[
   {type:'barrels',x:0,z:1,a:.5},
   {type:'stones',x:-3,z:-2,a:0},
   {type:'sign',x:3,z:-1,a:-.4}
  ],
  paths:[[0,-2,0,24,1.1]],
  finds:[
   {id:'mudhen-bottle',x:0,z:1,y:.7,label:'Uncork the glass bottle wired to the buoy ring',text:'Inside is a damp pencil note signed by Captain Angus McLeod: "TOWING CABLE PARTED OFF THIS SHOAL, OCT 91. SALVAGE WINCH LEFT THREE MILES EAST ON THE MAINLAND POINT ACROSS THE BAY. CHECK THE PAWL-BOX." Two dry coins rattle in the glass.',give:{gold:2,oil:1}}
  ]},

 {id:'stop-mudhen-winch',size:'stop',kind:'Salvage winch',on:'shore',
  name:'The Parted-Hawser Winch',x:-17000,z:-570,yaw:5.50,r:15,
  text:'Heavy oak capstan timbers and rusted iron gearing sit half-sunk in shore gravel where the warping tug Mudhen once tried to haul a grounded log boom free.',
  buildings:[],
  props:[
   {type:'crates',x:0,z:0,a:.2},
   {type:'woodpile',x:-4,z:2,a:1.1},
   {type:'stones',x:4,z:-2,a:-.2},
   {type:'lantern',x:3,z:-2,a:0}
  ],
  paths:[[0,-2,0,28,1.1]],
  finds:[
   {id:'mudhen-logpage',x:0,z:0,y:.7,label:'Open the iron pawl-box on the capstan',text:'Folded inside a greasy leather flap is page 14 of the Mudhen’s log: "HULL STRUCK REEF IN GALE; DRIFTED NEARLY FOUR MILES NORTH-NORTHEAST TO THE STONY ISLET WHERE WE HUNG THE CRACKED FOG-BELL ON DRIFTWOOD POSTS." Beneath it lie a heavy iron wedge and bar.',give:{wedge:1,bar:1}}
  ]},

 {id:'stop-mudhen-bell',size:'stop',kind:'Fog-bell cairn',on:'island',
  name:'The Cracked Fog-Bell Islet',x:-14090,z:-6120,yaw:0,r:18,
  text:'A heavy timber A-frame bolted to reef granite holds a cracked verdigris tugboat bell and a frayed hemp rope looking out over the open channel.',
  sight:[[0,28,18],[0,-40,9],[0,-16,10]],
  buildings:[],
  props:[
   {id:'mudhen-bell',type:'sign',custom:'mudhen-bell',x:0,z:0,a:0},
   {type:'stones',x:-2.3,z:-1.0,a:.3}
  ],
  paths:[[0,1.8,0,17,.75]],
  doings:[
   {id:'pull-mudhen',do:'ring',x:0,z:1.5,reach:2.6,shared:true,flag:'mudhen-rung',
    label:'Pull the hemp fog-bell rope',
    lines:[
     'The cracked bronze throws a flat, crooked clang across the channel; two cormorants drop off the outer reef.',
     'Toll {all}: the timber A-frame groans in its iron bolts while the frayed rope jumps in your palm.',
     'A slow dull note rolls south over open water and dies short where the jagged split cuts the skirt.'
    ],
    rain:'Rain runs green off the bronze rim; the wet hemp pulls heavy and the bell answers half a tone lower.',
    winter:'Hoarfrost shakes off the crossbeam as the frozen clapper hits the cracked rim with a bright dry clack.'}
  ],
  finds:[
   {id:'mudhen-bell-note',x:1.2,z:.6,y:.9,label:'Inspect the scratches inside the bronze bell rim',text:'Chiseled carefully inside the bronze skirt with a file point: "PAYMASTER’S IRON BOX CACHED ON FLAT CEDAR ISLE TWO MILES EAST-SOUTHEAST, UNDER THE WHITE BROKEN OAR." A pouch of dry black powder rests in the cairn niche below.',give:{powder:2,shot:6}}
  ]},

 {id:'stop-mudhen-strongbox',size:'stop',kind:'Sunken payroll cache',on:'island',
  name:'White-Oar Shoal',x:-11410,z:-4685,yaw:.26,r:15,
  text:'A bleached white ash oar stands driven upright between two granite slabs on a low outer island, marking a neat pile of flat flagstones above the wave line.',
  buildings:[],
  props:[
   {type:'stones',x:0,z:0,a:.1},
   {type:'crates',x:-2,z:-2,a:.5},
   {type:'barrels',x:2,z:-2,a:-.2},
   {type:'rowboat',x:-4,z:3,a:.5},
   {type:'lantern',x:3,z:1,a:0}
  ],
  paths:[[0,-3,0,30,1.8]],
  finds:[
   {id:'mudhen-payroll',x:-2,z:-2,y:.6,label:'Lift the flagstones beneath the white oar',text:'Rusted shut at the hinges but dry inside sits the Mudhen’s iron payroll box: twelve silver coins, spare brass lock-parts, and an unopened bottle of dark ship’s spirit stamped 1891.',give:{gold:12,gunparts:1,spirit:1}}
  ]},

 // Chain 3: Missing Choir Books of Sainte-Cecile (cart -> beaver -> cove)
 {id:'stop-choir-cart',size:'stop',kind:'Ditched handcart',on:'road',
  name:'The Broken Choir Cart',x:-13540,z:2335,yaw:.16,r:20,
  text:'A splintered two-wheeled parish handcart lies canted beside the road with a crimson bookmark fluttering from its bent tire. A patient parish carpenter measures the snapped ash axle.',
  sight:[[-4,27,18]],
  buildings:[],
  props:[
   {id:'choir-cart',type:'cart',x:-1.8,z:12.4,a:.55}
  ],
  paths:[[-2.0,14.0,-3.2,21.0,.75]],
  doings:[
   {id:'spin-wheel',do:'turn',x:-1.0,z:13.8,shared:true,flag:'cart-wheel-spun',
    label:'Spin the bent iron-rimmed cart wheel',
    lines:[
     'The warped spokes click twice, shudder on the cracked hub, and sigh to a halt like an asthmatic pump-organ.',
     'Séraphin wedges a dry cedar shim under the axle; wheel-spin {all} runs half a turn truer before catching.',
     'A loose iron tire rings a flat parish D-minor down the gravel shoulder.'
    ],
    rain:'Wet ash swells tight in the hub; the wheel groans a quarter-turn and refuses another.',
    winter:'Frozen mud locks the lower rim solid until someone takes a pry-bar to the ruts.'}
  ],
  finds:[
   {id:'choir-cart-clue',x:-1.8,z:13.2,y:.7,label:'Read the chalked slate tied to the cart shaft',text:'Brother Cyrille’s hurried hand reads: "AXLE SNAPPED HAULING THE LATIN HYMNALS! SOME CREATURE OR RASCAL DRAGGED THE CRATE A MILE AND A HALF SOUTH INTO THE BEAVER MEADOW. FOLLOW THE TORN PSALM PAGES!" A jar of church lamp-oil survived intact.',give:{oil:2,cloth:1}}
  ],
  people:[
   {id:'seraphin',name:'Séraphin Couture',sex:'m',age:54,craft:'parish wheelwright',
    looks:'sawdust in his grey eyebrows, ash measuring rule tucked in his belt, leather apron',temper:'patient',
    day:[[6,'choir-cart','measures snapped axle'],[12,[.4,12.8],'whittles cedar shim'],[15,'choir-cart','tests bent spokes'],[20,[.4,12.8],'packs drawknife']],
    lines:{
     hello:[
      'Brother Cyrille loaded four hundred pounds of Latin hymnals on a two-hundred-pound axle and blamed the gravel. In front of a monk I can only say tabarnouche.',
      'Good ash breaks clean if you listen to it; this one was singing flat two miles before it snapped.',
      'Leave the cart where she tilts until I cut a proper seasoned hickory spindle. Green wood twists by Tuesday.'
     ],
     again:[
      'Still waiting on dry hickory. Spin the wheel if you like, she keeps better time than the church clock.',
      'Did you spot any torn psalm pages south of here? Half the vespers blew straight into the alder swamp.'
     ],
     evening:['Best time to sight a warped rim is low slant light across the spokes.'],
     rain:['Rain and fresh-split ash are mortal enemies. Stand under the shafts if you want dry shoulders.'],
     winter:['Snow would have carried those hymnals on runners without snapping a bolt. Wrong season for Latin.'],
     known:['You have a gentle hand on a bent hub. Half the fellows who stop here try to lift the whole bed by one spoke.'],
     trouble:['Easy there! One stray shot through that wheel-rim and Brother Cyrille sings from memory till Easter.'],
     about:[
      'Just up the road stands the cream-yellow Number-Nine Milk Stand where a speckled cow waits for the butter-wagon.',
      'South-west in the bush there is a cold cedar spring box where a bay horse drinks alone every afternoon.'
     ]
    }}
  ]},

 {id:'stop-choir-beaver',size:'stop',kind:'Meadow trail clue',on:'bush',wild:true,
  name:'Psalm-Page Beaver Dam',x:-13100,z:4600,yaw:2.54,r:15,
  sight:[[0,22,12]],
  text:'Gilt-edged psalm sheets flutter from peeled alders along a mossy creek where a parish crate was hauled through the sedges.',
  buildings:[],
  props:[
   {id:'stump',type:'stump',custom:'south-beaver-work',x:0,z:0,a:0},
   {id:'damwood',type:'woodpile',x:4,z:1,a:-.6},
   {id:'seat',type:'bench',x:-2.6,z:1.8,a:.4}
  ],
  paths:[[0,-2,0,8,1.0],[0,0,-2.6,1.8,.9]],
  finds:[
   {id:'choir-beaver-clue',x:0,z:0,y:.8,label:'Read the cedar shingle wedged in the stump',text:'Written in blunt carpenter’s pencil by a kind fisherman: "FOUND FATHER’S HYMNAL CRATE BEFORE THE BEAVERS ATE ST. AUGUSTINE! ROWED IT DRY NEARLY THREE MILES NORTH-NORTHEAST TO THE LITTLE WOODED ISLAND COVE." Two cedar boat-pegs sit beside it.',give:{peg:4,berries:2}}
  ],
  doings:[
   {id:'dry-psalm',do:'borrow',x:0,z:1.0,y:.8,sound:'page',label:'Smooth a damp psalm sheet on the stump',
    lines:['You peel a gilt-edged leaf off the alder twigs and weight it flat with a pebble; black square notes shine clear in the sun.'],
    again:['The ink has dried crisp enough to hum a bar of plainsong right beside the creek. Pages saved here: {all}.'],
    rain:['You tuck the loose sheet dry beneath the cedar shingle before the drops blur the Latin.'],
    flag:'psalm-dried'},
   {id:'hear-beaver',do:'listen',x:-2.6,z:1.8,y:.5,sound:'splash',
    needs:'psalm-dried',shut:'Rescue a loose psalm sheet off the alders first.',
    label:'Sit quiet and listen to the beaver creek',
    lines:['Downstream a broad flat tail slaps the dark pool once, and cool water spills soft over peeled alder sticks.'],
    again:['A red-winged blackbird drops onto the dam logs and sings three clear notes right over the hush of the creek.'],
    night:['Only steady water over fresh cedar chips, and pale moonlight catching gilt paper on the bank.']}
  ]},

 {id:'stop-choir-cove',size:'stop',kind:'Sheltered island cache',on:'island',wild:true,
  name:'Hymnal Cove',x:-11865,z:305,yaw:0,r:15,
  sight:[[0,22,12],[0,-36,16]],
  text:'In a granite hollow on a wooded offshore island, a waxed parish crate rests dry on driftwood skids beside a cold lantern.',
  buildings:[],
  props:[
   {id:'hymnbox',type:'crates',custom:'south-echo-cliff',x:0,z:0,a:0},
   {id:'seat',type:'bench',x:-3,z:2,a:.5},
   {id:'canoe',type:'canoe',x:-4,z:5,a:.4},
   {id:'driftwood',type:'woodpile',x:3,z:-2,a:.2},
   {id:'lamp',type:'lantern',x:2,z:1,a:0}
  ],
  paths:[[0,-3,0,34,1.8],[0,1,-3,2,.9],[0,1,2,1,.9]],
  finds:[
   {id:'choir-books-found',x:0,z:0,y:.7,label:'Check the oilcloth-wrapped parish crate',text:'Every leather-bound hymnal of Sainte-Cécile sits crisp and dry inside! Tucked under the top strap is a grateful note from the fisherman along with six silver coins, ink, and a bottle of herbal cordial.',give:{gold:6,ink:2,cordial:1}}
  ],
  doings:[
   {id:'hum-first',do:'play',x:-.8,z:1.2,y:.8,note:2,order:1,label:'Hum the opening vespers note',
    lines:['A low steady D carries off the granite hollow and skims out across the quiet cove water.'],
    again:['The island granite catches the opening note rounder than before, warm against the pines.']},
   {id:'hum-second',do:'play',x:0,z:1.2,y:.8,note:5,order:2,label:'Hold the middle fourth',
    lines:['The second note rises cleanly through the cedar boughs, bright over the lapping shallows.'],
    again:['Your voice settles straight into the pocket between the cove rocks.']},
   {id:'hum-amen',do:'play',x:.8,z:1.2,y:.8,note:7,order:3,label:'Finish the island Amen',
    lines:['A clean clear fifth hangs over the driftwood skids and fades gently toward the far shore.'],
    again:['Three bars of Sainte-Cecile’s plainsong hold true across the water. Verses sung here: {all}.'],
    finish:'Three clean notes of Sainte-Cecile’s vespers drift out across the sheltered cove, and a loon answers long and clear from the far shoal.'},
   {id:'light-cove',do:'light',x:2,z:1,y:.9,sound:'lantern',label:'Light the cold cove lantern',
    lines:['A steady yellow flame wakes inside the glass and throws warm bars across the pulled-up canoe bow.'],
    again:['The dry wick catches at once; the little granite hollow glows snug against the lake wind.'],
    night:['Warm lantern light pools across the dark cove stones and marks the landing clean from the water.']}
  ]},

 // --- 13 OTHER ROAD STOPS ---
 {id:'stop-cider-press',size:'stop',kind:'Bush cider press',on:'bush',
   name:'The Wayside Cider Press',x:-19800,z:15300,yaw:0,r:22,
   text:'An iron-screw wooden apple press stands beneath a hemlock in the far north-west timber, smelling faintly of pressed pomace and late wasps.',
   sight:[[0,22,12]],
   buildings:[],
   props:[
    {type:'barrels',x:-2.4,z:0,a:.2},
    {type:'table',custom:'bush-cider-press',x:2.4,z:0,a:-.1},
    {type:'crates',x:0,z:-3,a:.4},
    {type:'lantern',x:-2.4,z:2.6,a:0}
   ],
   paths:[[0,-2,0,14,1.2]],
   finds:[
    {id:'cider-jug',x:2,z:0,y:.8,label:'Check the corked stoneware cider jug',text:'Left on the press bed with a tag reading "TRY A CUP, LEAVE A COPPER" sits a cool stoneware jug of spiced apple cordial and a clean sack of autumn berries.',give:{cordial:1,berries:3}}
   ]},

 {id:'stop-mile-stone',size:'stop',kind:'Carved milepost',on:'bush',
   name:'The Paris Milepost',x:-13100,z:14000,yaw:0,r:22,
   text:'A dressed grey granite post stands square in a southern bush opening, carved neatly on its face: STURGEON 7, PARIS 3,640. A rail fence and lantern keep the clearing tidy.',
   sight:[[0,22,12]],
   buildings:[],
   props:[
    {type:'stones',x:0,z:1,a:0},
    {type:'sign',x:3,z:1,a:-.2,text:'PARIS 3,640'},
    {type:'bench',x:-3,z:0,a:.3},
    {type:'crates',x:-2,z:-2,a:.2},
    {type:'lantern',x:2,z:-1,a:0},
    {type:'woodpile',x:4,z:-2,a:.3},
    {type:'fence',x:-5,z:-3.5,to:[5,-3.5]}
   ],
   paths:[[0,-3,0,14,1.5]],
   doings:[
    {id:'check-paris',do:'listen',x:0,z:2.2,label:'Trace the chiselled numbers on the post',
     lines:[
      'Deep V-cut lettering, still sharp at the edges. Somebody spent a full week on the zero.',
      'The arrow for Paris points straight into a thicket of alder.'
     ]}
   ],
   finds:[
    {id:'milepost-pocket',x:0,z:1,y:.6,label:'Inspect the carved niche behind the stone',text:'Someone wedged a travel-worn tin cup behind the granite slab containing three coins and a folded cake of maple oatcakes for whoever still has 3,640 miles to walk.',give:{gold:3,oatcakes:2}}
   ]},

 {id:'stop-weigh-beam',size:'stop',kind:'Timber steelyard',on:'bush',
   name:'The Cedar Weigh-Beam',x:-20700,z:11400,yaw:0,r:22,
   text:'A notched hardwood balance beam hangs from a sturdy frame in a quiet southern hollow, with smooth river cobbles stacked by weight underneath for checking fur bales.',
   sight:[[0,22,12]],
   buildings:[],
   props:[
    {type:'sawhorse',x:0,z:0,a:.2},
    {type:'stones',x:3,z:2,a:0},
    {type:'sign',x:-3,z:2,a:.1,text:'CHECK YOUR BALE'},
    {type:'lantern',x:-2.6,z:-1.5,a:0}
   ],
   paths:[[0,-2,0,14,1.2]],
   finds:[
    {id:'weigh-counterweight',x:3,z:2,y:.6,label:'Check the notched iron scale-weight',text:'Beside the river cobbles rests a spare forged iron bar and a bundle of tanned leather straps left by a freight teamster.',give:{bar:1,leather:2}}
   ]},

 {id:'stop-wash-boiler',size:'stop',kind:'Creekside wash-place',on:'road',
  name:'Copper-Boiler Crossing',x:-19595,z:-8250,yaw:2.85,r:20,
  text:'A bright line of flapping linen sheets snaps beside a steaming copper wash-boiler right on the road verge. A brisk creekside laundress stirs lye soap with a peeled spruce paddle.',
  sight:[[-1,26,18],[-24,34,10],[22,34,10]],
  buildings:[],
  props:[
   {id:'wash-line',type:'washing',x:-2.4,z:11.0,a:.18},
   {id:'copper-boiler',type:'kettle',custom:'copper-wash-boiler',x:1.0,z:12.2,a:0}
  ],
  paths:[[-.2,13.6,-.7,21.0,.7]],
  doings:[
   {id:'stoke-boiler',do:'light',x:1.0,z:13.8,sound:'sizzle',shared:true,flag:'boiler-stoked',
    label:'Feed dry cedar chips under the copper boiler',
    lines:[
     'Blue cedar smoke curls under the copper belly; the soapy suds roll up in a clean white plume scented with spruce.',
     'Boil {all} keeps the kettle singing loud enough to hear from the bend. Nora nods approvingly without dropping her paddle.',
     'Crisp sparks snap under the stones while the freshly hung linen lifts high in the warm draft.'
    ],
    rain:'Rain hisses off the hot copper rim, sending thick sweet-smelling steam straight across the road.',
    winter:'Frosty air turns the wash-boiler plume into a tall white beacon visible half a mile down the cut.'}
  ],
  finds:[
   {id:'boiler-linen',x:-2.2,z:12.4,y:.9,label:'Check the folded linen bundle on the stone',text:'Tucked under a clean granite weight sit two rolls of bleached linen dressing and a bar of pine-tar salve.',give:{dressing:2,salve:1}}
  ],
  people:[
   {id:'nora',name:'Nora MacAllister',sex:'f',age:49,craft:'creekside laundress',
    looks:'rolled linen sleeves, birch stirring paddle, red-knuckled hands and a crisp tartan scarf',temper:'brisk',
    day:[[6,'copper-boiler','boils linen'],[11,'wash-line','pins wet sheets'],[15,'copper-boiler','stirs lye suds'],[20,'wash-line','folds dry cloth']],
    lines:{
     hello:[
      'Step upwind of the suds if your boots are muddy! Soft creek water here beats every iron-rust well between Sturgeon Falls and Cache Bay.',
      'Throw a handful of dry cedar under the copper if you want to make yourself useful.',
      'Teamsters bring me shirts that can stand upright on their own and expect them back white as snow by supper.'
     ],
     again:[
      'Back again? Good, the wind swung west and the sheets dried in forty minutes flat.',
      'My copper kettle held its boil clean since you passed. Best fire-stone on the north road.'
     ],
     evening:['Sheets come off the line before dewfall or they smell like swamp alder all week.'],
     rain:['Free rinsing water from the sky, I say, so long as the fire stays under the belly.'],
     winter:['Boil them hot, hang them stiff as shingles, and knock the frost off indoors. Cleanest wash of the year.'],
     known:['There is a traveller who knows dry kindling from green poplar! Warm your hands by the copper.'],
     trouble:['Take that weapon three paces back from my clean sheets before I chase you with a boiling paddle!'],
     about:[
      'South on the Cache Bay road four bullfrogs own a whole pine horse trough and argue with every rider.',
      'Out on the bay shoal a lone storm-lantern post throws rainbow light off its cracked prism lens.'
     ]
    }}
  ]},

 {id:'stop-snow-gauge',size:'stop',kind:'Winter depth pole',on:'bush',
   name:'The Twelve-Foot Snow Gauge',x:-16600,z:-11700,yaw:0,r:22,
   text:'A tall cedar post painted in red and white foot bands rises out of a far south-west clearing, with a brass tack hammered at the nine-foot mark reading JAN 1894.',
   sight:[[0,22,12]],
   buildings:[],
   props:[
    {type:'flag',custom:'snow-gauge-mast',x:0,z:.6,a:0},
    {type:'bench',x:-2.8,z:2.4,a:.3}
   ],
   paths:[[0,-2,0,14,1.2]],
   doings:[
    {id:'read-snow-mark',do:'measure',x:0,z:2.4,sound:'creak',feet:9,label:'Check the brass winter depth tack',
     lines:[
      'Nine feet of snow in 1894. Your hand barely reaches the six-foot band from bare ground.',
      'Chalk mark {n} added near the bottom band. Nobody has beaten January 1894 yet.'
     ],
     winter:'The drift already buries the three-foot stripe.'}
   ],
   finds:[
    {id:'snow-gauge-tin',x:2,z:2,y:.9,label:'Open the weather-keeper’s record box',text:'Inside the tin tally box sit a pencil stub, a neat ledger of frost dates, two coins, and a warm bottle of willow-bark tea.',give:{gold:2,willowtea:2}}
   ]},

 {id:'stop-trough-frogs',size:'stop',kind:'Watering trough',on:'road',
  name:'Bullfrog Trough',x:-21410,z:-1665,yaw:-2.41,r:20,
  text:'A hollowed white-pine horse trough brims with cold spring water right off the Cache Bay verge. Two plump marsh ducks share the rim with four territorial bullfrogs.',
  sight:[[-5,25,18]],
  buildings:[],
  props:[
   {id:'frog-trough',type:'trough',x:-2.0,z:11.6,a:.1},
   {id:'water-hitch',type:'hitch',x:-5.0,z:11.0,a:.15}
  ],
  paths:[[-2.2,13.0,-3.6,20.0,.7]],
  beasts:[
   {kind:'duck',x:-.5,z:12.4,n:2,a:-.6}
  ],
  doings:[
   {id:'splash-trough',do:'call',x:-2.0,z:13.0,sound:'splash',shared:true,flag:'frogs-roused',
    label:'Dip a palm into the cold pine trough',
    lines:[
     'Four deep jug-o-rum bass notes answer from the mossy overflow while both ducks scold you from the rim.',
     'A green throat puffs right under your knuckles; {all} travellers have tried to water a horse here and lost the argument.',
     'Cold ripples spill over the cedar lip and trigger a three-second bullfrog chorus up the ditch.'
    ],
    rain:'Rain dimples the overflowing pine trough; the frogs sing twice as loud and refuse to yield an inch.',
    winter:'Clear ice seals the trough two inches thick; no frogs today, only frozen bubbles trapped under the rim.'}
  ],
  finds:[
   {id:'trough-pouch',x:-4.8,z:11.2,y:.6,label:'Check the bridle pouch hung on the hitch rail',text:'Someone unbuckled a spare leather saddlebag to water a horse and rode off without a packet of oatcakes, sweet juniper sprigs, and two coins.',give:{gold:2,oatcakes:1,juniper:2}}
  ]},

 {id:'stop-grindstone-bend',size:'stop',kind:'Sharpening clearing',on:'bush',
   name:'Grindstone Bend',x:-17500,z:-14800,yaw:0,r:22,
   text:'A foot-treadled sandstone wheel sits bolted to an oak frame in a quiet northern birch grove, with a tin drip-can hung over the rim for passing axe-men.',
   sight:[[0,22,12]],
   buildings:[],
   props:[
    {type:'grindstone',x:0,z:0,a:.2},
    {type:'stump',x:-3,z:1,a:0},
    {type:'woodpile',x:4,z:-2,a:.8},
    {type:'lantern',x:2.6,z:2.2,a:0}
   ],
   paths:[[0,-2,0,14,1.2]],
   finds:[
    {id:'grindstone-tools',x:-3,z:1,y:.7,label:'Check the waxed canvas tool roll',text:'Wedged in the fork behind the grindstone frame is a neat roll holding a hand file, a jar of tallow grease, and a spare iron wedge.',give:{tools:1,grease:2,wedge:1}}
   ]},

 {id:'stop-bee-bench',size:'stop',kind:'Roadside apiary',on:'road',
  name:'The Honesty Bee-Bench',x:-23340,z:4140,yaw:-2.38,r:18,
  text:'Four whitewashed beehives hum along the sunlit Thornweir verge beside an honesty coin-box and a cedar bench. An unhurried beekeeper watches who counts out fair change.',
  sight:[[-14,16,18]],
  buildings:[],
  props:[
   {id:'hives-west',type:'beehives',x:-6.2,z:5.3,a:.65},
   {id:'hives-east',type:'beehives',x:-3.8,z:6.6,a:.45},
   {id:'honesty-sign',type:'sign',x:-7.8,z:7.6,a:.75,text:'HONEY JAR · LEAVE WHAT IS FAIR'},
   {id:'bee-seat',type:'bench',x:-2.2,z:8.2,a:.35}
  ],
  paths:[[-5.6,7.4,-10.4,12.2,.7]],
  doings:[
   {id:'drop-coin',do:'knock',x:-7.0,z:8.2,answer:1,shared:true,flag:'honey-paid',
    label:'Clink a copper into the tin honesty box',
    lines:[
     'One honest copper rings against the bottom of the tin; the nearest hive steadies into a low golden hum.',
     'That makes {all} fair travellers counted in the tin. Eileen has left a tiny paper crown on the lid for whoever tips double.',
     'A soft metallic chime answers from inside the box; not a single bee rises from the landing board.'
    ],
    rain:'Rain drums on the tin lid while the bees stay dry inside their cedar roofs.',
    winter:'Frost rims the coin-slot; inside the quiet white hives the winter cluster barely murmurs.'}
  ],
  finds:[
   {id:'bee-bench-jar',x:-7.4,z:7.0,y:.7,label:'Check the sample shelf beside the coin-box',text:'Two neat beeswax cakes and a jar of pale clover honey-sugar sit wrapped in brown paper with a note: "MIND THE STRIPED LANDLORDS."',give:{sugar:2,salve:1}}
  ],
  people:[
   {id:'eileen',name:'Eileen O’Connor',sex:'f',age:58,craft:'beekeeper',
    looks:'veiled straw hat pushed back on her shoulders, beeswax-stained cuffs, sharp blue eyes',temper:'dry',
    day:[[6,'hives-west','checks brood boards'],[11,'bee-seat','renders wax'],[15,'hives-east','counts honey jars'],[20,'bee-seat','listens to hives']],
    lines:{
     hello:[
      'Leave what you think clover is worth. The bees never touch a man who pays square and never forget a thumb that cheats the tin.',
      'Stand easy, do not wave your arms. Ten thousand workers have better manners than most horse-traders.',
      'Best honey on the Thornweir road comes off fireweed in August, pale as gin and twice as persuasive.'
     ],
     again:[
      'Back for another jar? The bees knew your boots before you cleared the ditch.',
      'Tin box came out two pennies ahead since you passed. Somebody must have felt guilty.'
     ],
     evening:['Once the sun drops behind the pines they fold in for the night and sing like a kettle on low coals.'],
     rain:['Wet wings keep the girls indoors. Sit on the bench and enjoy the quiet while it lasts.'],
     winter:['Wrap the hives in tar paper and let them sleep on their own honey till the willows break.'],
     known:['There walks an honest coin-dropper. Take the back jar, it has the thickest comb.'],
     trouble:['Put that iron down before you rattle my hives, or you will outrun your own boots to the creek!'],
     about:[
      'North on the Cache Bay road four fat frogs have annexed a whole pine horse trough and won’t yield to a single mare.',
      'Down south in the timber a Finnish fellow splits cedar shakes on a shaving-horse clean as paper.'
     ]
    }}
  ]},

 {id:'stop-corduroy-patch',size:'stop',kind:'Roadworks clearing',on:'bush',
   name:'The Half-Laid Corduroy',x:-20600,z:-13000,yaw:0,r:22,
   text:'Freshly peeled cedar poles lie stacked beside a low hollow near the West Arm ridge where a parish gang knocked off for dinner and never fetched their sawhorse.',
   sight:[[0,22,12]],
   buildings:[],
   props:[
    {type:'woodpile',x:-2.2,z:0,a:.1},
    {type:'sawhorse',x:3,z:1,a:-.4},
    {type:'barrels',x:-4,z:-3,a:0},
    {type:'flag',x:3.4,z:-2.4,a:0}
   ],
   paths:[[0,-2,0,14,1.2]],
   finds:[
    {id:'corduroy-kit',x:3,z:1,y:.7,label:'Check the road-crew’s dinner bucket',text:'Inside a bright tin pail resting on the sawhorse sit two thick slices of cold venison bannock, timber pegs, and seasoned spruce billets.',give:{bannock:2,wood:3,peg:4}}
   ]},

 {id:'stop-stump-organ',size:'stop',kind:'Musical folly',on:'road',
  name:'The Six-Stump Organ',x:-18835,z:3175,yaw:.17,r:20,
  text:'Six hollow cedar stumps stand sawn in an open arc right beside the road like organ pipes, two maple mallets resting across the bass rim.',
  sight:[[2,56,6],[3,26,18],[26,34,10],[-20,34,10]],
  buildings:[],
  props:[
   {id:'pipe-1',type:'stump',custom:'cedar-pipe',x:-.75,z:12.6,a:.35},
   {id:'pipe-2',type:'stump',custom:'cedar-pipe',x:.25,z:11.6,a:.2},
   {id:'pipe-3',type:'stump',custom:'cedar-pipe',x:1.3,z:11.1,a:.07},
   {id:'pipe-4',type:'stump',custom:'cedar-pipe',x:2.4,z:11.1,a:-.07},
   {id:'pipe-5',type:'stump',custom:'cedar-pipe',x:3.45,z:11.6,a:-.2},
   {id:'pipe-6',type:'stump',custom:'cedar-pipe',x:4.45,z:12.6,a:-.35}
  ],
  paths:[[1.85,12.8,2.4,20,.75]],
  doings:[
   {id:'pipe-low',do:'play',x:-.5,z:13.5,note:0,order:1,sound:'note',
    label:'Strike the wide bass stump',
    lines:['A warm hollow boom rolls straight down the ditch and makes the birch leaves shiver.']},
   {id:'pipe-mid',do:'play',x:1.2,z:12.2,note:4,order:2,sound:'note',
    label:'Strike the middle cedar pipe',
    lines:['Dry cedar rings clean as a chapel bell across the verge.']},
   {id:'pipe-high',do:'play',x:2.6,z:12.2,note:7,order:3,sound:'note',
    label:'Strike the fifth pipe',
    lines:['A bright woody fifth lifts clear over the road.']},
   {id:'pipe-top',do:'play',x:4.2,z:13.5,note:12,order:4,sound:'note',flag:'stump-chord',shared:true,
    label:'Strike the slender treble stump',
    lines:['A crisp high octave answers from the narrowest hollow trunk.'],
    finish:'All six cedar hollows hum together down the road. On chord {all} a jay answers back from the spruce on the exact fifth.'}
  ],
  finds:[
   {id:'stump-organ-cache',x:-.2,z:12.8,y:.8,label:'Peer down the tallest hollow cedar pipe',text:'Someone dropped three shiny silver coins into the bass stump for luck, right on top of a folded packet of spruce-gum drops and a fine yarrow poultice.',give:{gold:3,gum:2,poultice:1}}
  ]},

 {id:'stop-hay-rack',size:'stop',kind:'Winter fodder crib',on:'road',
  name:'Clover Hay-Rack',x:-16580,z:2450,yaw:-3.03,r:15,
  sight:[[0,22,10]],
  text:'A tall slatted cedar hay crib built for winter logging teams still smells of cured timothy and red clover by the road.',
  buildings:[],
  props:[
   {id:'crib',type:'fence',custom:'south-hay-rack',x:0,z:0,a:0},
   {id:'trough',type:'trough',x:3,z:2,a:.3},
   {id:'cart',type:'cart',x:-4,z:-1,a:-.5}
  ],
  beasts:[{kind:'cow',x:3.0,z:-1.5,n:1}],
  paths:[[0,-2,0,22,1.1],[0,0,3,-1.5,.9],[0,0,-4,-1,.9]],
  finds:[
   {id:'hay-rack-sack',x:-4,z:-1,y:.7,label:'Pull the burlap oat-sack from under the hay',text:'Dry and untouched by mice inside a stitched canvas bag sit clean rolled oats, travel grain, and a brass horse-bell worth two coins.',give:{gold:2,grain:3,oatcakes:1}}
  ],
  doings:[
   {id:'fork-clover',do:'feed',x:0,z:1.2,y:.9,sound:'hay',label:'Pull a tuft of sweet red clover',
    lines:['Cured timothy and dried clover blossoms rustle loose from the slats, smelling sharply of July hayfields.'],
    again:['Golden hay-dust lifts into the road sun as you loosen a fuller armful. Bundles pulled here: {all}.'],
    winter:['Frosty clover snaps dry between your mittens, still sweet enough to draw every deer on the ridge.'],
    flag:'hay-pulled'},
   {id:'feed-cow',do:'feed',x:2.6,z:-.6,y:.9,sound:'moo',
    needs:'hay-pulled',shut:'Pull a fresh tuft of cured clover from the cedar crib first.',
    label:'Hold the clover out to the red road cow',
    lines:['She wraps a rough warm tongue neat around the hay, chews with slow dignity, and lets out a low grateful rumble.'],
    again:['The calm red cow remembers your bootstep and lowers her broad forehead straight toward your sleeve for a scratch.']}
  ]},

 {id:'stop-rail-anvil',size:'stop',kind:'Bush tinker block',on:'bush',
   name:'The Rail-Iron Anvil',x:-21400,z:-15200,yaw:0,r:22,
   text:'A four-foot length of cast-off steel rail sits spiked atop a broad tamarack block in a northern clearing, beside a small coal hearth worn bright by travelling smiths.',
   sight:[[0,22,12]],
   buildings:[],
   props:[
    {type:'stump',custom:'rail-anvil-forge',x:0,z:0,a:0},
    {type:'crates',x:3,z:-1,a:.3}
   ],
   paths:[[0,-2,0,14,1.2]],
   doings:[
    {id:'ring-rail',do:'ring',x:0,z:1.9,sound:'parry',label:'Tap the steel rail with a loose bolt',
     lines:[
      'A high clear note rings off the rail and carries straight across the spruce tops.',
      'Strike {n}. The steel hums under your knuckles for five full seconds.'
     ]}
   ],
   finds:[
    {id:'rail-anvil-box',x:3,z:-1,y:.6,label:'Open the tinker’s horseshoe nail box',text:'Inside a charred pine box lie spare steel bars, iron spikes, and a crisp lump of hardwood charcoal.',give:{nsteel:1,spikes:2,charcoal:2}}
   ]},

 {id:'stop-milk-stand',size:'stop',kind:'Cream-can stand',on:'road',
  name:'Number-Nine Milk Stand',x:-13295,z:1405,yaw:1.20,r:20,
  text:'A waist-high cedar milk stand painted cream-yellow waits right at the lane mouth beside a bold hand-lettered board. One speckled dairy cow chews calmly beside the platform.',
  sight:[[9,23,18]],
  buildings:[],
  props:[
   {id:'milk-table',type:'table',x:4.0,z:10.6,a:-.25},
   {id:'milk-sign',type:'sign',x:1.4,z:11.6,a:-.15,text:'STAND NO. 9 · LEAVE CANS RIGHT SIDE UP'}
  ],
  paths:[[4.4,12.0,7.2,18.6,.7]],
  beasts:[
   {kind:'cow',x:6.3,z:9.8,n:1,a:-.9}
  ],
  doings:[
   {id:'turn-can',do:'turn',x:4.2,z:12.0,shared:true,flag:'milk-can-turned',
    label:'Set the overturned tin cream-can upright',
    lines:[
     'The heavy tin cream-can settles with a bright hollow clank; the speckled cow blinks once and shifts her cud.',
     'Turn {all}: someone already tipped it back upside-down as a joke, and you right it again with a crisp brass chime.',
     'Sunlight flashes cleanly off the scoured tin lid, visible clear down the butter-wagon lane.'
    ],
    rain:'Rain pings a steady tin tattoo on the upturned bottom before you flip it square.',
    winter:'Frosty tin sticks a heartbeat to your glove before clicking smartly upright on the frozen planks.'}
  ],
  finds:[
   {id:'milk-stand-note',x:4.0,z:11.4,y:.9,label:'Lift the overturned tin cream-can',text:'Under the tin lid sit a fresh paper parcel of warm bannock, a small pot of spruce tonic, and two coins left as change by the creamery driver.',give:{gold:2,bannock:2,tonic:1}}
  ]},

 // --- 9 OTHER SHORE / ISLAND STOPS ---
 {id:'stop-ice-saw',size:'stop',kind:'Winter ice tripod',on:'shore',
  name:'The Ice-Harvester’s Tripod',x:-15140,z:-8930,yaw:5.50,r:15,
  text:'Three peeled spruce poles lashed in a tripod overlook the quiet north cove, still holding heavy iron ice-tongs and a notched skidway for hauling February lake-blocks ashore.',
  buildings:[],
  props:[
   {type:'sawhorse',x:0,z:0,a:.3},
   {type:'sledge',x:-4,z:2,a:-.2},
   {type:'woodpile',x:4,z:-1,a:.5}
  ],
  paths:[[0,1,0,24,1.1],[0,1,-2.2,1.6,1.0]],
  finds:[
   {id:'ice-saw-gear',x:-4,z:2,y:.6,label:'Check the canvas tool-sack on the ice sledge',text:'Wrapped in dry oiled duck cloth sit a sharpened iron bar, timber wedges, and a tin of tallow grease to keep saws from rusting.',give:{bar:1,wedge:1,grease:2}}
  ]},

 {id:'stop-boom-anchor',size:'stop',kind:'Boom ringbolt',on:'shore',
  name:'The Great Boom Ringbolt',x:-11400,z:-7920,yaw:4.45,r:15,
  text:'A wrist-thick iron ringbolt driven deep into shore granite once anchored forty thousand drifting pine logs above the Sturgeon mouth, its chain links polished smooth by wave-tug.',
  buildings:[],
  props:[
   {type:'stones',x:0,z:1,a:0},
   {type:'barrels',x:-3,z:-1,a:.4},
   {type:'lantern',x:3,z:2,a:0}
  ],
  paths:[[0,-2,0,24,1.1]],
  finds:[
   {id:'boom-anchor-stash',x:-3,z:-1,y:.7,label:'Inspect the riverman’s tarred keg',text:'Stowed high above floodwater sit two coils of spruce gum pitch, iron spikes, and a dry lunch of smoked whitefish.',give:{gum:2,spikes:2,whitefish:1}}
  ]},

 {id:'stop-caviar-sieve',size:'stop',kind:'Fishery washing frame',on:'shore',
  name:'The Roe-Sieve Bench',x:-20155,z:-8290,yaw:2.09,r:15,
  text:'A narrow cedar washing table with fine horsehair mesh screens overlooks the clear north shoal where sturgeon fishermen gently rub roe loose before salting.',
  buildings:[],
  props:[
   {type:'table',x:0,z:0,a:.1},
   {type:'fishrack',x:-4,z:1,a:-.3},
   {type:'barrels',x:4,z:0,a:0},
   {type:'canoe',x:-4,z:4,a:.5},
   {type:'crates',x:2,z:-2,a:.2},
   {type:'lantern',x:2,z:2,a:0}
  ],
  paths:[[0,-3,0,24,1.8]],
  finds:[
   {id:'caviar-sieve-jar',x:0,z:0,y:.8,label:'Check the cold brine keg beside the mesh',text:'Sealed inside a small hardwood keg packed with damp moss sit fresh lake fish, seasoned mapletrout, and three silver coins left in a salt-dish.',give:{gold:3,fish:2,mapletrout:1}}
  ]},

 {id:'stop-duck-punt',size:'stop',kind:'Marsh hunting punt',on:'shore',
  name:'Cattail Punt Landing',x:-19609,z:-4387,yaw:0.79,r:16,
  text:'A reed-green hunting punt lies pulled right onto the quiet sedge waterline, surrounded by three live mallards who have settled in among the wooden decoys.',
  sight:[[0,20,18],[0,-16,14]],
  buildings:[],
  props:[
   {id:'marsh-punt',type:'canoe',x:0,z:1.2,a:.2}
  ],
  paths:[[-2.5,-6.0,-.4,-.6,.6]],
  beasts:[
   {kind:'duck',x:-2.0,z:2.2,n:3,a:.5}
  ],
  doings:[
   {id:'call-marsh',do:'call',x:1.4,z:1.4,sound:'note',shared:true,flag:'marsh-called',
    label:'Blow the cedar duck-call on the thwart',
    lines:[
     'Three raspy notes roll over the reeds; the three real mallards by the bow quack back indignantly and do not fly an inch.',
     'Call {all}: two distant wings whistle out of the bay and flare low over the wooden decoys.',
     'A soft wooden chuckle echoes across the shallow water while the cattails sway in the breeze.'
    ],
    rain:'Rain patters along the flat punt bottom; the three mallards tuck their bills and ignore every note.',
    winter:'Thin skim-ice rims the bow; your call carries sharp and dry across the frozen marsh.'}
  ],
  finds:[
   {id:'duck-punt-box',x:-1,z:.2,y:.6,label:'Open the oiled cedar shell-box',text:'Dry brass shotgun shells, loose black powder, and a warm flask of spruce beer sit neatly cushioned in dry cattail fluff.',give:{shot:8,powder:1,sprucebeer:1}}
  ]},

 {id:'stop-eel-weir',size:'stop',kind:'Stone fish weir',on:'shore',
  name:'Willow-Wattle Fish Weir',x:-21100,z:-681,yaw:2.72,r:15,
  sight:[[0,20,18],[0,-12,12]],
  bare:[[0,4.2,2.6],[1.2,3.4,2.0]],
  text:'Low V-shaped lines of stacked river cobbles and woven willow hurdles jut from the shore into clear shallows, channelling pickerel and eels straight toward a basket trap.',
  buildings:[],
  props:[
   {type:'stones',x:1.4,z:3.8,a:.1},
   {type:'nets',custom:'eel-weir-creel',x:0,z:4.4,a:-.15},
   {type:'fishrack',x:2.6,z:-1.4,a:.2}
  ],
  paths:[[0,2.6,0,-9,1.0]],
  finds:[
   {id:'eel-weir-basket',x:0,z:4.0,y:.55,label:'Lift the woven willow creel',text:'Two fat fresh pickerel flop inside the wet willow trap alongside a dry packet of braided twine and spit-roasted fish left on the smoking rack.',give:{fish:3,spitfish:1}}
  ]},

 {id:'stop-lighthouse-lens',size:'stop',kind:'Shoal beacon post',on:'island',
  name:'Lantern-Glass Shoal',x:-16250,z:-2028,yaw:2.75,r:16,
  text:'A lone tall storm-lantern post stands bolted into bare granite right above the shoal water, its cracked glass prism throwing bright bars across the rock.',
  sight:[[0,20,18],[0,-16,14]],
  buildings:[],
  props:[
   {id:'shoal-beacon',type:'lantern',custom:'shoal-beacon-lens',x:0,z:0,a:0},
   {type:'stones',x:-2.1,z:1.1,a:.35}
  ],
  paths:[[-.6,-5.5,-.2,-1.4,.55]],
  doings:[
   {id:'trim-beacon',do:'light',x:0,z:1.9,sound:'lantern',shared:true,flag:'shoal-trimmed',
    label:'Trim the cracked-prism beacon wick',
    lines:[
     'The brass thumb-wheel catches and the flame steadies bright amber, throwing a clean rainbow bar across the wet granite.',
     'Trim {all}: clean soot off the chipped prism and the beam reaches half a mile out over the dark shoals.',
     'Coal-oil catches with a soft whisper; gulls lift off the outer rock and circle once.'
    ],
    rain:'Rain steams off the warm iron hood while the prism throws shivering rainbows onto the slick stone.',
    night:'Instantly the cracked prism cuts two bright spokes straight out across black Nipissing water.'}
  ],
  finds:[
   {id:'beacon-oil-tin',x:-1.5,z:1,y:.6,label:'Check the keeper’s soldered oil chest',text:'Packed in excelsior shavings sit two full tins of clear coal-oil, spare cotton lamp-wicks, and a glowing firepot kept for signal flares.',give:{oil:3,firepot:1}}
  ]},

 {id:'stop-heron-perch',size:'stop',kind:'Bird-watcher blind',on:'island',wild:true,
  name:'Blue-Heron Point',x:-21195,z:1610,yaw:-2.75,r:15,
  sight:[[0,22,12],[0,-16,12]],
  text:'A woven cedar-bough blind faces a silver pine snag where great blue herons dry their wings each morning.',
  buildings:[],
  props:[
   {id:'snag',type:'stones',custom:'south-heron-snag',x:0,z:0,a:0},
   {id:'glass',type:'telescope',x:1.4,z:1.2,a:.1},
   {id:'seat',type:'bench',x:-2,z:-1,a:.4},
   {id:'easel',type:'easel',x:3,z:0,a:-.3}
  ],
  paths:[[0,-2,0,26,1.1],[0,1,-2,-1,.9],[0,1,3,0,.9]],
  finds:[
   {id:'heron-sketch-tin',x:3,z:0,y:.8,label:'Inspect the brass watercolour box',text:'Inside a naturalist’s tin sit charcoal pencils, a bottle of India ink, dried juniper berries, and two silver coins wedged behind a feather study.',give:{gold:2,ink:2,juniper:2}}
  ],
  doings:[
   {id:'glass-snag',do:'measure',x:0,z:1.8,y:1.1,sound:'heron',label:'Sight the silver snag through the spyglass',
    lines:['Through the brass lens, a great blue heron stands motionless on the bleached limb, yellow eye locked on the bright shallows below.'],
    again:['She opens slate-blue wings four feet wide in the morning sun, shakes three silver drops free, and folds them tight again. Sightings noted: {all}.'],
    rain:['In the steady squall she pulls her long neck down into her grey shoulders like a folded umbrella and waits it out.'],
    flag:'heron-sighted'},
   {id:'sit-blind',do:'sit',x:-2,z:-1,y:.48,a:.4,sound:'wings',
    needs:'heron-sighted',shut:'Glass the bleached pine snag first so you do not startle the birds.',
    label:'Sit quiet inside the cedar blind',
    lines:['Slow wide wingbeats sweep past the sedge point, silent except for the soft rush of air off grey primary feathers.'],
    again:['You sit motionless behind the woven cedar boughs while ripples turn gold around the heron’s stilts.']}
  ]},

 {id:'stop-canoe-crib',size:'stop',kind:'Winter boat rack',on:'island',wild:true,
  name:'Cedar Canoe Crib',x:-22380,z:435,yaw:1.96,r:15,
  sight:[[0,22,12],[0,-16,12]],
  text:'Four notched cedar crotches form a dry boat-cradle above spring ice, holding an overturned bark canoe and ash paddles.',
  buildings:[],
  props:[
   {id:'canoe',type:'canoe',custom:'south-canoe-crib',x:0,z:0,a:0},
   {id:'horse',type:'sawhorse',x:0,z:3,a:0},
   {id:'cedarstack',type:'woodpile',x:-4,z:-2,a:.6},
   {id:'seat',type:'bench',x:3.2,z:1.2,a:-.5}
  ],
  paths:[[0,-2,0,28,1.1],[0,1,3.2,1.2,.9],[0,0,-4,-2,.9]],
  finds:[
   {id:'canoe-crib-kit',x:0,z:0,y:.7,label:'Check the gum-patching kit under the gunwale',text:'Tied neatly to the centre thwart are hard cakes of spruce pitch, deer tallow, birchbark strips, and six hand-carved maple boat-pegs.',give:{gum:3,grease:1,peg:6}}
  ],
  people:[
   {id:'rowland',name:'Rowland Harbison',sex:'m',age:61,craft:'canoe mender',
    looks:'pitch-blackened thumbs, crooked cedar-bark hat, bone awl tucked in his wool vest',temper:'calm',
    day:[[6,[0,2.1],'checks seams'],[10,'horse','melts spruce gum'],[15,'cedarstack','splits ribs'],[19,'seat','carves paddles']],
    lines:{
     hello:[
      'Never store a bark canoe flat on wet moss. Lift her clean onto cedar crotches where the wind dries the lashings and the mice cannot climb.',
      'Good winter-peeled birchbark and spruce root will outlast two cedar skiffs if you respect the rocks at the French mouth.'
     ],
     again:[
      'Seams stayed tight through the last squall. Give the bow hull a gentle tap and hear how dry she rings.',
      'Spruce gum needs just enough deer tallow to flex in cold water without cracking on the first shoal.'
     ],
     evening:[
      'Best hour on the river mouth is dusk, when the breeze dies and a sixteen-foot hull glides without a whisper.'
     ],
     rain:[
      'Rain swells cedar planking tight, though it makes heating pitch a stubborn job.'
     ],
     winter:[
      'Ice piles six feet high on this islet in March. Up on those crotches she rides dry above every floe.'
     ],
     known:[
      'You have a gentle knuckle on bark. Help me smooth the bow pitch if you have a minute.'
     ],
     trouble:[
      'A muskie fisherman dragged a tin kettle across my freshly gummed keel last month and blamed the rocks.'
     ],
     about:[
      'Mended voyageur hulls and river canoes forty seasons. A quiet seam never leaks and never brags.'
     ]
    }}
  ],
  doings:[
   {id:'sound-hull',do:'knock',x:0,z:1.4,y:.8,sound:'wood',label:'Tap the overturned birchbark hull',
    lines:['The curved golden bark answers like a taut spruce drum, dry and sound from bow stem to centre thwart.'],
    again:['Rowland listens with one eye shut and nods once: not a loose rib or cracked root anywhere. Checks logged: {all}.'],
    flag:'hull-checked'},
   {id:'smooth-pitch',do:'turn',x:0,z:3.3,y:.8,sound:'sizzle',
    needs:'hull-checked',shut:'Sound the birchbark hull first to see whether every seam holds tight.',
    label:'Warm a dab of spruce pitch on the seam',
    lines:['Clean resin smoke curls off the black spruce gum as you press a glossy black bead smooth across the root lashing.'],
    again:['The patched seam shines dark and supple as wet seal-hide, ready for the French River rapids.']}
  ]},

 {id:'stop-barge-keel',size:'stop',kind:'Wrecked scow ribs',on:'island',
  name:'Old Scow Ribs',x:-13600,z:-2375,yaw:2.88,r:15,
  text:'The sun-silvered oak ribs of a retired timber scow curve out of the granite cobble shore like a stranded whale, fitted with a neat driftwood bench and fire-ring by passing boatmen.',
  buildings:[],
  props:[
   {type:'bench',x:0,z:0,a:.2},
   {type:'fire',x:2,z:3,a:0},
   {type:'barrels',x:-3,z:-2,a:-.4}
  ],
  paths:[[0,-2,0,28,1.1]],
  finds:[
   {id:'barge-keel-locker',x:-3,z:-2,y:.7,label:'Reach behind the oak bow-knee',text:'Tucked dry inside the curved bow timber sit a sealed tin of pemmican, a sharp throwing knife, and four silver coins.',give:{gold:4,pemmican:2,throwknife:1}}
  ]},

 // --- 13 OTHER BUSH STOPS ---
 {id:'stop-beaver-canal',size:'stop',kind:'Bush sledway',on:'bush',
  name:'The Beaver-Meadow Canal',x:-23260,z:-13500,yaw:2.98,r:15,
  text:'A straight, hand-dug shallow trench lined with mossy cedar skids cuts cleanly through a remote alder swale where winter loggers once floated pine bolts across the marsh.',
  buildings:[],
  props:[
   {type:'footbridge',x:0,z:1,to:[0,5]},
   {type:'woodpile',x:-4,z:-1,a:.7},
   {type:'stump',x:4,z:2,a:0}
  ],
  paths:[[0,-3,0,10,1.0]],
  finds:[
   {id:'beaver-canal-cache',x:-4,z:-1,y:.7,label:'Check the hollowed skid-end',text:'Tucked dry beneath a cedar slab lie two forged timber wedges, a bundle of cured pelts, and a spare iron trap.',give:{wedge:2,pelt:1,snare:2}}
  ]},

 {id:'stop-fire-tower-stump',size:'stop',kind:'Burned lookout footing',on:'bush',
  name:'Charred Lookout Footing',x:-18400,z:-12680,yaw:-1.70,r:15,
  text:'Four massive scorched hemlock corner-posts mark where an early fire-watch platform caught lightning ten summers ago, overlooking miles of green second-growth pine.',
  buildings:[],
  props:[
   {type:'stump',x:-2,z:-2,a:0},
   {type:'stump',x:2,z:2,a:.4},
   {type:'stones',x:0,z:0,a:0},
   {type:'telescope',x:1,z:-1,a:.6}
  ],
  paths:[[0,-3,0,9,1.0]],
  finds:[
   {id:'lookout-brass-box',x:0,z:0,y:.7,label:'Lift the charred iron survey-plate',text:'Beneath the lightning-scarred compass plate sits a dry tin box holding a glass spy-lens worth four coins, fire-arrows, and dry charcoal.',give:{gold:4,firearrow:3,charcoal:2}}
  ]},

 {id:'stop-maple-trough',size:'stop',kind:'Sap-collecting trough',on:'bush',
  name:'The Basswood Sap Trough',x:-16600,z:-13560,yaw:1.74,r:15,
  text:'An eight-foot basswood trunk hollowed smoothly with a hand adze rests beneath three ancient sugar maples, surrounded by wooden spiles and stacked cedar sap-buckets.',
  buildings:[],
  props:[
   {type:'trough',x:0,z:0,a:.2},
   {type:'barrels',x:-3,z:2,a:0},
   {type:'woodpile',x:4,z:-1,a:-.5}
  ],
  paths:[[0,-3,0,9,1.0]],
  finds:[
   {id:'maple-trough-cakes',x:-3,z:2,y:.7,label:'Check the lidded birch-bark sap-pail',text:'Wrapped in dry maple leaves sit two dark cakes of hard sugar, a seasoned hard-maple billet, and a jar of sweet sap cordial.',give:{sugar:2,maple:1,cordial:1}}
  ]},

 {id:'stop-lime-pit',size:'stop',kind:'Fossil quarry cut',on:'bush',
  name:'Shell-Rock Quarry Cut',x:-12800,z:-11440,yaw:-.10,r:15,
  text:'A stepped shelf of pale grey limestone banded with ancient fossil shells cuts into the north-east slope, bordered by squared stone blocks waiting for a winter sleigh.',
  buildings:[],
  props:[
   {type:'stones',x:0,z:0,a:.1},
   {type:'sledge',x:4,z:2,a:-.4},
   {type:'crates',x:-3,z:-1,a:.3}
  ],
  paths:[[0,-3,0,9,1.0]],
  finds:[
   {id:'quarry-shell-stone',x:-3,z:-1,y:.6,label:'Inspect the mason’s specimen crate',text:'Alongside dressed limestone blocks lie a smooth lump of green soapstone, a bright garnet crystal, and a steel chisel.',give:{stone:3,soapstone:1,garnet:1}}
  ]},

 {id:'stop-charcoal-mound',size:'stop',kind:'Potash leach hopper',on:'bush',
  name:'The Ash-Leach Hopper',x:-21460,z:-5780,yaw:1.02,r:15,
  text:'A V-shaped cedar-slat ash hopper sits propped above a carved dripping-trough in a quiet maple hollow, where early settlers leached hardwood ashes into strong lye for bush soap.',
  buildings:[],
  props:[
   {type:'trough',x:0,z:1,a:.2},
   {type:'kettle',x:3,z:-1,a:0},
   {type:'woodpile',x:-4,z:0,a:.9}
  ],
  paths:[[0,-3,0,9,1.0]],
  finds:[
   {id:'ash-hopper-soap',x:3,z:-1,y:.7,label:'Check the dry soap-keg beneath the kettle',text:'Three clean cakes of scented birch-ash soap, a pot of healing yarrow salve, and a sack of dry hardwood charcoal sit neatly covered by bark.',give:{salve:2,charcoal:2,yarrow:2}}
  ]},

 {id:'stop-wolf-den-ridge',size:'stop',kind:'Granite ridge overhang',on:'bush',
  name:'Bone-Ledge Overhang',x:-22540,z:-2380,yaw:-2.38,r:15,
  text:'A sun-warmed pink granite ledge overlooks a silent spruce gully, scattered with sun-bleached moose ribs and a handful of green-tarnished brass rifle shells.',
  buildings:[],
  props:[
   {type:'stones',x:0,z:0,a:.4},
   {type:'stump',x:-3,z:2,a:0},
   {type:'trap',x:3,z:1,a:-.2}
  ],
  paths:[[0,-3,0,9,1.0]],
  finds:[
   {id:'wolf-ridge-pouch',x:0,z:0,y:.6,label:'Search the dry crevice beneath the overhang',text:'Wedged deep out of the rain sits a hunter’s lost leather pouch holding six broadhead arrows, a clean deer hide, and a smoked venison strip.',give:{broadhead:6,hide:1,venison:1}}
  ]},

 {id:'stop-shingle-horse',size:'stop',kind:'Bush shingle-bench',on:'bush',
  name:'Cedar Shingle-Horse',x:-23180,z:8580,yaw:-1.86,r:16,
  text:'A heavy timber shaving-horse sits beside a tall fragrant rick of split cedar bolts in a sunlit bush opening. A quiet shingle-maker draws razor-clean roof shakes.',
  sight:[[0,22,16]],
  buildings:[],
  props:[
   {id:'shingle-horse',type:'sawhorse',custom:'south-shingle-horse',x:.4,z:0,a:.15},
   {id:'cedar-rick',type:'woodpile',x:-2.8,z:-.8,a:.35}
  ],
  paths:[[4.2,9.5,1.2,1.6,.7]],
  doings:[
   {id:'split-shake',do:'turn',x:.4,z:1.9,sound:'split',shared:true,flag:'shake-split',
    label:'Rive a fresh cedar shake with the froe',
    lines:[
     'Straight red cedar parts with one sweet crisp crack; a curling ribbon of resinous scent drifts straight into the spruce.',
     'Shake {all} drops straight onto Matti’s drying stack; he sights down the grain and grunts once in approval.',
     'The iron froe bites clean without a single knot, leaving a silky tapered shingle bright as copper.'
    ],
    rain:'Wet cedar splits twice as smooth; fragrant red chips pile bright against the dark needles.',
    winter:'Frozen heartwood pops sharp as a pistol shot and leaves glass-smooth grain.'}
  ],
  finds:[
   {id:'shingle-horse-bundle',x:-2.8,z:-.8,y:.7,label:'Check the tied cedar shake bundle',text:'Tucked dry inside the split shakes sit a well-balanced hand froe, clean cedar lumber, and six straight boat-pegs.',give:{tools:1,wood:3,peg:6}}
  ],
  people:[
   {id:'matti',name:'Matti Korhonen',sex:'m',age:59,craft:'shingle-maker',
    looks:'cedar shavings caught in his wool vest, curved drawknife, calm grey eyes',temper:'quiet',
    day:[[6,'shingle-horse','rives cedar shakes'],[12,'cedar-rick','stacks dry bolts'],[15,'shingle-horse','shaves roof taper'],[20,'cedar-rick','ties shake bundles']],
    lines:{
     hello:[
      'Good cedar tells you where it wants to split. Fight the grain and you only make kindling.',
      'Try the froe if you like. One light tap with the club, never muscle.',
      'A hand-riven shake sheds rain forty years; a sawn board drinks water and rots in ten.'
     ],
     again:[
      'Your last shake laid flat on the stack without a twist. Rare hand.',
      'Smell that red heartwood? Better than any church incense.'
     ],
     evening:['Last daylight shows every hair of grain along the knife edge.'],
     rain:['Green cedar loves wet weather; splits clean as butter in a drizzle.'],
     winter:['Haul the bundles out on snow-crust in February. No mud, no blackflies.'],
     known:['Good hands for wood. Take a dry bolt if your roof leaks.'],
     trouble:['Put iron away here. Shingle bush is quiet work.'],
     about:[
      'North on the Thornweir road an Irish woman lets ten thousand bees keep her honesty box.',
      'East in the bush there is a cold cedar spring box where a big bay horse drinks by himself.'
     ]
    }}
  ]},

 {id:'stop-blueberry-rock',size:'stop',kind:'Granite berry bald',on:'bush',wild:true,
  name:'Blueberry Bald',x:-21400,z:9160,yaw:2.46,r:15,
  sight:[[0,24,14],[0,-12,12]],
  text:'A broad dome of warm pink granite breaks clear of the southern jack-pines, carpeted in wild blueberries and sunlit lichen.',
  buildings:[],
  props:[
   {id:'dome',type:'stones',custom:'south-berry-dome',x:0,z:0,a:0},
   {id:'basket',type:'crates',x:2,z:1,a:.3},
   {id:'seat',type:'bench',x:-3,z:-1,a:-.2}
  ],
  paths:[[0,-3,0,9,1.0],[0,0,-3,-1,.9],[0,0,2,1,.9]],
  finds:[
   {id:'blueberry-basket',x:2,z:1,y:.6,label:'Fill your pouch from the sun-warmed bushes',text:'Fat dusty-blue berries hang thick across the granite ledge, and under the bark basket sits a tin of blueberry grunt and a jar of sweet sugar.',give:{berries:4,grunt:1,sugar:1}}
  ],
  doings:[
   {id:'pick-berries',do:'feed',x:2,z:1.8,y:.6,sound:'food',label:'Scoop warm wild blueberries off the ledge',
    lines:['Dusty-blue berries burst warm and sharp on your tongue, staining both thumbs deep purple in the pink-rock sun.'],
    again:['The sunny southern pocket ripened sweeter since your last visit. Handfuls gathered on this bald: {all}.'],
    winter:['Dry red berry leaves rattle stiff over pale snow-crusted granite, keeping the summer scent in the twigs.'],
    flag:'berries-picked'},
   {id:'sit-bald',do:'sit',x:-3,z:-1,y:.48,a:-.2,sound:'songbird',
    needs:'berries-picked',shut:'Gather a handful of warm berries off the pink granite first.',
    label:'Sit on the open granite bald',
    lines:['Heat rises straight out of the bare pink stone while white-throated sparrows whistle clear across miles of jack-pine.'],
    again:['You sit without hurry, watching hawk shadows drift across the lichen and blue ridges stacking south.']}
  ]},

 {id:'stop-saw-pit',size:'stop',kind:'Whip-saw trench',on:'bush',wild:true,
  name:'The Pine Saw-Pit',x:-19220,z:9640,yaw:-.54,r:15,
  sight:[[0,22,12]],
  text:'Squared white-pine stringers span a timber-cribbed trench in the south bush, holding a half-sawn heart-pine beam on iron dogs.',
  buildings:[],
  props:[
   {id:'pit',type:'sawhorse',custom:'south-saw-pit',x:0,z:0,a:0},
   {id:'timber',type:'woodpile',x:4,z:1,a:.4},
   {id:'block',type:'stump',x:-4,z:-1,a:0},
   {id:'sledge',type:'sledge',x:-3,z:2,a:.4},
   {id:'box',type:'crates',x:3,z:-2,a:-.2}
  ],
  paths:[[0,-3,0,14,1.8],[0,0,3,-2,.9],[0,0,-4,-1,.9]],
  finds:[
   {id:'saw-pit-box',x:-4,z:-1,y:.7,label:'Check the pit-man’s sawdust-dusted box',text:'Inside sit a pair of heavy iron saw-dogs, three split pine planks, and a clean cloth handkerchief wrapping three silver coins.',give:{gold:3,wood:3,wedge:1}}
  ],
  people:[
   {id:'malcolm',name:'Malcolm Dunmore',sex:'m',age:58,craft:'pit sawyer',
    looks:'white pine sawdust across his cap brim, chalk-line spool on his belt, steady broad shoulders',temper:'steady',
    day:[[6,[0,2.4],'sets saw-dogs'],[10,'timber','snaps chalk line'],[15,'box','files teeth'],[19,'block','sweeps sawdust']],
    lines:{
     hello:[
      'Top-man steers the blue chalk line; bottom-man eats pine dust and keeps the rhythm. Thirty years up top and my boots still know every knot by feel.',
      'Step around the cribbed edge. That heart-pine baulk is clear sixteen-inch timber, not a shake in it from butt to crown.'
     ],
     again:[
      'Saw teeth are fresh-filed and singing clean today. Lend a steady arm on the top tiller if you have five minutes.',
      'A good whipsaw sounds like rain on dry cedar when both ends pull true.'
     ],
     evening:[
      'I wedge the kerf open with a dry maple block at sunset so night damp never pinches the blade.'
     ],
     rain:[
      'Wet pine sawdust packs heavy in the pit, so I sit under the spruce and file every gullet bright.'
     ],
     winter:[
      'Winter is when the sleigh teams come straight down the frozen swale to haul every board I stacked since May.'
     ],
     known:[
      'You pulled even last time without crowding the line. Ready for three more strokes?'
     ],
     trouble:[
      'A green partner tried cutting downhill without dogs last autumn and pinched a seven-foot blade solid till noon.'
     ],
     about:[
      'Sawed floor planks for three chapels and two barns before steam mills reached the lake. Hand-sawn pine never cups.'
     ]
    }}
  ],
  doings:[
   {id:'draw-whipsaw',do:'turn',x:0,z:1.2,y:.8,sound:'saw',label:'Pull three strokes on the long whipsaw',
    lines:['The wide steel blade bites smooth and rhythmic down the blue chalk line, showering pale sweet sawdust into the pit.'],
    again:['Malcolm matches your stroke without a word; the kerf advances three clean inches straight as a ruler. Cuts pulled: {all}.'],
    flag:'baulk-sawn'},
   {id:'snap-chalk',do:'measure',x:2.8,z:-1.2,y:.8,sound:'snap',
    needs:'baulk-sawn',shut:'Pull three strokes on the whipsaw first so you feel the heart-pine grain.',
    label:'Snap a fresh chalk line down the baulk',
    lines:['You stretch the blue cord tight, pluck once, and leave a razor-straight carpenter’s line down sixteen feet of white pine.'],
    again:['Not a hair off square from end to end; Malcolm taps the iron saw-dog snug and grins.']}
  ]},

 {id:'stop-bark-pile',size:'stop',kind:'Hemlock bark stack',on:'bush',
  name:'Cured Hemlock Bark-Stack',x:-17600,z:4580,yaw:-1.38,r:15,
  text:'Four-foot curls of reddish hemlock bark lie corded breast-high under slanted spruce slabs to cure dry for the winter haul down to Gideon’s bark yard.',
  buildings:[],
  props:[
   {type:'woodpile',x:0,z:0,a:.2},
   {type:'hides',x:-3,z:2,a:-.3},
   {type:'stump',x:4,z:-1,a:0}
  ],
  paths:[[0,-3,0,9,1.0]],
  finds:[
   {id:'bark-pile-peeler',x:0,z:0,y:.8,label:'Reach beneath the top waterproof bark slab',text:'Kept bone-dry under the curved bark roof are cured deer leather, medicinal hemlock needles, and a heavy spudding tool.',give:{leather:2,hemlock:3,tools:1}}
  ]},

 {id:'stop-spring-box',size:'stop',kind:'Woodland spring box',on:'bush',
  name:'Cold-Cedar Spring Box',x:-15080,z:4900,yaw:.30,r:16,
  text:'A tall moss-velveted cedar spring-well stands over a bubbling cold woodland vein in a quiet clearing. One loose bay horse stands calmly beside the overflow.',
  sight:[[0,22,16]],
  buildings:[],
  props:[
   {id:'cedar-well',type:'well',x:0,z:0,a:0}
  ],
  paths:[[-4.5,9.0,-1.0,1.6,.65]],
  beasts:[
   {kind:'horse',x:2.6,z:.6,n:1,a:-.8}
  ],
  doings:[
   {id:'dip-spring',do:'feed',x:0,z:1.7,sound:'splash',shared:true,flag:'spring-dipped',
    label:'Draw a tin dipper from the cold cedar spring',
    lines:[
     'Icy sweet water rings against the bright tin; the bay horse dips his muzzle beside the overflow and blows a soft contented sigh.',
     'Dipper {all}: even colder than last time, tasting faintly of clean granite and green cedar root.',
     'Clear drops flash off the mossy curb while the spring vein bubbles steadily below.'
    ],
    rain:'Rain patters on the cedar well-roof while the spring beneath stays glass-clear and cold.',
    winter:'A faint thread of warm vapour rises from the unfrozen spring-box while snow caps the roof.'}
  ],
  finds:[
   {id:'spring-box-herbs',x:-1.8,z:1.2,y:.7,label:'Check the cold herb bundle chilled in the overflow',text:'Fresh willow bark, cool yarrow leaves, and a stoppered bottle of clear willow tea rest chilling in the icy spring runoff.',give:{willow:2,yarrow:2,willowtea:2}}
  ]},

 {id:'stop-trapper-bridge',size:'stop',kind:'Hand-adzed footbridge',on:'bush',wild:true,
  name:'Blazed-Cedar Footbridge',x:-14240,z:7380,yaw:.10,r:15,
  sight:[[0,22,12]],
  text:'Two flat-adzed cedar logs lashed with rawhide span a ferny gulch along an old trapline, marked by three diamond axe-blazes.',
  buildings:[],
  props:[
   {id:'bridge',type:'footbridge',x:0,z:0,to:[0,5]},
   {id:'seat',type:'bench',x:-2.8,z:1.8,a:.4},
   {id:'blazestump',type:'stump',x:3,z:-2,a:0}
  ],
  beasts:[{kind:'dog',x:2.4,z:-1.0,n:1}],
  paths:[[0,-3,0,9,1.0],[0,1,-2.8,1.8,.9],[0,0,3,-2,.9]],
  finds:[
   {id:'trapper-bridge-cache',x:3,z:-2,y:.7,label:'Check the hollow beneath the blazed stump',text:'A careful winter trapper cached a deadfall trigger set, coiled snares, and a waterproof wrap of cured beaver fur.',give:{deadfall:1,snare:2,furs:1}}
  ],
  doings:[
   {id:'test-plank',do:'measure',x:0,z:2.5,y:.4,sound:'step-wood',label:'Step across the adzed cedar logs',
    lines:['The lashed cedar stringers give half an inch and hold solid while cool fern-scented air rises out of the gulch.'],
    again:['Your boots know the dry grain of the twin planks now; not a rawhide tie has loosened. Crossings counted: {all}.'],
    rain:['Wet adze-marks grip your boot soles clean above the rushing gully below.'],
    flag:'plank-tested'},
   {id:'pat-hound',do:'feed',x:2.4,z:-.3,y:.7,sound:'dog-bark',
    needs:'plank-tested',shut:'Cross the adzed cedar footbridge first.',
    label:'Greet the grey-muzzled bush hound',
    lines:['He rises stiffly beside the three diamond axe-blazes, gives one low friendly bark, and leans his shoulder warm against your knee.'],
    again:['The old hound thumps his tail twice against the cedar root and settles his chin back down to watch the gulch.']}
  ]},

 {id:'stop-quartz-cut',size:'stop',kind:'Quartz prospect trench',on:'bush',wild:true,
  name:'White-Quartz Cut',x:-11780,z:5180,yaw:-2.42,r:15,
  sight:[[0,22,12]],
  text:'A narrow hand-chiselled trench splits a gleaming white quartz vein across the southeast ridge, beside a pyramid of sulphide cobbles.',
  buildings:[],
  props:[
   {id:'vein',type:'stones',custom:'south-quartz-cut',x:0,z:0,a:0},
   {id:'samples',type:'crates',x:-3,z:1,a:-.4},
   {id:'seat',type:'bench',x:2.8,z:-1.2,a:-.5}
  ],
  paths:[[0,-3,0,9,1.0],[0,0,-3,1,.9],[0,0,2.8,-1.2,.9]],
  finds:[
   {id:'quartz-cut-ore',x:-3,z:1,y:.6,label:'Inspect the prospector’s sample sack',text:'Inside a heavy duck-cloth assay bag sit chunks of rich nickel-bearing ore, glittering raw ore, and two copper-capped blasting coins left as markers.',give:{nickel:2,ore:3,gold:2}}
  ],
  doings:[
   {id:'strike-quartz',do:'knock',x:0,z:1.2,y:.8,sound:'pick',label:'Tap the white quartz seam with a steel gad',
    lines:['Steel rings sharp off milky quartz, kicking out a bright wink of white sparks and a faint smell of hot flint.'],
    again:['Pale sparks jump cleaner off the fresh face, lighting brassy flecks of sulphide deep in the crack. Tests struck here: {all}.'],
    night:['Cold white sparks flash bright inside the dark rock cut and fade before the ring leaves your ears.'],
    flag:'vein-struck'},
   {id:'turn-sample',do:'measure',x:-2.3,z:1.2,y:.7,sound:'stone',
    needs:'vein-struck',shut:'Tap the white quartz vein first to hear how solid the seam runs.',
    label:'Weigh a glittering sulphide cobble in the sun',
    lines:['Heavy as cast iron in your palm; tiny brassy faces catch the light across the pale banded quartz.'],
    again:['You set the heavy assay stone back atop the neat little pyramid right where the prospector left it.']}
  ]},

  {id:'veuve-flagmans-trestle',size:'cluster',kind:'Railway trestle and crossing post',on:'road',
   name:'Veuve Flagman’s Trestle',x:-16555,z:-17665,yaw:0,r:34,
   text:'A forty-six-metre creosote timber railway trestle strides straight out over the Veuve River gorge beside Highway 535 and stops abruptly in mid-air at Bent Five, guarded day and night by striped crossing gates, a ten-metre semaphore mast, and a watchman still waiting on the four-fifteen Sudbury Mail.',
   sight:[[3.5,-16,12],[3.5,-30,13],[3.5,-44,14],[-18,12,16],[-8,-18,14]],
   beacons:[{x:.1,z:-5.6,y:10.6,colour:0xff4c38,size:2.2,night:true,far:true}],
   buildings:[
    {id:'trestle',type:'depot',custom:'veuve-trestle-abutment',x:3.5,z:-2.0,a:0,w:5.2,d:5.8,h:10.5,name:'Veuve Timber Trestle & Semaphore',paint:0x5a432d,seed:182,open:false,yard:false},
    {id:'watchbox',type:'hut',custom:'veuve-flagman-box',x:-8.5,z:9.0,a:1.5708,w:4.4,d:4.0,h:2.55,name:'Veuve Crossing Watchbox No. 4',paint:0xc8983e,seed:181,open:true,yard:false}
   ],
   props:[
    {id:'yard',type:'table',custom:'veuve-trestle-yard',x:0,z:0,a:0,fixed:true},
    {id:'fire',type:'fire',x:-3.8,z:1.8,a:0},
    {id:'bench',type:'bench',x:-3.2,z:4.6,a:1.35},
    {type:'woodpile',x:-12.4,z:11.6,a:.22},
    {type:'lantern',x:-5.2,z:10.8,a:0},
    {type:'lantern',x:-.6,z:8.4,a:0},
    {type:'hitch',x:-14.2,z:14.4,a:.12}
   ],
   paths:[
    [-26,14.5,-3.6,14.5,2.2],
    [-3.6,14.5,-3.6,9.0,1.6],
    [-3.6,9.0,-6.0,9.0,1.4],
    [-3.6,9.0,-1.4,11.4,1.4],
    [-3.6,9.0,-2.0,-4.6,1.4],
    [-2.0,-4.6,-.4,-6.2,1.3]
   ],
   doings:[
    {id:'crank-gates',do:'signal',x:-.6,z:11.5,reach:3.2,sound:'bell',shared:true,flag:'veuve-flagmans-trestle.gates',
     label:'Crank the red-and-white crossing gates',
     lines:[
      'Iron counterweights groan as the twin striped crossing arms swing down level across the gravel pull-off, and the brass bell atop the crossbuck begins a brisk ceremonial clang for a train that has been thirty-eight years overdue.',
      'Zotique checks his brass watch with grave satisfaction: "Clear track, clear conscience! Never let a wagon argue with the four-fifteen."'
     ],
     rain:'Raindrops drum off the fresh red-and-white paint as the crossing gates settle shut and the brass warning bell rings clear across the wet Veuve valley.',
     winter:'Frozen grease pops in the pedestal gears while the striped gates drop crisp and level above the snow ruts.'},
    {id:'pull-semaphore',do:'signal',x:.45,z:-6.25,reach:3.2,sound:'wood',shared:true,flag:'veuve-flagmans-trestle.semaphore',
     label:'Throw the semaphore interlocking lever',
     lines:[
      'Heavy iron rods clatter up the ten-metre mast and both painted semaphore blades swing smartly from horizontal DANGER to a forty-five-degree CLEAR while the green Fresnel lens winks out over the empty gorge.',
      'Far out at Bent Five, the red bumper lantern blinks quietly above nothing at all.'
     ]},
    {id:'pump-handcar',do:'signal',x:1.4,z:-.6,reach:3.2,sound:'wood',shared:true,flag:'veuve-flagmans-trestle.pump',
     label:'Pump the walking-beam on The Veuve Express',
     lines:[
      'You throw your weight onto the oak pump handles; the brass flywheel hums, the iron wheels roll forward six inches, and the padlocked safety chain jerks taut with a reassuring clank well short of the five-metre Veuve gorge drop.',
      'Zotique taps the yellow plate on the side: "She makes twelve miles an hour in your imagination, and zero miles an hour into the creek."'
     ]},
    {id:'read-timetable',do:'read',x:-4.4,z:12.8,reach:3.2,
     label:'Read the official Veuve Train Timetable',
     lines:[
      'Crisp chalk entries list the full daily schedule: 08:10 SUDBURY MAIL (DELAYED 38 YRS), 12:45 NORTH BAY (NO TRACK YET), 16:15 VERNER MILK (STILL WAITING), NEXT REAL TRAIN (ASK OTTAWA).',
      'Signed cleanly at the bottom: FLAGMAN ON DUTY: Z. PLOUFFE.'
     ]}
   ],
   beasts:[{kind:'dog',x:-2.6,z:16.4,n:1}],
   finds:[
    {id:'flagman-whistle',x:-8.80,z:7.63,y:.94,label:'Open Zotique’s brass signal tin on the telegraph desk',
     text:'Inside a wool-lined railway tin rest a pea-less brass conductor’s whistle, two flasks of brass-lantern beacon oil, and three silver crowns saved from Ottawa’s 1891 bridge-inspection petty cash.',
     give:{gold:3,oil:2}}
   ],
   people:[
    {id:'zotique',name:'Zotique Plouffe',sex:'m',age:63,craft:'railway crossing flagman',
     looks:'brass-buttoned railway cap, rolled red signal flag tucked under one arm, pocket watch on a braided chain',temper:'earnest',
     day:[[6,[-1.6,10.6],'checks crossing gate counterweights'],[10,[-3.6,11.2],'chalks the four-fifteen timetable'],[14,[-1.4,-5.4],'oils the semaphore chains'],[18,'bench','watches the empty trestle for smoke'],[21,'home']],
     home:'watchbox',
     lines:{
      hello:[
       'Halt there, traveller! Keep your wheels clear of the timber gates, the four-fifteen Sudbury Mail is due any minute now. Thirty-eight years she has never run late, mostly because Ottawa never funded the far abutment across the Veuve.',
       'Step on up to the crossing if you like, just mind the red bumper lantern out at Bent Five. Gravity works fine even without a locomotive.'
      ],
      pass:[
       'Mind the semaphore arm on your way past, friend. If you want to test the crossing gates or pump the handcar, go right ahead, she is chained fast to Bent One so nobody sails into the river.'
      ],
      again:[
       'Back to see if the four-fifteen finally made it, eh? Come on inside the watchbox and warm your hands by the stove. I just polished all six brass lanterns in case Ottawa changes its mind before supper.'
      ],
      rain:[
       'Wet rails make poor braking, even on a track that goes nowhere. Step into the watchbox, the teapot on the caboose stove is singing.'
      ],
      night:[
       'Red Fresnel lamp high on the mast, red bumper lantern out over the gorge. Any owl flying down the Veuve knows right where Bent Five ends.'
      ],
      winter:[
       'I shovel every tie from the crossing gates out to Bent Five after a blizzard. Never know when Parliament might pass the bridge vote overnight.'
      ],
      about:[
       'Armand Pelletier three miles east at Verner Siding hangs a three-ton cheddar from an oak gallows. Says my empty trestle is foolish, yet at least my handcar fits through a doorway!'
      ]
     }}
   ]},
 {
  id:'monarch-drydock',size:'cluster',kind:'Floating timber drydock and bell-foundry barge',on:'water',floating:true,
  name:'The S.S. Monarch Drydock',x:-18200,z:19600,y:.72,yaw:-.68,r:42,view:1650,
  text:'A long listing timber-crib floating drydock wedged between the granite bluffs of the Lower French River, cradling the twenty-six-metre side-wheeler S.S. Monarch in red-oxide scaffolding while a glowing charcoal bell-foundry roars at the forward starboard bow.',
  decks:[
   {x:0,z:19.1,w:6.4,d:3.0,y:-.32},
   {x:.4,z:16.7,w:16.0,d:1.8,y:0},
   {x:-6.2,z:0,w:2.8,d:33.2,y:0},
   {x:6.6,z:0,w:3.6,d:33.2,y:0},
   {x:.4,z:-16.5,w:16.0,d:2.2,y:0},
   {x:-3.95,z:4.4,w:2.3,d:2.4,y:.36},
   {x:3.95,z:-7.6,w:2.3,d:2.2,y:.36},
   {x:0,z:-.2,w:6.2,d:24.0,y:.72}
  ],
  beacons:[
   {x:0,z:-8.3,y:13.4,colour:0xffc864,size:17,night:true,far:true,reach:1700},
   {x:-2.4,z:20.0,y:.6,colour:0xffad52,size:4.2,night:true,flame:true},
   {x:2.4,z:20.0,y:.6,colour:0xffad52,size:4.2,night:true,flame:true}
  ],
  buildings:[],
  props:[
   {id:'monarch-drydock',type:'raft',custom:'monarch-drydock',x:0,z:0,a:0,fixed:true}
  ],
  paths:[
   [-6.2,16.2,-6.2,-16.0,1.5],
   [5.6,16.2,5.6,-16.0,1.5],
   [-6.2,-16.5,6.2,-16.5,1.5],
   [-6.2,16.7,6.2,16.7,1.4]
  ],
  finds:[
   {
    id:'rivet-keg',x:-6.5,z:10.2,y:.45,
    label:'Rummage through Benoit’s oak rivet keg',
    text:'A grease-cloth bundle of fresh copper hull rivets, a cold chisel stamped MONTREAL 1882, and five silver dollars tucked under a caulking mallet.',
    give:{gold:5,tools:1}
   },
   {
    id:'bronze-dross-box',x:6.6,z:5.2,y:.45,
    label:'Check Gilles’s bronze skimming tray',
    text:'Bright golden slag curls from Casting Attempt Number Six, a wedge of honest copper-tin ore, and four warm silver dollars.',
    give:{gold:4,ore:1}
   }
  ],
  doings:[
   {
    id:'monarch-bell-pour',do:'work',x:5.6,z:-10.2,reach:4.0,fixed:true,sound:'bell-ship',
    label:'Pump the leather bellows and pour molten bronze for the Monarch’s new fog-bell',
    pair:{
     kind:'work',stateKey:'bellPour',wait:10,reach:9.5,leave:10,
     resident:'gilles',residentName:'Gilles Pelletier',
     verb:'pump the foundry bellows and tip the bronze crucible with',
     solo:'pump the cupola bellows with Gilles Pelletier',
     secs:22,soloSecs:8,sound:'bell-ship',
     tale:'monarch-seventh-casting',keep:'monarch-bell-clapper',good:'ore',
     waitMsg:'Stoking the starboard cupola hearth to white heat. Waiting up to {wait} s for a second hand on the crucible yoke, or press again to {solo}.',
     hostMsg:'You lean into the twin leather bellows until the charcoal hearth roars orange-white while {partner} swings the iron yoke and pours a blazing ribbon of molten bronze straight into the bow bell mould! When Gilles taps the cooled lip, a deep, stubborn D-flat booms clean down the French River gorge and he presses his own bronze tuning striker into your hand.',
     guestMsg:'You haul the pouring yoke steady while {partner} drives the leather bellows to a gale! Bright molten bronze streams into the green-sand flask in a shower of sparks, the gorge answers the test-toll, and Gilles hands you his stamped Monarch bronze tuning striker.',
     bonusLine:'Benoit tosses a lump of spare foundry ore across the drydock and shouts in French that the extra heat just warped his third rib.',
     soloMsg:'You and Gilles pump the bellows until the hearth glows bright cherry and test-strike the cracked 1879 bell, which answers with a sad tin clonk. Gilles wipes soot from his brow: pouring a full crucible cleanly takes one hand on the bellows and a second steady hand on the iron tipping yoke.'
    },
    lines:[
     'The twin leather bellows wheeze and orange charcoal sparks spiral up past the clipper bow and red-oxide scaffolding.',
     'Down the granite narrows of the French River, a low bronze hum rolls off the cliffs and comes back twice.'
    ]
   },
   {
    id:'monarch-bilge-pump',do:'work',x:-6.2,z:-4.8,reach:3.4,fixed:true,sound:'creak',
    label:'Work the clanking caisson bilge pump on the port wing-wall',
    lines:[
     'You throw your weight onto the tall red-iron rocker beam. The timber valves bark, frothy river water surges out the discharge chute, and the entire drydock rises half an inch with a long wooden sigh.',
     'Benoit cups an ear from the scaffolding: continue comme ça vingt minutes et je finis enfin l’étambot!'
    ]
   }
  ],
  people:[
   {
    id:'benoit',name:'Benoit Pelletier',sex:'m',age:54,craft:'elder drydock shipwright',
    looks:'sawdust-dusted canvas apron over a faded flannel shirt, iron caulking mallet tucked through his belt, red-oxide primer smeared across both knuckles',temper:'cantankerous',
    day:[[6,[-6.0,7.2,0],'checks the drydock mooring hawsers'],[11,[-6.0,-1.4,0],'caulks the riveted iron seams of the Monarch'],[15,[-6.0,-7.8,0],'shapes white-oak ribs by the bilge pump'],[19,[-6.0,11.6,0],'surveys the starboard list at dusk'],[22,[-6.0,2.4,0],'packs oakum under the lantern']],
    trade:{sells:{wood:6,tools:9},buys:{wood:4,oil:7}},
    lines:{
     hello:[
      'Attention à la planche, mon ami! My brother piled three tons of firebrick on starboard and now the whole dock leans like a Sunday drunk.',
      'Benoit Pelletier. Six étés qu’on tient le S.S. Monarch debout ici, and I swear to you she only needs two more oak knees and a calm Tuesday.',
      'Si tu veux voir un beau vapeur, reste à bâbord. We have not finished half the starboard paddlewheel yet, and two of my hired hands are hiding somewhere with a fishing pole!'
     ],
     again:[
      'Gilles wants a D-flat fog-bell before I finish riveting the bottom. Une coque percée sonne déjà très fort en coulant!',
      'Mind the fresh red-oxide primer along the bow plates. C’est notre troisième couche cet été, and the pike still keep rubbing the caisson gate.'
     ],
     evening:[
      'Le plus beau moment sur la rivière, c’est le soir, when that furnace finally hushes long enough for me to hear which seam is still weeping.'
     ],
     rain:[
      'La pluie remplit le bassin plus vite que mon frère fait bouillir son bronze. Give that red bilge pump a heave if you want my undying gratitude!'
     ],
     winter:[
      'Pris dans la glace tout le mois de janvier. Honestly it saves me pumping the caisson for four straight months.'
     ],
     known:[
      'Les bons charpentiers sont rares ici. You ever need honest white oak or a cold chisel that holds an edge, parle-moi avant de parler a Gilles.'
     ],
     trouble:[
      'Doucement avec ça près de mes cales! Knock one timber shore loose and the Monarch slides back into the river sideways!'
     ],
     about:[
      'On a acheté le Monarch sur un banc de sable en bas de Chaudière for forty dollars and a crate of salt pork. Tout le monde riait, and six summers later they are still laughing, which proves we have staying power.'
     ]
    }
   },
   {
    id:'gilles',name:'Gilles Pelletier',sex:'m',age:49,craft:'bell-founder and ironmonger',
    looks:'soot-streaked leather foundry apron, rolled sleeves, brass tuning fork hanging from a lanyard, singed wool cap tilted back on his head',temper:'earnest',
    day:[[6,[5.6,-11.2,0],'rakes the forward green-sand bell mould'],[11,[5.6,-7.0,0],'stokes the charcoal cupola hearth'],[15,[5.6,2.2,0],'tests the cracked 1879 bronze bell'],[19,[5.6,-9.2,0],'skims dross off the crucible pot'],[22,[5.6,6.8,0],'banks the night embers']],
    trade:{sells:{ore:8,stone:5},buys:{ore:5,wood:4}},
    lines:{
     hello:[
      'N’écoute pas Benoit! Un vapeur sans vraie cloche de brume en ré bémol, c’est juste un gros radeau avec une cheminée!',
      'Gilles Pelletier, fondeur de six cloches presque honorables and one masterpiece warming right now in that bow cupola.',
      'Va jeter un œil au salon arrière si tu veux rire. Castings one through three sounded like a kicked milk pail, so I strapped Number Four into a velvet dining chair until we launch!'
     ],
     again:[
      'Amène un ami aux soufflets et au creuset! Two steady pairs of hands give a clean pour, and the gorge carries a true bronze toll clean back to the upper rapids.',
      'Benoit chiale tout le temps apres mes briques, yet he is the very first man warming his coffee tin on my furnace grate at six in the morning.'
     ],
     evening:[
      'Regarde-moi ce feu qui danse sur le granit! Nobody else on the Lower French River has a floating foundry lit up like a theatre!'
     ],
     rain:[
      'Fumée de pin mouillé et fer qui siffle! Keep the tin hood pulled over the green-sand mould or our seventh casting comes out full of steam pits.'
     ],
     winter:[
      'Le vent le plus froid du nord, et moi je travaille en manches de chemise à côté d’un bon feu de charbon. Le plus beau métier du Nipissing!'
     ],
     known:[
      'Tu as la main sûre au creuset, mon ami. Keep that bronze striker dry and she will ring true for fifty years.'
     ],
     trouble:[
      'Recule du fourneau, vite! J’ai trois cents livres de bronze fondu qui mijotent juste derrière tes bottes!'
     ],
     about:[
      'J’ai appris mon metier dans une fonderie de cloches à Montréal before Benoit talked me into raising a sunken side-wheeler. Les cloches de rivière et les cloches d’église ont exactement le même mauvais caractère.'
     ]
    }
   },
   {
    id:'alistair',name:'Captain Alistair McCrae',sex:'m',age:63,craft:'retired steamer engineer',
    looks:'salt-and-pepper side-whiskers, oil-stained wool waistcoat with a brass pocket-watch chain, peaked steamer cap jammed squarely over sharp grey eyes',temper:'dry',
    day:[[6,[1.8,2.5,.72],'polishes the Monarch brass engine telegraph'],[11,[-1.6,10.6,.72],'inspects the aft saloon and counter stern'],[15,[1.7,-5.8,.72],'checks the pressure gauge on the riveted copper dome'],[19,[-1.6,2.8,.72],'rings half-astern on the telegraph at sunset'],[22,[1.4,10.4,.72],'leans on the stern taffrail with a pipe']],
    trade:{sells:{oil:7},buys:{tools:6,oil:5}},
    lines:{
     hello:[
      'Welcome aboard the S.S. Monarch, currently making zero knots in four feet of dry air. Step right inside the engine room or the aft saloon; mind the bronze bell Gilles seated at the head of the dining table.',
      'Captain Alistair McCrae, chief engineer and sole passenger since eighty-four. A man does not abandon twenty-six metres of honest Lake Nipissing steamer merely because somebody slid a drydock underneath her.',
      'Climb up the port gangplank and walk through the engine room to the wheel. Every afternoon at four I ring Half Astern on the brass telegraph just to watch both Pelletier brothers jump.'
     ],
     again:[
      'Between Benoit’s red-oxide rivets and Gilles’s saloon-chair bells, this ship has more iron bolted onto her now than the day she left Collingwood.',
      'Have a look at the pressure gauge on the copper steam dome. Zero pounds since eighty-four, and still cleaner brass than half the ferries on the lake.'
     ],
     evening:[
      'Once the bow furnace dies down and the mist creeps off the granite, you could almost believe we are steaming straight for Georgian Bay.'
     ],
     rain:[
      'Good test for Benoit’s deck caulking. So far only three drips onto the saloon tablecloth, which beats last August by a wide margin.'
     ],
     winter:[
      'Come January the gorge freezes flat as a bowling alley and the brothers argue over whether we should bolt iron sleigh runners under the drydock.'
     ],
     known:[
      'Ah, a sailor who does not flinch at red lead or flying foundry sparks. Come aboard anytime; the engine crank is oiled and the saloon table is set.'
     ],
     trouble:[
      'Put that away on my deck! This boiler has been cold six years, and I am still not letting anybody poke holes in my copper dome!'
     ],
     about:[
      'Ran the Monarch’s side-paddles across Nipissing for eleven seasons before a sunken pine deadhead opened her bilge. Stumbled onto the Pelletier brothers patching her in this gorge and simply unpacked my sea-chest in the aft saloon.'
     ]
    }
   }
  ]
 },
 {id:'hwy17-moose-mirror',size:'stop',kind:'Roadside curiosity',on:'road',
  name:'The Moose Vanity Mirror',x:-12059,z:-17711,yaw:0.012,r:16,
  text:'A full-length gilded saloon mirror stands bolted between two cedar posts facing the Highway 17 ditch, complete with a cedar comb shelf and a polite warning not to honk.',
  props:[
   {id:'mirror',type:'sign',custom:'moose-vanity-mirror',x:0,z:0,a:0}
  ],
  paths:[[0,5,0,1.2,1.5]],
  finds:[
   {id:'moose-comb-shelf',x:0,z:.3,y:.5,label:'Check the cedar shelf beneath the saloon mirror',
    text:'Between two dry moose-whiskers on the little cedar shelf lie a silver-backed pocket comb, a strip of soft polishing cloth, and two bright coins.',
    give:{gold:2,cloth:1}}
  ],
  doings:[
   {id:'check-moose-mirror',do:'read',x:0,z:1.2,reach:3.2,sound:'wood',
    label:'Wipe the moose nose-prints off the saloon glass',
    lines:[
     'Two damp muzzle prints sit squarely at seven-foot height on the silvered glass. The notice beside it urges: SLOW: MOOSE ADMIRING HIMSELF. DO NOT HONK, IT RUINS HIS CONFIDENCE.',
     'Your own reflection looks considerably shorter and slightly less dignified than the regular customer.'
    ]}
  ]
 },
 {id:'hwy17-pothole-monument',size:'stop',kind:'Roadside curiosity',on:'road',
  name:'The Great Pothole of ’98',x:-11359,z:-17720,yaw:0.012,r:16,
  text:'A dignified coursed granite curb and red velvet museum ropes surround a rainwater puddle on the Highway 17 verge where a miniature painted rowboat and red buoy bob gently.',
  props:[
   {id:'pothole',type:'sign',custom:'great-pothole-monument',x:0,z:0,a:0}
  ],
  paths:[[0,5,0,1.8,1.5]],
  finds:[
   {id:'pothole-linchpin',x:0.8,z:0.8,y:.25,label:'Fish beneath the granite curb of the puddle',
    text:'Snagged against the granite curbing sit a forged wagon linchpin, three tarnished silver crowns dropped for luck, and a tiny wooden oar.',
    give:{gold:3,peg:1}}
  ],
  doings:[
   {id:'sound-pothole',do:'measure',x:0,z:1.8,reach:3.4,sound:'water',
    label:'Drop a sounding line into the Great Pothole',
    lines:[
     'The brass plummet splashes politely and hits gravel at four inches. The miniature red rowboat bobs indignantly past its tiny lighthouse buoy.',
     'According to the bronze lectern, spring thaw 1898 recorded four feet and swallowed a mail clerk’s spare galosh.'
    ]}
  ]
 }
]
