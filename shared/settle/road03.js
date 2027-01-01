// The original survey of the lake, in local metres. +Z faces the approach.
export default [
{
 id:"chain-camp",
 size:"cluster",
 kind:"Crown survey post",
 on:"road",
 name:"Crown Survey Party",
 x:22176.67,
 z:-14223.78,
 yaw:1.46185,
 r:26,
 text:"Canvas wall-tents pitched high on the granite bench off Rook-Crown, surrounded by red survey pickets and blazed cedar stakes. A brass transit sits aimed straight at a bog.",
 buildings:[
  {"id":"hq","type":"bigtent","x":0,"z":-1,"a":0,"name":"Chief Surveyor’s Tent","paint":14208952,"seed":51,"open":true},
  {"id":"mess","type":"tent","x":-8,"z":5,"a":0.45,"paint":13156262,"seed":52,"open":false},
  {"id":"shed","type":"leanto","x":8,"z":5,"a":-0.45,"paint":7166017,"seed":53,"open":false}
 ],
 props:[
  {"id":"transit","type":"telescope","x":0,"z":10,"a":0.1},
  {"type":"table","x":4,"z":6,"a":-0.2},
  {"type":"fire","x":-3,"z":8,"a":0},
  {"type":"crates","x":6,"z":10,"a":0.2},
  {"type":"barrels","x":5,"z":2,"a":-0.15},
  {"type":"woodpile","x":-7,"z":11,"a":0.3},
  {"type":"bench","x":-1,"z":6,"a":0.1},
  {"type":"lantern","x":2,"z":9,"a":0},
  {"type":"lantern","x":-3,"z":14,"a":0},
  {"type":"flag","x":-5,"z":14,"a":0},
  {"type":"sign","x":3,"z":16,"a":-0.1}
 ],
 paths:[
  [0,-1,3,64,1.6],
  [-8,5,8,5,1.3]
 ],
 beasts:[
  {"kind":"horse","x":10,"z":11,"n":2},
  {"kind":"dog","x":-2,"z":11,"n":1}
 ],
 people:[
  {"id":"holloway","name":"Arthur Holloway","sex":"m","age":47,"trade":"chief surveyor","looks":"khaki breeches, brass compass chain missing its case, bristling moustache","temper":"pompous","day":[[7,"transit","sights baseline"],[12,"hq","drafts maps"],[16,"transit","argues"],[21,"hq"]],"home":"hq","lines":{"hello":["Do not jostle the tripod! I have spent three mornings aligning this meridian to the quarter-minute!","A Crown road runs straight as a ruler, whether a farm meadow or a cedar bog lies in the way.","Some monstrous black bear walked straight through camp last night and stole my leather compass satchel!"],"again":["My assistant Maeve keeps muttering about \"going around the hayfields.\" Sentiment has no place in trigonometry!","Find that thieving bear north of the ridge before my instrument is chewed to scrap!"],"evening":["Dusk ends accurate sighting. Time to ink the field notes before the moths dive into the bottle."],"rain":["Water on the transit lens ruins the crosshairs. Infuriating country."],"winter":["Winter survey on frozen lakes is pure bliss. Not a leaf or a farmer in sight."],"known":["At last, someone who respects a clean sight-line!"],"trouble":["I represent the Crown Lands Department! Put that weapon down at once!","Interfering with a Crown survey is a magistrate’s matter!"],"about":["Maeve O’Connor is brilliant with logarithms, if only she’d stop defending every dairy pasture on the map.","The navvies east of here grade twice as fast when they aren’t waiting for my stakes."]},"people":"human"},
  {"id":"maeve","name":"Maeve O’Connor","sex":"f","age":28,"craft":"assistant surveyor","looks":"rolled linen sleeves, ink-smudged thumb, fieldbook stuffed with cedar twigs","temper":"sharp","day":[[7,"hq","checks tables"],[11,"transit","reads chain"],[15,"shed","cuts pickets"],[21,"mess"]],"home":"mess","trade":{"sells":{"ink":84,"tools":70,"tonic":58},"buys":{"peg":16,"leather":170,"garnet":850}},"lines":{"hello":["Arthur’s straight line cuts through waist-deep tamarack bog and right across Claybank’s best pasture.","Ten chains north there’s solid granite gravel. Dry all April. Try telling a man with a brass transit that.","If you track down that bear and get the compass back, come talk to me before you hand it over."],"again":["Three benchmarks set on the north ridge, and the junior crew south of the lake still lost their chain.","Need spare ink or a brass plumb-line? I’ve got extras in the supply box."],"evening":["Best view in Nipissing from this bench when the mist rises off the north bush."],"rain":["Rain proves my point! Look at the water pooling right where Arthur wants his roadbed."],"winter":["Snowshoes and a sixty-six-foot steel chain make honest work out of anybody."],"known":["Good to see a pair of eyes that actually looks at the ground instead of just the paper."],"trouble":["Drop that right now! My chainmen carry brush-hooks sharper than your knife!","Back off, stranger!"],"about":["Arthur Holloway isn’t wicked, just married to straight ink lines on linen.","Old Gus and Felix are the best axemen I’ve ever chained with."]},"people":"human"},
  {"id":"gus","name":"Gus Pelletier","sex":"m","age":36,"trade":"head chainman","looks":"sun-darkened face, steel chain coiled over one shoulder, red bandana","temper":"cheerful","day":[[6,"shed","sharpens axes"],[10,"transit","pulls chain"],[16,"mess","cooks beans"],[21,"mess"]],"home":"mess","lines":{"hello":["Sixty-six feet to a chain, eighty chains to a mile, and about four thousand blackflies to an ear.","Bear came through the tent flap at two a.m., sniffed the bacon, and took the chief’s compass instead!","Even the bears up here know Arthur’s bearings are crooked."],"again":["Cut two hundred witness stakes since Monday. My palms look like cedar bark.","Watch the rocky ridge north of here, big black boar bear’s been tearing up rotten logs for grubs."],"evening":["Pork beans and strong tea over birch coals. Nothing finer after ten miles of bush."],"rain":["Wet steel chain rusts before breakfast if you don’t wipe it with bacon fat."],"winter":["Winter survey’s easier on the legs, harder on the ears."],"known":["Hey, trail-walker! Tell me if you spot our brass benchmark nail up on the high granite."],"trouble":["Whoa! Put that away before I wrap sixty-six feet of steel chain round your ankles!","Keep moving, friend, nothing here worth fighting over."],"about":["Maeve could survey Lake Superior blindfolded and never drown a wagon.","Felix keeps finding garnet pebbles in every granite outcrop we blaze."]},"people":"human"},
  {"id":"felix","name":"Felix Kowalski","sex":"m","age":31,"trade":"axeman","looks":"heavy wool vest, red-speckled rocks in his pockets, broad smile","temper":"curious","day":[[6,"shed","whittles stakes"],[11,"transit","clears brush"],[16,"shed","sorts rocks"],[21,"mess"]],"home":"mess","lines":{"hello":["Look at this red crystal from the north ridge! Garnet gneiss, sharp enough to scratch bottle glass.","My job is cutting a four-foot sight lane straight through alder thickets while Holloway shouts \"left a hair!\"","Watch your boots round the stake pile, I point them sharp."],"again":["Found three more red veins up near the north benchmark. Prospectors would weep if they knew.","That bear left paw prints big as frying pans right beside the kettle."],"evening":["Fire feels warm at ninety-eight metres up. Breeze comes straight off the lake."],"rain":["Wet rock shows the red crystals twice as bright. Only good thing about a drizzle."],"winter":["Frost splits the loose boulders clean open so I don’t even need a hammer."],"known":["Ah, friend! Still keeping your eyes on the rock seams?"],"trouble":["Put that down! I swing a double-bit clearing axe all day!","No trouble in this camp!"],"about":["Gus can throw a plumb bob straight into a copper cup from twenty feet.","The Italian navvies down the road east trade us fresh garlic bread for dry birch kindling."]},"people":"human"},
  {"id":"bobby","name":"Bobby Taggart","sex":"m","age":19,"trade":"bridge keeper","looks":"striped red-and-white picket pole in hand, windblown hair","temper":"dry","day":[[7,"transit","holds rod"],[12,"mess","eats"],[14,"transit","waves flag"],[21,"mess"]],"home":"mess","lines":{"hello":["Stand on a stump for two hours holding a striped pole while two surveyors argue half a degree. Glorious.","Arm’s numb from holding plumb. Holloway says I’m leaning half an inch east.","If you climb the granite shelf behind us, you can see clear over Nipissing to the Manitou Islands."],"again":["Arm’s numb from holding plumb. Holloway says I’m leaning half an inch east.","Still looking for that bear? Last I saw it was trotting north with leather straps flapping."],"evening":["Finally get to lean this pole against a pine and flex my fingers."],"rain":["Holding a wet cedar rod in lightning makes a fellow rethink his wages."],"winter":["Wool mittens don’t fit round a sighting target, so I blow on my knuckles every ten minutes."],"known":["Good to see somebody who moves faster than a survey crew!"],"trouble":["Hey! Don’t wave that at the bridge keeper! I’m not even armed!","Gus! Felix! Trouble at the tripod!"],"about":["Maeve slips me extra oatcakes whenever Arthur keeps us past six.","There’s an old leather transit case somebody forgot in a cedar fork two miles west of here in the bush."]},"people":"human"}
 ],
 finds:[
  {"id":"survey-peg-bag","x":9,"z":2,"y":0.7,"label":"Check the canvas picket bag","text":"Half a dozen seasoned survey pins and a spare bottle of waterproof drafting ink.","give":{"peg":4,"ink":1}}
 ],
 jobs:[
  {"id":"chain-camp.missing-compass","giver":"holloway","title":"The Bear with the Compass","kind":"hunt","offer":"A shameless black bear walked into my tent at two in the morning and carried off my leather satchel with my brass sighting compass inside! Follow its tracks just under half a mile straight north into the bush behind camp, hunt the beast down, and bring my instrument back.","ask":"Hunt the bear and recover the compass","steps":[{"do":"hunt","animal":"bear","n":1,"x":21500,"z":-15100,"r":200,"log":"Track and hunt the black bear north of the Crown Survey Party."},{"do":"choose","text":"You recovered the brass compass from the bear’s trail. Who gets it?","options":[{"say":"Give it quietly to Maeve O’Connor so she can survey the dry gravel route around Claybank’s pastures.","then":[{"do":"ask","who":"chain-camp.maeve","text":"You brought it to me first! Bless your sense. I’ll set the gravel baseline before Arthur finishes his coffee, and Claybank keeps its best hayfield. Here’s your pay out of the field chest.","log":"Gave the compass to Maeve; the road will bypass Claybank’s meadows."}],"end":"routed-around"},{"say":"Hand it straight to Arthur Holloway as hired.","then":[{"do":"ask","who":"chain-camp.holloway","text":"My brass compass! Barely a tooth mark on the lid! Now we drive this meridian straight as an arrow. Take your Crown Lands fee with my compliments.","log":"Returned the compass directly to Chief Surveyor Holloway."}],"end":"straight-line"}]}],"reward":{"gold":36,"bearstew":1,"tools":1},"after":"With a true brass needle back on the tripod, we’ll finish the north-shore line before autumn."}
 ],
 race:"human",
 roadside:true
},
{
 id:"all-saints-bush",
 size:"cluster",
 kind:"Oversized timber chapel",
 on:"road",
 name:"All Saints of the Bush",
 x:15507.67,
 z:14965.72,
 yaw:-1.34884,
 r:28,
 text:"A grand pine chapel built for eight hundred shantymen who moved on before the pews arrived. Twelve empty rows echo beneath a steep steeple whose bell has gone curiously silent.",
 buildings:[
  {"id":"chapel","type":"chapel","x":0,"z":-6,"a":0,"name":"All Saints of the Bush","paint":11050893,"seed":54,"open":true},
  {"id":"manse","type":"cabin","x":-14,"z":6,"a":0.3,"name":"The Manse","paint":7232586,"seed":55,"open":true},
  {"id":"shed","type":"stable","x":15,"z":5,"a":-0.35,"paint":6180158,"seed":56,"open":false}
 ],
 props:[
  {"id":"bell-muffled","type":"sign","x":0,"z":10,"a":0},
  {"type":"bench","x":-6,"z":4,"a":0.2},
  {"type":"bench","x":6,"z":4,"a":-0.2},
  {"type":"hitch","x":10,"z":12,"a":-0.3},
  {"type":"trough","x":13,"z":14,"a":-0.3},
  {"type":"woodpile","x":-13,"z":-2,"a":0.2},
  {"id":"well","type":"well","x":-7,"z":11,"a":0},
  {"type":"lantern","x":-3,"z":8,"a":0},
  {"type":"lantern","x":3,"z":8,"a":0}
 ],
 paths:[
  [0,-6,1,61,2],
  [-13,6,14,5,1.3]
 ],
 beasts:[
  {"kind":"cat","x":2,"z":2,"n":1},
  {"kind":"horse","x":12,"z":11,"n":1}
 ],
 people:[
  {"id":"caleb","name":"Reverend Caleb Finch","sex":"m","age":27,"trade":"minister","looks":"dusty black coat, earnest face, sermon notes sticking out of every pocket","temper":"earnest","day":[[7,"manse","writes sermon"],[10,"chapel","practices hymns"],[16,"bell-muffled","greets road"],[21,"manse"]],"home":"manse","lines":{"hello":["Welcome! We have seating for six hundred and forty, and four regular parishioners plus one marmalade cat.","Still room in the front twelve rows if you’d care to sit a moment.","Someone climbed the belfry Tuesday night and made off with our iron bell clapper. Poor Barnaby is heartbroken."],"again":["Still room in the front twelve rows if you’d care to sit a moment.","Barnaby insists he only rang the bell at four in the morning to remind the fish it was dawn."],"evening":["Candlelight makes this big nave look warm instead of empty. Almost fills the rafters."],"rain":["Roof’s half an acre of cedar shingles, and only two of them drip. A minor miracle."],"winter":["In January we pull all four benches round the single stove and preach in our mittens."],"known":["Glad to see a friendly face on the Tarn road! Tea’s always hot in the manse."],"trouble":["Put that weapon down! This is a house of peace, empty pews or not!","Step outside the yard before you forget yourself!"],"about":["Old Barnaby lost his hearing firing blasting charges on the CROWN, so he has no idea how loud our steeple rings.","That painter camped east on Durrell Point was glaring up at our belfry Monday afternoon."]},"people":"orc"},
  {"id":"barnaby","name":"Barnaby Stokes","sex":"m","age":68,"trade":"bell-ringer","looks":"cupped hand behind one ear, wool cardigan, thick bell-rope calluses","temper":"cheerful","day":[[4,"chapel","tugs rope"],[9,"well","chops wood"],[14,"chapel","polishes pews"],[20,"manse"]],"home":"manse","lines":{"hello":["Pulled the rope at four sharp and the bell went \"thud\" instead of \"bong!\" Somebody stole her tongue!","Pulled the rope at four sharp and the bell went \"thud\" instead of \"bong!\" Somebody stole her tongue!","Finest bronze bell south of North Bay! Used to wake the whole shore clear to Durrell Point!"],"again":["STILL QUIET UP IN THE STEEPLE! Doesn’t feel right without a good morning ring!","I dust all forty pews every Thursday. Never know when a timber crew might wander in."],"evening":["Lanterns lit and doors latched! Good night to you!"],"rain":["NICE SOFT DRIZZLE! Keeps the dust off the steps!"],"winter":["Snow drifts five feet against the vestry door! Good exercise shovelling it out!"],"known":["AH, MY GOOD FRIEND! Got any news on my missing clapper?"],"trouble":["HEY! PUT THAT IRON DOWN BEFORE I RING YOUR EARS MYSELF!","NO FIGHTING IN THE CHURCHYARD!"],"about":["Young Caleb preaches fine sermons, even if the cat falls asleep before the third point.","Clara and Ruth keep the altar cloth whiter than January snow.","EH? SPEAK UP A HAIR! BLASTED ROCK FOR THE WAGON ROAD IN EIGHTY-THREE AND LEFT MY EARS BEHIND!"]},"people":"orc"},
  {"id":"ruth","name":"Ruth Bellamy","sex":"f","age":60,"craft":"parish elder","looks":"neat bonnet, basket of dried yarrow, dry smile","temper":"dry","day":[[8,"chapel","arranges flowers"],[12,"manse","brings stew"],[16,"well","chats"],[20,"manse"]],"home":"manse","trade":{"sells":{"willowtea":38,"poultice":40,"bannock":42},"buys":{"yarrow":36,"willow":34,"berries":42}},"lines":{"hello":["Here’s a secret: half the south shore slept till six for the first time in two years without that clapper.","We’re too stubborn to close the church just because the mill left. Someone must keep a roof dry here.","Take a cup of willow tea if your knees ache from the hills."],"again":["Barnaby means well, poor dear, though his \"whispering\" bell rattles teacups two miles down the coast.","If you muffle the clapper with cloth when you fix it, Barnaby gets his ring and the shore gets its sleep."],"evening":["Quiet dusk along the pines. Nice when the steeple doesn’t shake the squirrels down."],"rain":["The cat refuses to leave the vestry rug when it pours. Smart animal."],"winter":["We brew spruce tea and knit socks for the logging camps all winter."],"known":["Always a comfort to see you on the path. Step inside if the road’s raw."],"trouble":["Put that away immediately! Show some manners at a chapel door!","Leave off, or I’ll tell every teamster on the Tarn road your face!"],"about":["That painter on Durrell Point is a decent soul, just lost his temper after four straight 4 a.m. chimes.","Reverend Caleb works twice as hard for four souls as most city parsons do for four hundred."]},"people":"orc"},
  {"id":"ezra","name":"Ezra Holt","sex":"m","age":63,"trade":"caretaker","looks":"carpenter’s rule in his hip pocket, grey stubble, cedar shavings on his sleeves","temper":"weary","day":[[7,"shed","splits shingles"],[11,"chapel","mends floor"],[16,"shed","feeds horse"],[21,"manse"]],"home":"manse","lines":{"hello":["Built this steeple seventy feet high for the loggers. Now I’m the only one climbing up to patch it.","Found muddy prints with bright red paint on the belfry ladder Wednesday. Odd thief who uses vermilion.","Hitch your horse by the shed if you’re stopping. Water trough’s full."],"again":["Three loose floorboards fixed, ninety to go.","Tell that shore painter I’m not mad, just bring the iron back before Barnaby uses a stove poker."],"evening":["Tools put up dry. Even a big church has to sleep sometime."],"rain":["Rain finds every nail hole I missed. Keeps me humble."],"winter":["Nothing colder than repairing a belfry louver in a north wind."],"known":["You’ve got good eyes. Look at the porch steps if you’re hunting clues."],"trouble":["Put that away before I fetch a crowbar from the stable!","Take your rough business back to the bush!"],"about":["Ruth’s idea to wrap the clapper in thick cloth is pure genius. Barnaby won’t know the difference.","The lumber baron’s wharf east of here has twice our paint and half our heart."]},"people":"orc"}
 ],
 finds:[
  {"id":"vestry-box","x":-3,"z":-4,"y":0.9,"label":"Check the choir bench box","text":"A clean copper of willow bark tea and two spare candles beside a forgotten hymnbook.","give":{"willowtea":2,"oil":1}}
 ],
 jobs:[
  {"id":"all-saints-bush.silent-steeple","giver":"caleb","title":"The Four O’Clock Clapper","kind":"mystery","offer":"Someone climbed into our steeple Tuesday night and stole the iron clapper from the bell. Old Barnaby is broken-hearted. Check the belfry steps out front for clues, find out who took it, and help us fit a muffled clapper so Barnaby can ring without waking the whole south shore.","ask":"Solve the stolen bell clapper","steps":[{"do":"find","at":"all-saints-bush","x":2,"z":2,"label":"Inspect the belfry ladder rung","text":"A thumbprint of bright vermilion oil paint smears the bottom rung of the ladder, beside a bent brass palette knife.","log":"Bright red vermilion paint on the belfry ladder points straight to the shore painter."},{"do":"ask","who":"painter-durrell-point.julian","text":"Alright, alright, it was me! Four in the morning, every morning, BONG BONG BONG right across the water! My brush jumped half an inch off a sunrise sky! Take the blasted iron back, just promise me you’ll wrap it in thick cloth!","log":"Julian admits he took the clapper to get some sleep and hands over the iron."},{"do":"mend","good":{"bar":1,"cloth":2},"at":"all-saints-bush","x":0,"z":10,"label":"Refit and muffle the bell clapper","text":"You forge a clean pin with the billet and wrap two tight layers of cloth round the striking ball. The bell gives a warm, mellow chime instead of a thunderclap.","log":"Refitted the muffled clapper in All Saints steeple."}],"reward":{"gold":30,"willowtea":2,"poultice":2},"after":"Listen to that gentle chime! Barnaby’s beaming ear to ear, and Julian’s already waving from the road. Peace in the parish at last.","changes":{"prop":"bell-muffled"}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"callander-west-wharf",
 size:"cluster",
 kind:"Lumber baron’s landing",
 on:"shore",
 name:"West Callander Wharf",
 x:20690,
 z:7890,
 yaw:3.93,
 r:38,
 text:"Fresh white clapboard and varnished cedar railing where a timber baron moors his private steam yacht, looking east across the water toward Callander Bay.",
 buildings:[
  {"id":"lodge","type":"house","x":0,"z":-2,"a":0,"name":"Bramwell Summer Lodge","paint":13814196,"seed":57,"open":true},
  {"id":"slip","type":"boathouse","x":10,"z":6,"a":-0.35,"name":"Yacht Slip","paint":4938857,"seed":58,"open":false},
  {"id":"kitchen","type":"cookhouse","x":-10,"z":5,"a":0.4,"paint":7756869,"seed":59,"open":false}
 ],
 props:[
  {"id":"jetty","type":"jetty","x":0,"z":24,"a":0,"to":[0,56]},
  {"type":"canoe","x":9,"z":18,"a":0.3},
  {"type":"rowboat","x":-9,"z":19,"a":-0.4},
  {"type":"bench","x":-4,"z":6,"a":0.25},
  {"type":"bench","x":4,"z":6,"a":-0.25},
  {"type":"table","x":0,"z":4,"a":0},
  {"type":"garden","x":-6,"z":11,"a":0.1},
  {"type":"barrels","x":6,"z":11,"a":-0.2},
  {"type":"crates","x":7,"z":2,"a":0.15},
  {"type":"flag","x":-5,"z":15,"a":0},
  {"type":"lantern","x":-3,"z":13,"a":0},
  {"type":"lantern","x":3,"z":13,"a":0},
  {"type":"lantern","x":2,"z":22,"a":0},
  {"type":"lantern","x":-2,"z":1,"a":0},
  {"type":"woodpile","x":-12,"z":-1,"a":0.2}
 ],
 paths:[
  [0,-2,0,24,1.8],
  [-10,5,10,6,1.4]
 ],
 beasts:[
  {"kind":"dog","x":2,"z":7,"n":1}
 ],
 people:[
  {"id":"reginald","name":"Reginald Bramwell","sex":"m","age":61,"trade":"lumber baron","looks":"white linen waistcoat, brass spyglass, manicured grey beard","temper":"haughty","day":[[8,"lodge","reads papers"],[11,"jetty","scans Callander"],[16,"lodge","takes brandy"],[22,"lodge"]],"home":"lodge","lines":{"hello":["From this pier I can watch my log booms clear Callander Bay without smelling a single sawdust pile.","Two million feet of white pine floated out of South Bay last season, and not a splinter wasted.","If you have business with my clerks, go to Boomhead. I do not read tally sheets on my veranda."],"again":["Still hovering about my pier? Kindly keep your boots off the varnished planks.","Tell Fergus McRae I expect the South River drive cleared before the wind turns north."],"evening":["A sunset over Nipissing with decent cigars. Crown Shore valley has nothing to match it."],"rain":["Dreadful drizzle. Keeps the river cutter tied up and ruins my croquet lawn."],"winter":["Naturally I winter in Crown Shore. Only lunatics and teamsters stay north past November."],"known":["Ah, a competent sort. Should you ever tire of wandering, my timber office always needs reliable hands."],"trouble":["Outrageous! Garrett! Escort this ruffian off my property immediately!","Do you have any idea who owns half the timber rights on this shore?"],"about":["Harold Vance is an adequate bookkeeper, provided nobody inspects his arithmetic too closely.","Garrett keeps this dock cleaner than the governor’s yacht club."]},"people":"human"},
  {"id":"garrett","name":"Garrett Mooney","sex":"m","age":45,"craft":"caretaker","looks":"navy jersey, varnish brush in hand, wry glint in his eye","temper":"dry","day":[[6,"jetty","varnishes rail"],[11,"slip","pumps bilge"],[16,"kitchen","splits wood"],[21,"slip"]],"home":"slip","trade":{"sells":{"oil":42,"cloth":46,"peg":17},"buys":{"wood":20,"fish":22,"maple":250}},"lines":{"hello":["Three coats of spar varnish on a pier railing nobody uses nine months of the year. Pays steady, though.","Mind the wet varnish.","Tie up on the far side of the jetty if you’ve got pitch on your gunwales."],"again":["Mind the wet varnish.","You hear that bell over at All Saints? Quiet all week! Best sleep I’ve had since April."],"evening":["Once the boss pours his evening glass, I take the skiff out for walleye in peace."],"rain":["Rain gives me an excuse to put the varnish brush down and brew real tea."],"winter":["I stay here all winter shovelling snow off the lodge roof while the boss sits by a warm hearth."],"known":["Always glad to see a working traveller instead of another Crown Shore shareholder."],"trouble":["Easy now! Don’t make me hit you with an oak boathook!","Take your quarrel down the rocks before the old man faints!"],"about":["Eleanor cooks fish so fine Mr. Bramwell thinks he’s dining at the Queen’s Hotel.","One of Bramwell’s clerks dropped a payroll cipher somewhere along the Tarn road last autumn. Still hasn’t turned up."]},"people":"human"},
  {"id":"eleanor","name":"Eleanor Walsh","sex":"f","age":38,"craft":"house cook","looks":"crisp white apron, lemon-scented hands, raised eyebrow","temper":"tart","day":[[6,"kitchen","bakes rolls"],[11,"lodge","sets lunch"],[16,"kitchen","roasts trout"],[21,"kitchen"]],"home":"kitchen","trade":{"sells":{"mapletrout":70,"chowder":84,"oatcakes":70},"buys":{"fish":24,"berries":46,"sugar":38,"meat":76}},"lines":{"hello":["Back door for trades, front door for gentlemen in white cuffs. I much prefer the back door.","Bring me fresh lake trout or ripe blueberries and I’ll pay better than any store on the road.","Mr. Bramwell insists on maple-glazed trout every Friday, even when the wind’s too wild to launch a skiff."],"again":["Got fresh fish in your creel? Lay it on the ice block before the dog smells it.","I slip extra oatcakes to Garrett so he doesn’t starve while varnishing railings."],"evening":["Silver polished, pans scoured, and the breeze off South Bay smells like pine."],"rain":["Good evening for baking tarts while the porch stays empty."],"winter":["I head back to Callander once the lodge shutters go up in October."],"known":["Step round to the kitchen stoop. I kept a slice of trout warm for you."],"trouble":["Out of my kitchen yard with that iron right this minute!","Garrett! Bring the boathook!"],"about":["Young Teddy thinks he’s a naval officer because Mr. Bramwell bought him a brass-button cap.","Julian the painter over on Durrell Point trades me wild blueberries for linseed rags."]},"people":"human"},
  {"id":"teddy","name":"Teddy Larkin","sex":"m","age":19,"trade":"launch boy","looks":"oversized yachting cap with brass buttons, grease under his nails","temper":"eager","day":[[7,"slip","polishes brass"],[12,"kitchen","eats"],[14,"jetty","coils lines"],[21,"slip"]],"home":"slip","lines":{"hello":["Mr. Bramwell lets me steer her clear of the shoals whenever the guests aren’t watching.","Mr. Bramwell lets me steer her clear of the shoals whenever the guests aren’t watching.","See that blue ridge across the water? That’s Callander Bay right over there!"],"again":["Coiled every hawser in neat Flemish spirals today. Garrett only grunted once, which means I did great.","You racing Toby Brennan’s watch? Bet our launch could beat him if the coal’s dry!"],"evening":["Polishing brass till it catches the sunset. Best summer job on the lake."],"rain":["I keep the brass binnacle wrapped in canvas so the rain can’t spot it."],"winter":["In winter I go back to school in North Bay and dream about great capstans."],"known":["Hey! Always glad to talk boats with somebody who’s actually crossed the main reach!"],"trouble":["Hey! Keep clear of the boathouse!","Garrett! Help on the pier!"],"about":["Eleanor’s maple trout is worth scrubbing bilges twice a week.","Sometimes we hear a cracked fog-bell ringing way west near Frank’s Bay on quiet nights."]},"people":"human"}
 ],
 finds:[
  {"id":"yacht-locker","x":12,"z":11,"y":0.8,"label":"Check the varnished dock chest","text":"A polished flask of juniper cordial and two clean lengths of canvas.","give":{"cordial":1,"cloth":2}}
 ],
 race:"human",
 roadside:true
},
{
 id:"manitou-lime",
 size:"cluster",
 kind:"Island limestone kiln",
 on:"island",
 name:"Manitou Lime Works",
 x:24980,
 z:-1620,
 yaw:1.83,
 r:22,
 text:"Buff limestone blocks pried straight from an ancient sea floor, stacked beside a stone-burner’s cabin and lime barrels waiting to be skidded down to the scow landing.",
 buildings:[
  {"id":"cabin","type":"cabin","x":-6,"z":-6,"a":0.2,"name":"Quarryman’s Cabin","paint":7760991,"seed":60,"open":true},
  {"id":"shed","type":"hut","x":10,"z":-4,"a":-0.3,"name":"Lime Barrel Shed","paint":9340794,"seed":61,"open":false},
  {"id":"slip","type":"boathouse","x":-11,"z":11,"a":0.25,"name":"Scow Gear Shed","paint":6249042,"seed":62,"open":false}
 ],
 props:[
  {"id":"kiln-fire","type":"fire","x":2,"z":0,"a":0},
  {"type":"stones","x":-9,"z":5,"a":0.4},
  {"type":"barrels","x":8,"z":5,"a":-0.2},
  {"type":"crates","x":12,"z":2,"a":0.1},
  {"type":"woodpile","x":-12,"z":-1,"a":0.3},
  {"type":"sledge","x":0,"z":6,"a":0.2},
  {"type":"stones","x":-5,"z":6,"a":0.3},
  {"type":"stones","x":6,"z":8,"a":-0.4},
  {"type":"barrels","x":5,"z":2,"a":0.2},
  {"type":"barrels","x":-5,"z":2,"a":-0.2},
  {"type":"cart","x":-3,"z":11,"a":0.25},
  {"type":"lantern","x":-2,"z":8,"a":0},
  {"type":"lantern","x":3,"z":9,"a":0},
  {"type":"sign","x":4,"z":11,"a":-0.25}
 ],
 paths:[
  [0,-6,0,22,1.6],
  [-6,-4,10,-4,1.2]
 ],
 beasts:[
  {"kind":"goat","x":-11,"z":9,"n":2}
 ],
 people:[
  {"id":"angus","name":"Angus McTavish","sex":"m","age":55,"craft":"lime burner","looks":"white lime dust in his beard and boots, iron poker in hand","temper":"gruff","day":[[6,"kiln-fire","stokes kiln"],[12,"cabin","eats"],[14,"shed","heads barrels"],[21,"cabin"]],"home":"cabin","trade":{"sells":{"stone":24,"bar":80,"charcoal":45},"buys":{"wood":20,"food":22,"oil":42}},"lines":{"hello":["See those curved shells in the buff rock? A whole sea floor sat here before the first pine sprouted.","See those curved shells in the buff rock? A whole sea floor sat here before the first pine sprouted.","Three river-pirates have camped on the west point of this island and keep robbing our lime scows!"],"again":["Keep your water canteen tight. Lime dust gets in your throat faster than coal smoke.","Once those scow-raiders are chased off the point, Duncan at Goose Island needs our tally bills."],"evening":["Kiln glows dull orange till midnight. Keeps the island warmer than a hearth."],"rain":["Cover the slaked barrels first! Wet quicklime heats up hot enough to set a scow on fire!"],"winter":["We burn till ice locks the channel, then haul the last casks over the snow by horse."],"known":["Solid boots and no fear of lime dust. You’re alright in my book."],"trouble":["Start a fight beside a lime kiln and you’ll walk out whiter than a ghost!","Put that iron down before my quarrymen drop a sledgehammer on your toe!"],"about":["Young Paolo splits limestone cleaner than any man on the lake.","Keep clear of the old speaking holes over on Great Manitou when the swell rises. Gives folk the shivers."]},"people":"dwarf"},
  {"id":"paolo","name":"Paolo Ferraro","sex":"m","age":34,"trade":"quarryman","looks":"stone-dusted cap, iron star-drill tucked in his sash, steady smile","temper":"steady","day":[[6,"kiln-fire","splits rock"],[12,"cabin","cooks pasta"],[14,"slip","loads sledge"],[21,"cabin"]],"home":"cabin","lines":{"hello":["Tap, turn, tap, turn. Good buff limestone splits like bread when you read the bedding line.","Fourteen barrels headed and dry. Ready for the scow soon as the point is clear.","My cousins are grading track along the north road. I prefer the island breeze."],"again":["Fourteen barrels headed and dry. Ready for the scow soon as the point is clear.","Watch your step on the shale slope down to the landing."],"evening":["I sit on the warm stone wall at dusk and watch the barge lights pass White Stair."],"rain":["Wet limestone turns slick as grease. Better work under the shed roof today."],"winter":["I head back to the wagon road grading gang when the bay freezes over."],"known":["Good to see a friendly craft off the point!"],"trouble":["Hey! Keep that weapon away from our barrels!","Put it down before you meet a four-pound quarry hammer!"],"about":["Angus talks rough, then slips extra bacon into every man’s lunch pail.","Those goats eat anything, including half of Hughie’s tally sheet yesterday."]},"people":"dwarf"},
  {"id":"hughie","name":"Hughie MacLean","sex":"m","age":29,"trade":"scowman","looks":"chalk-white boots, leather gloves, squinting eyes","temper":"wry","day":[[7,"slip","checks ropes"],[11,"shed","rolls barrels"],[16,"kiln-fire","chops cordwood"],[21,"cabin"]],"home":"cabin","lines":{"hello":["Roll a three-hundred-pound lime barrel down a rocky path without bouncing it into the lake. Builds character.","Those three raiders pinched two casks of lime and my spare oars Tuesday. Hope it rains on their boat!","If a scow takes water with quicklime aboard, you jump first and think later."],"again":["Oars patched, scow bailed, just waiting for the point to be safe.","Duncan over on Goose Island is waiting on our spring lime tally."],"evening":["White Stair light winks right across the channel once dark falls. Good company."],"rain":["Quicklime and rain are bad neighbours. Tarps tied down double tonight."],"winter":["Sledding lime over ice beats rowing against a headwind any day."],"known":["You handle rough water better than half the freight crews out of Callander."],"trouble":["Step off! We’ve had enough trouble with raiders this week!","Drop that right now!"],"about":["That old stone kiln rim over on Great Manitou burned mortar for the very first rail shed in North Bay.","Minnie brings us fresh fish whenever the chop lets her paddle out."]},"people":"dwarf"},
  {"id":"minnie","name":"Minnie Shaw","sex":"f","age":43,"craft":"island cook","looks":"red wool scarf, stoneware jug on her hip, brisk laugh","temper":"cheerful","day":[[6,"cabin","bakes bannock"],[11,"kiln-fire","hangs kettle"],[16,"cabin","salts fish"],[21,"cabin"]],"home":"cabin","trade":{"sells":{"spitfish":34,"peasoup":52,"sprucebeer":34},"buys":{"meat":74,"berries":44,"grain":22}},"lines":{"hello":["Lime dust gets into everything except my soup pot, because I keep a stone on the lid!","Three quarrymen and two goats eat as much as a logging camp. Care for a mug of spruce beer?","Those goats keep us in milk and eat every juniper bush round the cabin."],"again":["Bring me fresh berries from the mainland next time you sail out and I’ll double your spruce beer.","Heard the raiders on the west point yelling at each other over burnt beans last night. Amateurs."],"evening":["Best stewpot on the Manitous is right here on the hearth."],"rain":["Snug inside when the wind howls off the open reach."],"winter":["We pack up before Christmas and rent a warm cottage near Callander till April."],"known":["Welcome back to the island! Pull up a barrel and have a warm plate."],"trouble":["Get that weapon out of my doorway before I toss hot soup on your knees!","Angus! Paolo! Unwelcome company!"],"about":["Angus pretends he can’t stand the goats, then feeds them carrot tops behind the shed.","Paolo’s pasta puts my dumplings to shame, though I’d never tell him to his face."]},"people":"dwarf"}
 ],
 finds:[
  {"id":"fossil-shelf","x":-10,"z":5,"y":0.7,"label":"Inspect the fossil limestone tray","text":"Two neat pieces of pale sea-shell stone and a forgotten quarryman’s chisel.","give":{"stone":3,"tools":1}}
 ],
 jobs:[
  {"id":"manitou-lime.scow-raiders","giver":"angus","title":"Raiders on Little Manitou","kind":"bandits","offer":"Three scow-raiders have squatted less than half a mile north-northwest of here on the rocky west point of Little Manitou and been holding up our lime boats. Drive those three off the point, then carry our sealed lime tally west across the water to Duncan MacAllister at Goose Island Landing.","ask":"Clear the scow-raiders and deliver the tally","steps":[{"do":"clear","x":24625,"z":-2195,"n":3,"grade":2,"who":"the scow-raiders","log":"Drive off the three scow-raiders camped on the west point of Little Manitou."},{"do":"carry","parcel":"a wax-sealed lime tally","to":"goose-island-landing.duncan","text":"Manitou’s clear and the tally’s dry! Good work, friend. I’ll signal the freight tug tomorrow morning.","log":"Carried the lime tally safely to Duncan MacAllister at Goose Island Landing."}],"reward":{"gold":40,"stone":4,"oil":2},"after":"Channel’s open again and the wagon road mortar’s moving! Here’s your silver, clean of lime dust."}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"listing-range-light",
 size:"cluster",
 kind:"Granite-crib range light & herring smokehouse",
 on:"water",
 name:"The Listing Range Light",
 x:24566,
 z:8646,
 y:0,
 yaw:0,
 r:36,
 view:1850,
 text:"An octagonal red-and-white banded range lighthouse anchored onto a real submerged granite shoal in empty Lower South Bay, leaning six honest degrees to starboard because the keeper packed the starboard cellar with salted herring casks. Every floor inside and out truly tilts under your boots while loose kegs and oil pots roll downhill, a giant brass plumb-bob hangs half a metre off the tower wall above a sign reading TOWER IS PLUMB / CHECK YOUR KEEL, and alder smoke rises from the twin smokehouse stacks.",
 decks:[
  {"x":1.5,"z":10.6,"w":10.6,"d":4.8,"y":0.56},
  {"x":1.6,"z":7.5,"w":2.6,"d":2.4,"a":0,"y":1.51,"to":0.56},
  {"x":-2,"z":-0.3,"a":1.5707963,"w":13.8,"d":10.4,"y":2.437,"to":1.344},
  {"x":5.2,"z":4,"a":1.5707963,"w":5.2,"d":4,"y":1.344,"to":0.923},
  {"x":5.2,"z":-6.2,"a":1.5707963,"w":2,"d":4,"y":1.344,"to":0.923},
  {"x":5,"z":-2.4,"a":1.5707963,"w":5.6,"d":3.6,"y":0.66,"to":0.281},
  {"x":5.1,"z":0.9,"w":3.8,"d":1.6,"a":0,"y":0.46,"to":1.18},
  {"x":0,"z":0,"a":1.5707963,"w":5,"d":5,"y":2.084,"to":1.558},
  {"x":0.82,"z":-0.82,"r":1.3,"hole":0.26,"y":1.85,"rise":3.65,"turns":2.5,"from":0.4,"hand":1},
  {"x":1,"z":0,"a":1.5707963,"w":5.3,"d":5.3,"y":11.305,"to":10.748}
 ],
 beacons:[
  {"x":1.17,"y":12.8,"z":0,"colour":16768674,"size":16,"sweep":0.32,"reach":2000}
 ],
 paths:[
  [-4.6,-1.6,-4.6,3.8,1.2],
  [-4.6,3.8,0,3.8,1.2],
  [0,3.8,4.4,3.8,1.2],
  [0,3.8,0,0.4,1.2],
  [4.4,3.8,4.4,0.8,1.2],
  [4.4,0.8,4.4,-2.2,1.2]
 ],
 props:[
  {"id":"rlight-core","type":"sign","custom":"listing-range-light","x":0,"z":0,"a":0}
 ],
 doings:[
  {"id":"rlight-winch","do":"work","x":4.8,"z":-2.4,"level":0.49,"reach":2.8,"sound":"chain","label":"Wind the cellar clockwork counterweight drum","pair":{"kind":"work","stateKey":"rangeSweep","wait":10,"reach":20,"leave":22,"resident":"morag","residentName":"Morag MacNab","verb":"wind the cellar clockwork counterweight and trip the Fresnel brake with","solo":"wind the cellar counterweight drum with Morag MacNab","secs":22,"soloSecs":8,"sound":"horn","tale":"south-bay-range-sweep","keep":"true-spirit-level","good":"oil","waitMsg":"Heaving the brass clockwork drum tight in the tilted herring cellar. Waiting up to {wait} s for a second hand on the lantern gallery brake, or press again to {solo}.","hostMsg":"You crank the cellar counterweight dead tight just as {partner} trips the brass Fresnel brake overhead! The red-and-white range beam roars across South Bay while the reed horn blasts, and Murdoch grudgingly parts with his \"True\" Spirit Level.","guestMsg":"You throw the brass Fresnel brake right as {partner} winds the cellar counterweight drum! Crimson and white range beams sweep clean across South Bay while the reed horn bellows, earning you Murdoch’s \"True\" Spirit Level.","bonusLine":"Fernand tosses a pint copper of coal oil up from the smokehouse doorway and shouts in French that the vibration just rolled three more kegs to starboard.","soloMsg":"You and Morag crank the cellar counterweight taut and give the reed horn a brief test blast across South Bay. Morag wipes brass grease from her cuff: sweeping the full crimson-and-white sector takes one hand winding the cellar drum while a second hand holds the Fresnel brake open up on the gallery."},"lines":["The heavy brass clockwork drum groans up the tilted cellar wall, lifting three hundred pounds of cast iron past Fernand’s salted herring casks."]},
  {"id":"rlight-brake","do":"work","x":1,"z":2,"level":11.03,"reach":2.8,"sound":"horn","label":"Release the Fresnel prism brake & pump the reed foghorn","pair":{"kind":"work","stateKey":"rangeSweep","wait":10,"reach":20,"leave":22,"resident":"morag","residentName":"Morag MacNab","verb":"hold the Fresnel brake open and wind the cellar counterweight with","solo":"pump the reed foghorn and test the brake with Morag MacNab","secs":22,"soloSecs":8,"sound":"horn","tale":"south-bay-range-sweep","keep":"true-spirit-level","good":"oil","waitMsg":"Pumping the reed foghorn bellows and holding the brass prism lever open on the leaning gallery. Waiting up to {wait} s for a second hand on the cellar counterweight drum, or press again to {solo}.","hostMsg":"You throw the Fresnel brake and pump the reed foghorn just as {partner} winds the cellar counterweight taut! The red-and-white range beam sweeps clear across South Bay, shaking loose a stray herring keg below, and Morag hands you Murdoch’s \"True\" Spirit Level.","guestMsg":"You heave the cellar counterweight tight right as {partner} trips the prism brake overhead! Twin red-and-white fans flare out across South Bay to a blast of the reed horn, and you win Murdoch’s \"True\" Spirit Level.","bonusLine":"Fernand leans out of the smokehouse with a fresh pint of coal oil and calls up that every gull in Callander Bay just sat down.","soloMsg":"You and Morag trip the brass prism brake and pump a proud, indignantly level blast out of the reed horn. Morag nods toward the stairwell: locking the full crimson-and-white sweep takes a second pair of hands winding the cellar counterweight drum at the same moment."},"lines":["The brass reed foghorn lets out a deep, indignantly level blast while the Fresnel lens rings spin past the leaning window mullions."]},
  {"id":"rlight-keg","do":"work","x":-1.8,"z":3.6,"level":1.87,"reach":2.6,"sound":"wood","label":"Shove Fernand’s runaway herring keg uphill","lines":["You heave the wet oak herring keg six feet up the tilted crib planks. It pauses one hopeful second near the port rail, thinks better of it, and thunders straight back down against the starboard coaming."]}
 ],
 finds:[
  {"id":"rlight-smokehouse-tin","x":-4.4,"z":-2,"y":2.14,"label":"Lift the copper box beside the alder smokehouse","text":"Packed dry beside Fernand’s alder chips are two fillets of warm smoked Nipissing herring, a pint copper of coal oil, and four hand-whittled cedar table shims.","give":{"food":2,"oil":1,"gold":4}}
 ],
 people:[
  {"id":"murdoch","name":"Murdoch MacNab","sex":"m","age":61,"craft":"range-light keeper","looks":"peaked keeper’s cap worn slightly crooked to match the floor, brass spyglass, pocket spirit level with a suspicious red dot","temper":"stubborn","day":[[6,[-2.6,4.2],"inspects his plumb-bob"],[11,[-0.8,0.6],"checks the shimmed table inside"],[15,[1.4,4.4],"scans South Bay"],[19,[-0.8,0.6],"trims the wicks"],[22,[-0.8,-0.8]]],"trade":{"sells":{"oil":26,"food":18,"cloth":24},"buys":{"wood":18,"tools":38,"charcoal":22}},"lines":{"hello":["Mind your boots coming up the gangplank, and do not start telling me the tower leans. This crib is dead plumb to the hair; it is the whole east side of Lake Nipissing that has settled since eighty-eight.","Look at my brass spirit level on the table inside if you doubt me. Bubble sits square on the centre mark every hour of the day, rain or gale.","Fernand insists on stacking forty salted herring casks down the starboard cellar, yet I promise you granite does not budge for a few fish."],"again":["That brass plumb-bob on the gallery rail swings east because of the South Bay magnetic anomaly. Nothing whatever to do with the masonry.","Wind the cellar clockwork drum while somebody trips the Fresnel brake upstairs if you want to see our full red-and-white range beam sweep the bay."],"evening":["Dusk is when South Bay earns her keep. Nobody misses a red-and-white range sector from three miles out, even if their own keel is six degrees off."],"rain":["Rain runs clean off the starboard coping at twice the ordinary speed. Best drainage in the Crown Lighthouse Service, if you ask me."],"winter":["Come January the lake freezes dead flat right up to my starboard rail, which only proves the ice is crooked too."],"known":["Still checking my horizon? Keep that spirit level dry and never rub the glass with turpentine, or you will spoil the calibration."],"trouble":["Leave those cedar shims under my table legs alone! Took Morag twenty minutes to get the teapot level!","Watch that runaway herring keg before it takes your ankles!"],"about":["My brother-in-law Fernand smokes the finest alder herring on Nipissing, though I wish he would stack his casks on the port side for once.","Morag keeps the foghorn ledger neat as print. Only soul on this shoal who never spills her soup."]},"people":"dwarf"},
  {"id":"fernand","name":"Fernand Guérin","sex":"m","age":49,"craft":"herring-smoker & cooper","looks":"alder-smoked canvas apron, rolled flannel sleeves, oak bung-mallet tucked in his belt","temper":"merry","day":[[6,[-4.6,-1.6],"feeds alder chips to the smokehouse"],[11,[4.2,-2.2],"rolls another herring cask to starboard"],[15,[-4.2,-1.4],"hangs fresh herring on the cedar racks"],[19,[3.8,2.6],"chases a runaway keg"],[22,[-0.6,0.4]]],"trade":{"sells":{"food":16,"fish":18,"wood":14},"buys":{"charcoal":20,"oil":24}},"lines":{"hello":["Bienvenue sur le quai qui penche! Watch the loose barrel on the deck, mon ami, elle roule plus vite que mon beau-frère ne veut l’avouer!","Je fume le hareng au bois d’aulne depuis le matin. Murdoch says put the heavy casks on the high side, mais les barils descendent tout seuls vers tribord!","Goûte à mon poisson fumé avant de grimper dans la tour. C’est meilleur que de discuter du niveau à bulle avec Murdoch!"],"again":["Encore un tonneau qui a glissé jusqu’à la lisse! Give that keg a shove uphill if you like, tu vas voir, she comes straight back down like a dog.","Si tu veux allumer le grand phare rouge et blanc, tourne le treuil dans la cave pendant que quelqu’un lâche le frein là-haut."],"evening":["La fumée d’aulne sent bon sur l’eau le soir. Even the gulls over Callander Bay turn their heads toward our stacks."],"rain":["Il pleut, tant mieux pour le feu d’aulne! Slow smoke makes the herring shine like copper."],"winter":["En hiver, mes tonneaux de hareng font de très bons traîneaux jusqu’à la glace."],"known":["Ah, te voilà revenu! Murdoch still swears the lake is crooked, et moi je garde mes barils bien calés."],"trouble":["Attention au tonneau, sacrebleu!","Ne touche pas au feu d’aulne avec des bottes mouillées!"],"about":["Murdoch est un bon gars, mais il a peint un petit point rouge sur son niveau à bulle pour avoir toujours raison.","Morag et moi on cache des cales de cèdre sous la table chaque matin avant qu’il ne verse son thé."]},"people":"dwarf"},
  {"id":"morag","name":"Morag MacNab","sex":"f","age":27,"craft":"signal-hand & ledger-keeper","looks":"navy wool jumper, brass foghorn ledger under one arm, pocketful of whittled cedar wedges","temper":"dry","day":[[6,[1,1.8,11.03],"checks the Fresnel lens on the gallery"],[11,[0.8,0.8],"shins cedar wedges under the table"],[15,[1,1.8,11.03],"keeps the South Bay signal watch"],[19,[0.8,0.8],"entries in the foghorn ledger"],[22,[0.4,-0.8]]],"lines":{"hello":["Six degrees and two minutes of starboard list, measured honestly from the window sill, though you did not hear that from me. Uncle Murdoch thinks the east shore dropped.","Climb the spiral stairs up to the lantern gallery if you want the full view of South Bay. You can feel all six degrees in your calves eleven metres up.","I whittle three new cedar wedges a week so our soup stays in the tureen. Uncle Murdoch credits his own steady hand."],"again":["Climb the spiral stairs up to the lantern gallery if you want the full view of South Bay. You can feel all six degrees in your calves eleven metres up.","Wind the counterweight down in the herring cellar and trip the prism brake up on my gallery; the red sector lights up the whole bay."],"evening":["Once the dusk mist gathers over South Bay, our sweeping beam reaches clear past Boomhead and the south ferry."],"rain":["Keep a hand on the spiral rail climbing up in wet weather; the inner wall leans toward your left shoulder all the way round."],"winter":["In January I slide the coal scuttle across the keeper’s room floor with one toe and it parks itself beside the stove."],"known":["Glad you got the red sector sweeping! Uncle Murdoch has been beaming since the horn blew, and he still has not noticed his painted spirit level is gone."],"trouble":["Steady on the gallery rail, it is a clear eleven metres down to the shoal!","Watch your footing on the tilted boards!"],"about":["Uncle Murdoch painted that red dot on the spirit-level vial with red-lead lantern paint three summers ago and swore himself into believing it.","Uncle Fernand stacks every single fresh herring keg on the low starboard side because rolling them uphill makes his back ache."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"south-bay-ferry",
 size:"cluster",
 kind:"Cable ferry landing",
 on:"shore",
 name:"South Bay Ferry Landing",
 x:29075,
 z:11725,
 yaw:-1.31,
 r:38,
 text:"A weathered plank slip and heavy cable winch face the sheltered islands of South Bay. A rusted iron bell hangs by the waiting shed for travellers who want the scow pulled across.",
 buildings:[
  {"id":"boathouse","type":"boathouse","x":-8,"z":5,"a":0.22,"name":"South Bay Ferry Slip","paint":5924974,"seed":61,"open":true},
  {"id":"hut","type":"hut","x":8,"z":4,"a":-0.25,"name":"Ferry Waiting Shed","paint":8153424,"seed":63,"open":true},
  {"id":"cabin","type":"cabin","x":0,"z":-9,"a":0,"paint":7034434,"seed":65,"open":false}
 ],
 props:[
  {"id":"jetty","type":"jetty","x":0,"z":26,"to":[0,44]},
  {"id":"winch","type":"crates","x":-4,"z":21,"a":0},
  {"type":"rowboat","x":10,"z":25,"a":-0.3},
  {"type":"canoe","x":-11,"z":24,"a":0.5},
  {"type":"sign","x":4,"z":18,"a":0},
  {"id":"bench1","type":"bench","x":6,"z":10,"a":-0.25},
  {"id":"cart1","type":"cart","x":-2,"z":11,"a":0.3},
  {"id":"sawhorse1","type":"sawhorse","x":-5,"z":13,"a":0.2},
  {"id":"barrels1","type":"barrels","x":4,"z":2,"a":0},
  {"type":"lantern","x":2,"z":24,"a":0},
  {"type":"lantern","x":-2,"z":7,"a":0},
  {"type":"woodpile","x":9,"z":-5,"a":0.4},
  {"type":"fire","x":3,"z":-3,"a":0}
 ],
 paths:[
  [0,-9,0,28,3.6],
  [-8,6,8,6,3.2],
  [-6,12,6,12,3],
  [0,-9,0,-28,1.8]
 ],
 beasts:[
  {"kind":"dog","x":4,"z":8,"n":1},
  {"kind":"duck","x":-6,"z":24,"n":3}
 ],
 finds:[
  {"id":"bellbox","x":12,"z":7,"y":0.8,"label":"Check the ferry fare box","text":"Two bent brass tokens, three dry matches and four copper-wrapped coins forgotten under the timetable.","give":{"gold":4,"oil":1}}
 ],
 people:[
  {"id":"marcel","name":"Marcel Robitaille","sex":"m","age":54,"trade":"ferryman","looks":"tar-stained leather gloves, wool toque in July, shoulders like an ox","temper":"gravelly","day":[[6,"winch","checks cable"],[11,"winch","works winch"],[16,"jetty","pulls scow"],[21,"home"]],"home":"cabin","lines":{"hello":["Stand clear of the rope.","Watch the bight when I pull, là. And forget Honoré’s slop: Simone’s pea soup here is the queen of Nipissing!","Free passage if you help me crank the drum. Me, I don’t say no to two strong arms."],"again":["Watch the bight when I pull, là. And forget Honoré’s slop: Simone’s pea soup here is the queen of Nipissing!","Seen a jumpy city clerk on the west island? Buys three pots of biscuit Fridays and won’t meet my eye, bizarre."],"evening":["Last crossing goes at sundown, c’est fini. After that, the shoals belong to the big pike."],"rain":["South wind pushes chop straight up the bay, ostie. Keeps your ankles cold on the scow deck."],"winter":["When it makes cold and South Bay freezes solid, we roll the scow up and charge two crowns to point out the thin ice."],"known":["Good weight in your boots. I’d take you across in a November gale."],"trouble":["Put that away on my slip, tabarnac! Punch a hole in my scow and we’re both swimming!","Back off my dock right now, crisse!"],"about":["My son Léo wants to sign on a towing galley out of Corvenne. Thinks cranking a cable is beneath him.","Walter Greer has been pacing my bench since breakfast waiting on cattle that probably wandered into a cedar swamp.","Ring once for a crossing, twice if you’ve got a cow that hates water, câlisse! Ten crowns a man, twenty a horse.","Three frayed strands left on the winch. When she snaps, tabarnac, we drift to Sturgeon’s Gate, you and me!"]},"people":"human"},
  {"id":"simone","name":"Simone Robitaille","sex":"f","age":51,"craft":"ticket keeper","looks":"knit cardigan, copper tea caddy on the counter, brisk smile","temper":"practical","day":[[7,"barrels1","boils kettle"],[11,"barrels1","sells fares"],[17,"bench1","counts fares"],[21,"home"]],"home":"cabin","trade":{"sells":{"sprucebeer":2,"bannock":2,"fish":2,"chowder":4},"buys":{"berries":2,"sugar":2,"wood":1}},"lines":{"hello":["Exact change if you’ve got it, hot tea while you wait for the scow! And yes, my pea soup beats Honoré’s hands down!","Folks always think a ferry crossing takes two minutes till they feel wet iron chain in their palms, câlisse!","Sit on the bench out of the draught, mon ami; Marcel never casts off without ringing the iron."],"again":["Kettle’s fresh and hot bannock just left the pan! Sit down before your toes freeze, voyons.","Tell Walter his heifers won’t arrive one minute faster for him wearing a trench in my floorboards, ostie!"],"evening":["Shutting the ticket shutter soon. Nothing moves on South Bay after dark except loons and smugglers."],"rain":["Everybody packs into this six-foot shed at once and suddenly remembers they hate wet wool, viarge!"],"winter":["I bake three times the bread once it makes cold and the ice-road opens across South Bay."],"known":["Nice to see a traveller who doesn’t drop mud on my fare sheet."],"trouble":["Out of my shed, tabarnac! Marcel’s got a six-foot boat-hook right outside that door!","Put that iron down this instant, crisse!"],"about":["That quiet fellow on Cedar Cove Island pays cash in crisp Crown Shore bills. Never asks for change.","Marcel’s too proud to ask for help splicing that winch, even when the wire cuts his gloves."]},"people":"human"},
  {"id":"leo","name":"Léo Robitaille","sex":"m","age":22,"trade":"ferry deckhand","looks":"rolled cuffs, brass cap badge from a tugboat, impatient stance","temper":"restless","day":[[6,"sawhorse1","caulks punt"],[11,"jetty","ties lines"],[16,"sawhorse1","greases gears"],[21,"home"]],"home":"cabin","lines":{"hello":["Back and forth, four hundred yards of wet iron cable, twelve times a day. Grand life, câlisse, if you’re a turnip.","Still cranking! My left arm’s twice the size of my right from this drum.","Watch your step on the slip planks, the algae’s slicker than butter."],"again":["Still cranking! My left arm’s twice the size of my right from this drum.","Did you see the size of the towing galley working off Callander last week? Now that’s a real boat."],"evening":["One more bucket to bail and I can finally dry my socks."],"rain":["Rain runs straight down your collar when you’re pulling a bow line."],"winter":["Winter I cut cordwood for the Pinefast boilers. At least trees don’t drift sideways in a crosswind."],"known":["If you hear a barge captain looking for a smart deckhand, drop my name!"],"trouble":["Whoa, easy! No shooting near the boats!","Back off, friend!"],"about":["Mama makes the best chowder on South Bay, which is the only reason I haven’t left yet.","That fellow Walter talks about cattle prices in his sleep, I swear."]},"people":"human"},
  {"id":"walt","name":"Walter Greer","sex":"m","age":63,"trade":"cattle buyer","looks":"checkered vest, chewed pencil behind his ear, mud-spattered gaiters","temper":"impatient","day":[[7,"bench1","checks watch"],[11,"cart1","paces the landing"],[16,"cart1","scans the bay"],[20,"hut","naps on bench"]],"home":"hut","lines":{"hello":["Seen three red steers and a drover who can’t tell Tuesday from Thursday? Supposed to meet me on this slip at dawn!","Still no scow, still no steers. My boots are growing roots into these planks.","Time is money, friend, and the ferryman runs on lake time."],"again":["Still no scow, still no steers. My boots are growing roots into these planks.","Tell me you saw a lad driving three red cattle south of Pinefast. Lie if you have to."],"evening":["If they don’t show before dark I’m buying chickens instead. At least hens fit in a crate."],"rain":["Great. Wet wool and late beef. Couldn’t ask for a finer day."],"winter":["You can drive forty head across frozen Nipissing in half the time it takes to argue with one ferryman."],"known":["Ah, a person who actually moves at a sensible pace! Rare round here."],"trouble":["Hey! I’m a cattle buyer, not a bank! Put that iron down!","Watch where you point that!"],"about":["Simone’s tea is the only thing keeping me from swimming to Pinefast myself.","I saw a rowboat sneak out to the middle island before sunrise with a leather satchel. Funny sort of fisherman."]},"people":"human"}
 ],
 jobs:[
  {"id":"south-bay-ferry.cable-splice","giver":"marcel","title":"The Frayed Ferry Line","kind":"build","offer":"My cable-scow winch has three snapped teeth and a frayed iron drum. One heavy wagon and the whole lot goes into twenty feet of South Bay. Bring two steel billets and a set of tools and help me refit the winch.","ask":"Mend the ferry winch","steps":[{"do":"mend","good":{"bar":2,"tools":1},"at":"south-bay-ferry","x":-4,"z":22,"label":"Refit the ferry winch drum","text":"You drive fresh steel pawls into the gear wheel and splice the frayed hawser clean onto the drum. The handle turns smooth and silent.","log":"The South Bay ferry winch is refitted and smooth."}],"reward":{"gold":24,"chowder":2},"after":"Smooth as a pocket watch! Next time you cross South Bay with a whole herd of oxen, your fare’s on the house.","changes":{"prop":"winch-mended"}}
 ],
 race:"human",
 roadside:true
},
{
 id:"larocque-homestead",
 size:"cluster",
 kind:"Three-generation farm",
 on:"road",
 name:"Larocque Three-Roof Farm",
 x:39304.2,
 z:-3106.68,
 yaw:1.65063,
 r:34,
 text:"Three pitched roofs step down a clean clay rise beside the Corvenne road: grandmother’s squared-log kitchen, the big hay barn, and a cedar sugarshack smelling faintly of burnt maple.",
 buildings:[
  {"id":"house","type":"house","x":-7,"z":-3,"a":0.18,"name":"Larocque Farmhouse","paint":10251854,"seed":71,"open":true},
  {"id":"barn","type":"barn","x":9,"z":-7,"a":-0.3,"paint":8011313,"seed":73,"open":false},
  {"id":"sugarshack","type":"sugarshack","x":-11,"z":8,"a":0.38,"name":"Maple Sugarshack","paint":6508606,"seed":75,"open":true},
  {"id":"henhouse","type":"henhouse","x":10,"z":6,"a":-0.35,"paint":7297863,"seed":77,"open":false}
 ],
 props:[
  {"id":"well","type":"well","x":0,"z":4,"a":0},
  {"id":"cart1","type":"cart","x":5,"z":11,"a":-0.2},
  {"id":"garden1","type":"garden","x":-5,"z":12,"a":0},
  {"type":"fence","x":13,"z":-1,"a":0.2},
  {"type":"fence","x":-13,"z":-10,"a":-0.1},
  {"id":"woodpile1","type":"woodpile","x":-13,"z":2,"a":0.3},
  {"id":"barrels1","type":"barrels","x":-7,"z":8,"a":0},
  {"id":"washing1","type":"washing","x":-1,"z":-11,"a":0},
  {"id":"bench1","type":"bench","x":-4,"z":2,"a":0.15},
  {"id":"trough1","type":"trough","x":6,"z":1,"a":-0.2},
  {"id":"crates1","type":"crates","x":6,"z":7,"a":0.1},
  {"type":"sign","x":4,"z":19,"a":0},
  {"type":"lantern","x":-3,"z":3,"a":0},
  {"type":"lantern","x":3,"z":16,"a":0}
 ],
 paths:[
  [0,-10,0,28,3.2],
  [-7,4,9,4,3.4],
  [-10,8,9,6,2.8],
  [0,-7,9,-7,2.4]
 ],
 beasts:[
  {"kind":"cow","x":14,"z":-16,"n":3},
  {"kind":"horse","x":16,"z":2,"n":1},
  {"kind":"hen","x":10,"z":12,"n":5}
 ],
 finds:[
  {"id":"sugarjar","x":-12,"z":12,"y":0.7,"label":"Check the sugarshack shelf","text":"Two dark bricks of spring maple sugar wrapped in birchbark and a stray silver coin.","give":{"sugar":2,"gold":3}}
 ],
 people:[
  {"id":"maman","name":"Joséphine Larocque","sex":"f","age":78,"trade":"farm matriarch","looks":"silver hair under a black kerchief, hickory cane, eyes that miss nothing","temper":"sharp-tongued","day":[[7,"bench1","shells peas"],[11,"bench1","watches the road"],[16,"bench1","knits wool"],[20,"home"]],"home":"house","lines":{"hello":["Stand straight when you walk up my lane, tabarnouche! My husband cleared forty pine acres with one axe and a bad back.","Three generations under these roofs, câline de bine, and only my granddaughter Adèle has half my sense!","My grandson Rémy thinks a stiff collar and a land broker’s handshake beats honest hay. Maudit foolish boy!"],"again":["Still watching the road! More carriages pass in one summer week now than in ten years when I was thirty, saperlipopette!","Sit on the bench if your knees ache, mon enfant, just don’t spill my bowl of yellow peas."],"evening":["Sun drops behind the bay and the whip-poor-wills start up. Best clock in the country, c’est vrai."],"rain":["Rain on cedar shingles puts everyone to sleep except Rémy, who paces like a trapped mink, maudit!"],"winter":["We hauled six tons of baled hay straight over Nipissing ice in eighty-nine. Nobody drowned and the horses loved her flat!"],"known":["Good posture, honest eyes. Come back when the maple syrup runs and I’ll pour you a saucer on snow."],"trouble":["Put that thing down, tabarnouche, before I whack your shins with hickory!","Off Larocque land right now, maudit vaurien!"],"about":["Adèle can hitch a team faster than her brother and never once bragged about it.","André works too hard and worries too soft. Needs to tell Rémy to stop sneaking off to Corvenne lawyers."]},"people":"human"},
  {"id":"andre","name":"André Larocque","sex":"m","age":53,"craft":"farmer","looks":"broad straw hat, sun-creased neck, grass seeds on his wool trousers","temper":"steady","day":[[5,"trough1","waters team"],[10,"well","draws water"],[15,"cart1","loads hay"],[21,"home"]],"home":"house","trade":{"sells":{"sugar":3,"grain":2,"maple":4,"oatcakes":2},"buys":{"tools":5,"peg":1,"cloth":3}},"lines":{"hello":["Need hard maple, grain or spring sugar? Everything here grew within earshot of the barn.","Need hard maple, grain or spring sugar? Everything here grew within earshot of the barn.","Excuse Maman’s tongue, she’s been bossing three counties since Confederation."],"again":["One more load of cordwood stacked for next April’s boiling and I can sit down.","If you see my boy Rémy talking to wagon road land agents, tell him the south fence still needs three posts."],"evening":["Lantern’s lit in the barn and the loft’s bolted. Quiet night ahead."],"rain":["Let it rain till midnight, so long as it dries before we cut the timothy Friday."],"winter":["Sleigh bells on the frozen lake carry five miles on a clear January morning."],"known":["Always glad to trade with somebody who knows good grain from chaff."],"trouble":["Easy there! This is a working family farm, not a frontier tavern!","Lower that iron and step back to the road!"],"about":["Colette’s bread is the reason even the stage drivers stop at our well for water.","Adèle’s got her grandmother’s grit, thank goodness.","Hay’s dry, oats are heading out, and the wagon road town buys every bushel we can haul north."]},"people":"human"},
  {"id":"colette","name":"Colette Larocque","sex":"f","age":49,"trade":"farmwife","looks":"flour-dusted apron, dark braid pinned high, gentle smile","temper":"warm","day":[[6,"garden1","tends greens"],[11,"crates1","gathers eggs"],[16,"garden1","picks herbs"],[21,"home"]],"home":"house","lines":{"hello":["Well water’s cold as snow if you’ve come up the hill dry. Dipper’s on the post.","Fourteen hens and every one of them thinks the best nest is under the porch steps.","We keep the sugarshack swept all summer so the smell of maple stays in the beams."],"again":["Fresh eggs in the basket and warm oatcakes cooling by the window.","Maman’s in a fine humour today, which means she only scolded Rémy twice before noon."],"evening":["Lamp’s on the kitchen table and the kettle’s singing. Come in if you’re cold."],"rain":["Wet afternoons are for patching quilts and listening to the hens complain."],"winter":["Cellar’s full of potatoes, squash and maple sugar. Let January do its worst."],"known":["Always happy to see your face at the gate! Take a clean drink from the well."],"trouble":["Please, put that away! Don’t frighten Maman!","Leave our yard alone!"],"about":["Rémy’s been whispering with a slick gentleman from Corvenne about wagon road right-of-way lots. It makes my stomach knot.","André still leaves wildflowers on my kitchen step every Sunday morning."]},"people":"human"},
  {"id":"remy","name":"Rémy Larocque","sex":"m","age":24,"trade":"land broker’s runner","looks":"slicked hair, starched celluloid collar, shiny boots ill-suited for mud","temper":"smug","day":[[8,"cart1","polishes boots"],[11,"trough1","checks pocketbook"],[16,"barrels1","waits by lane"],[21,"home"]],"home":"house","lines":{"hello":["Buying land up on the ridge?","Waiting on word from the escarpment ridge. Some men dig ditches; smart men buy the corner lots.","Don’t mind Grandmother. She still thinks a steam draft team is a passing fad."],"again":["Waiting on word from the escarpment ridge. Some men dig ditches; smart men buy the corner lots.","You haven’t been up talking to those provincial surveyors, have you?"],"evening":["Nothing to do out here after dark except listen to cows chew. I belong in town."],"rain":["Mud ruins decent leather. This whole road needs crushed stone."],"winter":["In winter I board in Corvenne and let Papa shovel his own barn door."],"known":["You look like someone who understands cash beats speeches. Remember my face if you ever find useful paper up north."],"trouble":["Whoa! Don’t ruin my coat! I’m unarmed!","Hey, calm down! Take it up with somebody else!"],"about":["Adèle thinks she’s clever hiding my clean riding boots in the hayloft.","Surveyors are just clerks with brass telescopes. Everybody has a price once the blackflies bite."]},"people":"human"},
  {"id":"adele","name":"Adèle Larocque","sex":"f","age":19,"trade":"maple boiler and teamster","looks":"rolled wool sleeves, smudge of wood ash on her cheek, steady gaze","temper":"spirited","day":[[6,"woodpile1","splits maple"],[10,"barrels1","checks sap barrels"],[15,"woodpile1","stacks cordwood"],[20,"home"]],"home":"house","lines":{"hello":["I boil forty gallons of sap down to one gallon of dark syrup every April and don’t scorch a pan.","I boil forty gallons of sap down to one gallon of dark syrup every April and don’t scorch a pan.","Watch the chestnut mare’s heels if you walk behind the wagon."],"again":["Splitting dry maple for next spring’s arch. Good work for working off a temper.","Maman taught me to drive a double team at thirteen. Rémy still gets the reins tangled."],"evening":["Best air of the day is right when the dew hits the clover field."],"rain":["Rain gives me an excuse to grease the harness inside the sugarshack."],"winter":["First warm March sun and the maple sap starts dripping like clockwork."],"known":["Glad you stopped back! Tell me if you spot any stray survey flags up by the escarpment."],"trouble":["Put that weapon down! I split stove wood every morning and this axe is sharp!","Off our farm, now!"],"about":["I caught Rémy handing a bottle of rye and a rolled map to a strange chainman by the culvert last week.","Maman acts fierce, yet she slips extra maple sugar into every traveller’s pocket when she thinks nobody’s looking.","If my brother Rémy offers you a share in a wagon road lot, check that the ground isn’t six feet underwater first."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"temiskaming-survey",
 size:"cluster",
 kind:"Wagon road survey base",
 on:"bush",
 name:"North Trail Survey Post",
 x:36878.18,
 z:-13172.17,
 yaw:0.73252,
 r:34,
 text:"High on the Laurentian escarpment granite, canvas survey marquees and a pine drafting hut stand bristling with red-and-white range poles overlooking the whole eastern reach of Nipissing.",
 buildings:[
  {"id":"bigtent","type":"bigtent","x":-5,"z":-4,"a":0.15,"name":"Chief Surveyor’s Marquee","paint":12893352,"seed":81,"open":true},
  {"id":"cabin","type":"cabin","x":8,"z":-5,"a":-0.3,"name":"Drafting Hut","paint":7166534,"seed":83,"open":true},
  {"id":"cookhouse","type":"cookhouse","x":8,"z":8,"a":-0.4,"paint":6180158,"seed":85,"open":false}
 ],
 props:[
  {"id":"transit","type":"telescope","x":-6,"z":8,"a":0.35},
  {"id":"table1","type":"table","x":2,"z":2,"a":0},
  {"id":"bench1","type":"bench","x":4,"z":5,"a":-0.2},
  {"id":"fire","type":"fire","x":-1,"z":4,"a":0},
  {"type":"kettle","x":-1,"z":5,"a":0},
  {"id":"crates1","type":"crates","x":6,"z":2,"a":-0.2},
  {"type":"barrels","x":-9,"z":2,"a":0},
  {"id":"woodpile1","type":"woodpile","x":2,"z":11,"a":0.3},
  {"id":"sawhorse1","type":"sawhorse","x":-7,"z":4,"a":0.2},
  {"type":"flag","x":-9,"z":10,"a":0},
  {"type":"lantern","x":0,"z":1,"a":0},
  {"type":"lantern","x":2,"z":14,"a":0}
 ],
 paths:[
  [0,-5,0,26,3.4],
  [-7,4,8,4,3.6],
  [-5,-4,8,-5,2.6],
  [-6,8,6,8,2.6]
 ],
 beasts:[
  {"kind":"dog","x":0,"z":6,"n":1}
 ],
 finds:[
  {"id":"plumb","x":12,"z":-3,"y":0.8,"label":"Check the drafting table drawer","text":"A brass-cased plumb bob, a fresh bottle of India ink and three surveyor’s silver tokens.","give":{"ink":1,"gold":4,"tools":1}}
 ],
 people:[
  {"id":"alistair","name":"Alistair Finlayson","sex":"m","age":49,"trade":"chief provincial surveyor","looks":"tweed Norfolk jacket, brass pocket compass on a chain, stern grey eyes","temper":"exacting","day":[[6,"transit","sights bearings"],[11,"transit","checks meridian"],[16,"table1","reviews maps"],[21,"home"]],"home":"bigtent","lines":{"hello":["Do not brush against the tripod legs! Three hours levelling that bubble on cold granite!","My meridian checks out on the stars, yet my eastern witness stakes have mysteriously walked two hundred yards west.","Sixty-six feet to a chain, eighty to a mile; every half-inch error becomes a lawsuit by Temiskaming."],"again":["My meridian checks out on the stars, yet my eastern witness stakes have mysteriously walked two hundred yards west.","Speak plain if you’ve climbed all the way up this ridge with news."],"evening":["Clear north star tonight. Best check on a crooked compass needle God ever hung in the sky."],"rain":["Wet field paper tears under a hard lead pencil. Keeps Rupert miserable all afternoon."],"winter":["Winter surveying is actually cleaner: swamps freeze flat and you can chain straight across lakes."],"known":["You’ve got steady boots for escarpment rock. Most visitors arrive gasping like landed perch."],"trouble":["Lower that firearm immediately! This is a Crown provincial survey party!","Step away from the transit instruments!"],"about":["Hector is a cynical devil, yet he can spot a shifted hub stake from fifty paces.","Gus boils coffee strong enough to strip varnish off a level rod."]},"people":"human"},
  {"id":"hector","name":"Hector Beaudoin","sex":"m","age":33,"trade":"head chainman","looks":"striped flannel shirt, steel survey chain coiled on his arm, wry smirk","temper":"sardonic","day":[[6,"crates1","uncoils chain"],[11,"crates1","checks stakes"],[16,"transit","logs bearings"],[21,"home"]],"home":"bigtent","lines":{"hello":["Never trust a stake somebody else hammered in after dark.","Never trust a stake somebody else hammered in after dark.","Watch the edge south of camp unless you want a very fast shortcut back to Corvenne."],"again":["Still chasing Alistair’s missing two hundred yards. Stakes don’t grow legs by themselves.","Seen young Fergal out at the west fly-camp? Tell him his spare boots are still drying by Gus’s stove."],"evening":["At least up on this rock the evening breeze blows the blackflies down into the valley."],"rain":["Steel chain rusts in one wet afternoon if you don’t wipe it down with pork grease."],"winter":["Last January my eyelashes froze shut reading a vernier scale. Good times."],"known":["Glad to see someone climb this hill who isn’t trying to sell us swamp lots."],"trouble":["Whoa, easy! Shoot the chain and Alistair will dock both our wages!","Put it away, friend!"],"about":["Lauri clears a sightline through spruce faster than three ordinary axemen and never breaks a sweat.","Rupert nearly fainted when a grouse flushed under his drafting stool yesterday.","Steel tape through alder brush, mosquitoes in your nose, granite under your knees, two crowns a day. Pure bliss, tabarnac."]},"people":"human"},
  {"id":"finn","name":"Lauri Rantanen","sex":"m","age":27,"trade":"axeman and blazer","looks":"broad hands, double-bit axe resting on his shoulder, calm pale eyes","temper":"quiet","day":[[6,"sawhorse1","sharpens axe"],[11,"woodpile1","splits hub stakes"],[16,"sawhorse1","trims range poles"],[21,"home"]],"home":"bigtent","lines":{"hello":["Clean blaze on a white pine lasts forty years. Sloppy notch rots in two.","Rock up here is hard, timber’s straight, air’s clean. Good country.","Keep clear when the brush chips fly."],"again":["Line’s cut clean three hundred yards north. Waiting on the brass glass to catch up.","Found fresh boot nails on the west trail yesterday. Not our crew’s iron."],"evening":["Good fire, quiet rock, stars bright as frost."],"rain":["Wet spruce handle slips if you don’t wrap it with pine resin."],"winter":["Snow makes the brush easier to walk over. I prefer November."],"known":["Good axe work speaks for itself. You walk quiet in the bush."],"trouble":["Put down the gun. No trouble on this hill.","Back away from camp."],"about":["Hector talks for three men so I don’t have to.","Gus makes honest pea soup, though he puts too much salt when he’s mad at Rupert."]},"people":"human"},
  {"id":"rupert","name":"Rupert Aldridge","sex":"m","age":23,"trade":"junior draughtsman","looks":"ink smudges on his cuffs, round spectacles, mosquito veil pushed onto his hat","temper":"fussy","day":[[7,"table1","rules ink lines"],[11,"table1","plots contours"],[16,"bench1","dries map sheets"],[21,"home"]],"home":"cabin","lines":{"hello":["Mind the breeze when you open the hut door! One gust and three weeks of contour tracing ends up in Trout Lake!","Nobody in the Queen’s Park office mentioned that northern mosquitoes bite right through boiled wool socks.","My ink freezes in April and attracts midges in July. Truly a heroic profession."],"again":["Re-drawing sheet fourteen because someone moved hub stake forty-two! I just finished inking the title block!","Have you any oil of citronella? I will trade my lunch biscuit."],"evening":["Every single night I count twelve new bites and write an indignant letter to my aunt in Kingston."],"rain":["Damp paper warps by a sixteenth of an inch. Unacceptable!"],"winter":["I am requesting a transfer to the capital drafting room before the first snowflake falls."],"known":["Oh good, you know how to close a door without creating a cyclone."],"trouble":["Good heavens! Don’t wave a firearm near my India ink!","Alistair! Help!"],"about":["Alistair expects my lettering to look engraved by machinery while a horsefly sits on my nose.","Gus refuses to strain the pine needles out of the camp tea. Calls them seasoning."]},"people":"human"},
  {"id":"gus","name":"Gus O’Neill","sex":"m","age":55,"craft":"bush cook","looks":"sooty canvas apron, battered copper pot, grey whiskers","temper":"gruff","day":[[5,"fire","lights cookfire"],[11,"fire","boils stew"],[17,"woodpile1","fetches kindling"],[21,"home"]],"home":"cookhouse","trade":{"sells":{"pemmican":4,"stew":3,"sprucebeer":2,"bannock":2},"buys":{"meat":2,"fish":2,"berries":2}},"lines":{"hello":["Every ounce of flour on this ridge came up on a man’s back. Waste a crust and I’ll hand you a pack-strap.","Every ounce of flour on this ridge came up on a man’s back. Waste a crust and I’ll hand you a pack-strap.","Got hot stew and cold spruce beer if you’ve got coin or fresh game meat."],"again":["Kettle’s still simmering. Rupert complained about a cedar twig in his tea so I added two more.","Bring me fresh deer meat and I’ll pay better than the town butcher."],"evening":["Dishes scrubbed with clean sand, fire banked for dawn."],"rain":["Trying to bake bannock in a leaky cookhouse builds character, mostly bad character."],"winter":["Pork fat freezes white on the copper plates in thirty seconds. Eat fast!"],"known":["You clean your bowl without whining. Come back anytime."],"trouble":["Get out of my cook-fire before I brain you with a Dutch oven!","Put that iron away!"],"about":["Lauri eats twice as much as Rupert and does five times the work. Fair arithmetic.","Alistair’s been pacing since Tuesday over those shifted wagon road stakes."]},"people":"human"}
 ],
 jobs:[
  {"id":"temiskaming-survey.lost-chain","giver":"alistair","title":"The False Meridian","kind":"mystery","offer":"Someone pulled and re-drove our western baseline stakes two hundred yards off meridian, steering the new wagon road right onto a private timber claim. Check the witness stake at Granite Baseline Camp six and a half miles west along the escarpment, question Fergal there and the Italian navvy foreman Bruno at Culvert Nine Camp three and a half miles south on the Corvenne road, and find out who paid for the fraud.","ask":"Investigate the shifted stakes","steps":[{"do":"find","at":"escarpment-survey-fly","x":4,"z":2,"label":"Inspect the re-driven witness stake","text":"The brass witness cap has fresh hammer dents and a splinter of cedar painted with a Corvenne land-broker’s red lot mark.","log":"The re-driven stake carries a Corvenne land-broker’s red paint mark."},{"do":"ask","who":"escarpment-survey-fly.paddy","text":"Fergal lowers his voice. \"Night before last a slick fellow in shiny boots came up from the Larocque farm with a bottle of rye and a brass hammer. Offered me twenty gold to look the other way. I told him to jump off the cliff, so he must have driven the stake himself after I turned in!\"","log":"Fergal identifies a slick man from the Larocque farm offering bribes."},{"do":"ask","who":"italian-navvy-camp.marco","text":"Bruno spits in the ditch. \"That peacock Rémy Larocque! Passed my culvert twice carrying painted cedar stakes and bragging he’d sell his father’s swamp to the wagon road for ten times its worth.\"","log":"Bruno confirms Rémy Larocque moved the stakes to inflate his land claim."},{"do":"choose","text":"You have proof that Rémy Larocque tampered with Crown survey stakes to divert the wagon road onto his speculator’s lot.","options":[{"say":"Report Rémy’s fraud to Chief Surveyor Alistair so the wagon road line stays true.","then":[{"do":"ask","who":"temiskaming-survey.alistair","text":"Alistair slams his field book shut. \"Tampering with a Crown meridian! I’ll have the stakes reset by noon and a warrant sent down to Corvenne. Here is the Crown reward, well earned.\"","log":"Alistair reset the true meridian and paid the Crown reward."}],"end":"line-true"},{"say":"Visit Rémy at Larocque Farm and take his hush-money to leave the stakes shifted.","then":[{"do":"ask","who":"larocque-homestead.remy","text":"Rémy grins like a fox and counts heavy coins into your palm. \"Now there’s a practical mind! By the time Alistair checks that corner again, the timber option will be signed and sealed.\"","log":"You pocketed Rémy’s hush-money and left the stakes shifted."}],"end":"bribe-taken"}]}],"reward":{"gold":30,"ink":1},"after":"A true line across Shield granite is worth ten lawyers. Thank you."}
 ],
 race:"human",
 roadside:true
},
{
 id:"st-jude-big-church",
 size:"cluster",
 kind:"Oversized parish church",
 on:"road",
 name:"St. Jude-in-the-Pines",
 x:33541.86,
 z:7724.06,
 yaw:0.3768,
 r:34,
 text:"A tall, ambitious timber chapel built to hold four hundred wagon road workers who never came, because the junction went twelve miles east to Bellsound instead. Twelve pews get dusted every Friday anyway.",
 buildings:[
  {"id":"chapel","type":"chapel","x":-2,"z":-6,"a":0,"name":"St. Jude-in-the-Pines","paint":14472645,"seed":91,"open":true},
  {"id":"cabin","type":"cabin","x":10,"z":4,"a":-0.35,"name":"The Presbytery","paint":7889999,"seed":93,"open":false},
  {"id":"stable","type":"stable","x":-12,"z":6,"a":0.35,"paint":7230528,"seed":95,"open":false}
 ],
 props:[
  {"id":"hitch1","type":"hitch","x":-6,"z":11,"a":0.2},
  {"id":"bench1","type":"bench","x":4,"z":6,"a":-0.25},
  {"id":"bench2","type":"bench","x":-4,"z":5,"a":0.25},
  {"id":"garden1","type":"garden","x":8,"z":10,"a":0},
  {"id":"cart1","type":"cart","x":-9,"z":11,"a":0.3},
  {"type":"sign","x":4,"z":18,"a":0},
  {"type":"lantern","x":-2,"z":3,"a":0},
  {"type":"lantern","x":2,"z":15,"a":0},
  {"type":"woodpile","x":11,"z":-3,"a":0.2},
  {"id":"well","type":"well","x":5,"z":-4,"a":0},
  {"type":"fence","x":-12,"z":14,"a":0}
 ],
 paths:[
  [0,-6,0,28,3.6],
  [-8,4,8,4,4.2],
  [-10,9,8,9,3.2],
  [0,-4,6,-4,2.2]
 ],
 beasts:[
  {"kind":"horse","x":-14,"z":14,"n":1},
  {"kind":"cat","x":2,"z":4,"n":1}
 ],
 finds:[
  {"id":"hymnal","x":1,"z":2,"y":0.7,"label":"Check the choir loft donation box","text":"A clean linen handkerchief, a brass tuning fork and three silver sixpences left for organ bellows glue.","give":{"cloth":1,"gold":3}}
 ],
 people:[
  {"id":"pere-lajeunesse","name":"Father Ambroise Lajeunesse","sex":"m","age":62,"trade":"parish priest","looks":"worn black cassock dusted with pine pollen, broad kind face, stubborn chin","temper":"stubborn","day":[[6,"bench1","reads breviary"],[11,"bench1","greets travellers"],[16,"well","draws water"],[20,"home"]],"home":"cabin","lines":{"hello":["Step inside if you like, there are three hundred and eighty-eight spare seats and the acoustics are magnificent!","Still waiting on clean altar linen and lamp oil. An empty church is one thing; a dusty church is a sin.","When the bishop inspects next month, every last pine bench will shine like a cathedral nave."],"again":["Still waiting on clean altar linen and lamp oil. An empty church is one thing; a dusty church is a sin.","Tell Malcolm Kerr up at Clover Hollow that my roof doesn’t leak, which puts us even."],"evening":["Echoes in this nave carry a whisper right up to the rafters after dusk."],"rain":["Thirty stalls in the drive-shed and two horses on Sunday. Plenty of dry room for your mount."],"winter":["Takes three cords of dry maple just to keep my fingers warm enough to turn the missal in January."],"known":["Blessings on your boots, friend. Always welcome under this oversized roof."],"trouble":["Put that weapon away on sacred ground! Shame on you!","Not on the steps of St. Jude’s!"],"about":["Octave polishes forty pews a week with beeswax and refuses to skip even the back rows.","Eulalie fights that wheezing reed harmonium like Jacob wrestling the angel."]},"people":"elf"},
  {"id":"octave","name":"Octave Pelletier","sex":"m","age":57,"trade":"verger","looks":"beeswax copper in his pocket, rolled wool sleeves, silver spectacles","temper":"meticulous","day":[[7,"cart1","unloads beeswax"],[11,"hitch1","trims lantern wicks"],[16,"cart1","sweeps steps"],[20,"home"]],"home":"cabin","lines":{"hello":["Careful on row seven, fresh beeswax! Took me two hours to get the boot-scuffs off from Easter.","People laugh at a forty-pew chapel in the pines until a wedding comes through from three townships at once.","Counted forty-two windowpanes this morning and only one spider. Good week."],"again":["Halfway down the north aisle. Should finish the back benches right before the bishop’s buggy appears.","If you bring lamp oil, make sure it’s clear. Smoky wicks turn my rafters black."],"evening":["Every brass candlestick straight to the quarter-inch. Good night’s rest."],"rain":["Rain drums like an organ voluntary on a shingle roof this wide."],"winter":["Frost paints ferns on every tall window until noon."],"known":["You wiped your soles on the scraper. You’re welcome in my aisle any Sunday."],"trouble":["Stop that! Do you know how long it takes to patch plaster?","Out of the churchyard right now!"],"about":["Mrs. Morrison brings fresh cedar boughs every Saturday even in mud up to her ankles.","Father Lajeunesse won’t hear a word about pulling down the back half of the nave."]},"people":"elf"},
  {"id":"eulalie","name":"Eulalie Gagnon","sex":"f","age":44,"trade":"harmonium organist","looks":"pinned lace collar, strong ankles from pumping pedals, lively eyes","temper":"theatrical","day":[[8,"bench2","sorts sheet music"],[11,"bench2","rests calves"],[16,"bench1","hums voluntary"],[20,"home"]],"home":"cabin","lines":{"hello":["Hold a note while I breathe.","My calves could kick through a barn door after four verses of Onward Christian Soldiers.","Mind the hymnbooks stacked by the door, they’re sorted by key."],"again":["My calves could kick through a barn door after four verses of Onward Christian Soldiers.","Tell me honestly, did you hear the F-sharp wheeze from the road?"],"evening":["Closing the keyboard lid before a mouse decides to nest in the bass reeds again."],"rain":["Damp swells the wooden stops so they stick halfway out. Dramatic, if accidental."],"winter":["I play hymns in fingerless mittens from November till April."],"known":["Ah, a listener! Stay five minutes and tell me if the echo sounds rounder from the back row."],"trouble":["Good heavens! Don’t fire a shot in here, you’ll blow every reed out of the organ!","Lower that weapon!"],"about":["Octave insists the harmonium sounds better after he waxes the bench. Bless him.","Father Lajeunesse sings half a beat ahead of everybody else and swears it’s the echo.","Sing loud in this nave and three people sound like an entire Crown Shore choir!"]},"people":"elf"},
  {"id":"mrs-morrison","name":"Martha Morrison","sex":"f","age":68,"trade":"hymn-keeper","looks":"black straw bonnet, basket of hymnals, dry amused glance","temper":"dry","day":[[8,"garden1","cuts cedar boughs"],[11,"garden1","mends hymnbooks"],[16,"garden1","waters flowers"],[20,"home"]],"home":"cabin","lines":{"hello":["Twelve of us come every Sunday and we each get three whole pews to stretch our elbows. Very civilised.","Same twelve hymnbooks, same grand empty balcony. Peaceful, isn’t it?","Glue’s still wet on the psalters, don’t snap them shut."],"again":["Same twelve hymnbooks, same grand empty balcony. Peaceful, isn’t it?","Seen Malcolm Kerr up at Clover Hollow? Tell him our stove draws better than his."],"evening":["Sun hits the tall west window gold right at seven. Makes the whole folly worth it."],"rain":["Best dry shelter between Pinefast and Callander, and no tavern noise."],"winter":["We huddle in the first two rows right beside the box-stove and let the back thirty-eight pews freeze."],"known":["Nice to see a fresh face in the yard. Drop in Sunday if you want three pews to yourself."],"trouble":["Honestly, waving a gun at an old woman mending hymnbooks! Put it away!","Shame on you!"],"about":["Father Lajeunesse has the stubbornness of three mules and the heart of a saint.","Eulalie’s harmonium wheeze has been part of this parish longer than the new road."]},"people":"elf"}
 ],
 jobs:[
  {"id":"st-jude-big-church.pew-timber","giver":"pere-lajeunesse","title":"Wax and Linen for Empty Pews","kind":"collection","offer":"The bishop inspects St. Jude-in-the-Pines next week, and I will not have him see dull lamps or bare altar tables just because the wagon road bypassed us. Bring me two bolts of clean cloth and two flasks of beacon oil.","ask":"Bring cloth and oil for St. Jude’s","steps":[{"do":"bring","good":"cloth","n":2,"to":"st-jude-big-church.pere-lajeunesse","text":"Father Lajeunesse smooths the crisp linen with both hands. \"Fine weave! Now only the lamp oil left and Octave can light every sconce down the nave.\"","log":"Delivered two bolts of cloth to St. Jude-in-the-Pines."},{"do":"bring","good":"oil","n":2,"to":"st-jude-big-church.pere-lajeunesse","text":"Father Lajeunesse beams as he sets the flasks by the sacristy door. \"Every lantern in forty pews will burn bright as Corvenne station! God bless your road, friend.\"","log":"Delivered two flasks of beacon oil to St. Jude-in-the-Pines."}],"reward":{"gold":18,"oatcakes":2},"after":"Every lamp burns clear and the altar cloth lies spotless. Let the bishop see what a small parish can still keep proud."}
 ],
 race:"elf",
 roadside:true
},
{
 id:"callander-ice-wharf",
 size:"cluster",
 kind:"Ice and skiff boatyard",
 on:"shore",
 name:"Callander Point Boatyard",
 x:37010,
 z:3780,
 yaw:-1.31,
 r:38,
 text:"On the rocky west point of Callander Bay, a timber icehouse and cedar skiff shop look straight across the round volcanic crater water toward Bellsound’s smoke.",
 buildings:[
  {"id":"boathouse","type":"boathouse","x":-7,"z":5,"a":0.18,"name":"Point Skiff & Sail","paint":5794675,"seed":101,"open":true},
  {"id":"icehouse","type":"icehouse","x":8,"z":-3,"a":-0.3,"name":"Point Ice Crib","paint":7233612,"seed":103,"open":false},
  {"id":"cabin","type":"cabin","x":-5,"z":-10,"a":0.12,"paint":7756356,"seed":105,"open":false}
 ],
 props:[
  {"id":"jetty","type":"jetty","x":0,"z":26,"to":[0,44]},
  {"type":"rowboat","x":-11,"z":22,"a":0.4},
  {"type":"canoe","x":10,"z":23,"a":-0.5},
  {"id":"sawhorse1","type":"sawhorse","x":-2,"z":11,"a":0.2},
  {"type":"woodpile","x":10,"z":5,"a":1.2},
  {"id":"barrels1","type":"barrels","x":5,"z":8,"a":0},
  {"id":"crates1","type":"crates","x":8,"z":13,"a":-0.2},
  {"id":"cart1","type":"cart","x":2,"z":2,"a":-0.3},
  {"type":"lantern","x":2,"z":24,"a":0},
  {"type":"lantern","x":-2,"z":6,"a":0},
  {"type":"sign","x":-4,"z":19,"a":0},
  {"id":"bench1","type":"bench","x":-2,"z":-3,"a":0.1}
 ],
 paths:[
  [0,-10,0,28,3.6],
  [-7,5,8,5,3.4],
  [-5,12,8,12,3],
  [-5,-10,8,-3,2.2]
 ],
 beasts:[
  {"kind":"dog","x":4,"z":6,"n":1},
  {"kind":"cat","x":-6,"z":-8,"n":1}
 ],
 finds:[
  {"id":"oakum","x":-11,"z":10,"y":0.7,"label":"Check the caulking bench copper","text":"A coiled ball of hemp oakum, two sticks of spruce gum and three silver coins left for pitch.","give":{"gum":2,"gold":3}}
 ],
 people:[
  {"id":"tomas","name":"Marek Zielinski","sex":"m","age":46,"craft":"wharfinger and ice boss","looks":"heavy canvas vest, brass whistle on a cord, wind-reddened cheeks","temper":"brisk","day":[[6,"crates1","checks moorings"],[10,"crates1","packs cream crates"],[16,"jetty","meets galleys"],[21,"home"]],"home":"cabin","trade":{"sells":{"whitefish":3,"oil":3,"wood":1,"peg":1},"buys":{"fish":2,"berries":2,"cloth":3}},"lines":{"hello":["Mind the black ice.","Callander Bay’s an old drowned volcano, deep and round as a soup pot. Holds ice two weeks longer than the shallows.","Need smoked whitefish, lantern oil or a dry mooring cleat? Step sharp."],"again":["Callander Bay’s an old drowned volcano, deep and round as a soup pot. Holds ice two weeks longer than the shallows.","Watch the north-west swell off the point, it curls sharp around the rocks."],"evening":["Lantern’s up on the end piling. Galleys use my light to clear Darling Island."],"rain":["Squall off the big lake hits this point first. Tie double half-hitches or kiss your skiff goodbye."],"winter":["We saw twenty-inch blocks right off this dock and haul them straight into the crib with one horse."],"known":["Reliable hands on you. My dock’s open whenever you need a lee shore."],"trouble":["Put that iron down on my wharf! Go shoot copper cans somewhere else!","Off my pier right now!"],"about":["Sylvie stitches a tighter canvas spritsail than anybody in Bellsound.","Old Jack sits on that bench criticizing every boiler whistle that passes within four miles."]},"people":"gral"},
  {"id":"sylvie","name":"Sylvie Tremblay","sex":"f","age":38,"trade":"sail-mender","looks":"sailmaker’s leather palm on her right hand, waxed twine in her apron, quick grin","temper":"sharp","day":[[7,"barrels1","sews canvas"],[11,"barrels1","waxes thread"],[15,"bench1","patches sails"],[20,"home"]],"home":"cabin","lines":{"hello":["Hand me a blown-out jib and a pound of beeswax and I’ll have you sailing before the breeze shifts.","Men buy varnished boats and leave wet cotton sails rolled in the bilge to mildew. Keeps me in groceries.","Watch where you step, I’ve got brass grommets spread across that plank."],"again":["Same needle, tougher canvas. Callander wind tests every seam I put in.","If you’re crossing to Darling Island, tell those Crown Shore painters their tent flap is flapping itself to rags."],"evening":["Eyes get tired sewing white duck by lamplight. Time to roll up the bolt."],"rain":["Rain drives every boatman in the bay straight to my bench asking for oilskin patches."],"winter":["In winter I stitch heavy horse blankets and ice-sleigh tarps. Canvas never goes out of season."],"known":["Your rigging actually looks cared for. Rare sight on this lake."],"trouble":["Back up before I stick a three-inch sail needle through your sleeve!","Take your fight off our point!"],"about":["Davy dreams of building a forty-foot schooner while forgetting to sweep the cedar curls off his own shoes.","Marek barks like a foreman and then slips hot soup to every soaked fisherman who lands here."]},"people":"gral"},
  {"id":"davy","name":"Davy Baird","sex":"m","age":25,"trade":"skiffwright apprentice","looks":"shavings in his hair, pencil tucked behind ear, dreamy grin","temper":"dreamy","day":[[6,"sawhorse1","steams ribs"],[11,"sawhorse1","airship strakes"],[16,"cart1","hauls cedar"],[21,"home"]],"home":"boathouse","lines":{"hello":["Look at the curve on that cedar lapstrake! Slides through Callander chop without throwing a drop over the bow.","One day I’m laying the keel of a two-masted schooner right on these skids. Marek laughs, wait till he sees it.","Pass me that bevel gauge if your hands are free, no wait, I’ve got it in my pocket."],"again":["Halfway through fitting the transom knee. Cedar smells like heaven when the iron’s sharp.","Did you see the light on the water off McPherson Island today? Bright as silver foil."],"evening":["Best time to sight a hull curve is low yellow sun right before dark. Shows every bump."],"rain":["Steam box runs fine in the rain, makes the whole shed feel like a bathhouse."],"winter":["Winter’s when I draw full-size lofting lines on the boathouse floor in white chalk."],"known":["Hey! Look at the sheer line on this new skiff, didn’t it come out clean?"],"trouble":["Whoa! Don’t bump the hull forms! Put that away!","Please, leave the shop alone!"],"about":["Sylvie taught me how to whip a rope end so it never unravels in ten years.","Old Jack remembers when the first galley came off the ways at South Bay."]},"people":"gral"},
  {"id":"old-jack","name":"Jack McCrae","sex":"m","age":71,"trade":"retired tug engineer","looks":"oil-stained engineer’s cap, grey beard trimmed square, pipe clenched tight","temper":"grumpy","day":[[7,"bench1","watches bay"],[11,"jetty","judges launches"],[16,"barrels1","smokes pipe"],[20,"home"]],"home":"cabin","lines":{"hello":["Watch the wind off the point.","Wind’s veering west-northwest. Watch for whitecaps outside the bay by three o’clock.","Sit if you like, just don’t praise lamp oil wagons. They stink of lamp oil and quit right in mid-channel."],"again":["Wind’s veering west-northwest. Watch for whitecaps outside the bay by three o’clock.","Marek thinks an ice crib is hard work. Try firing four-foot tamarack into a furnace at midnight in a gale!"],"evening":["Smoke from Bellsound mills lies flat over the bay when pressure drops. Means rain tomorrow."],"rain":["Rain cools the rocks and makes my left knee click like a signal bell key."],"winter":["I sit by the stove in January and let younger fools wrestle ice blocks."],"known":["At least you listen when an old engineer tells you about the shoals off this point."],"trouble":["Put that popgun away before I throw a brass wrench at your ear!","No brawling on this dock!"],"about":["Davy’s got good hands with cedar, even if his head’s floating six feet above the loft beams.","Two city painters on Darling Island nearly capsized their canoe yesterday arguing over yellow ochre."]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"hatch-and-dispatch",
 size:"cluster",
 kind:"Shared shop",
 on:"road",
 name:"Hatch and Dispatch",
 x:42613.75,
 z:10496.76,
 yaw:1.55027,
 r:30,
 text:"One neat clapboard shop, one porch bell and a painted board split down the middle: pale blue on the left, black varnish on the right.",
 sight:[
  [0,24,10]
 ],
 buildings:[
  {"id":"shop","type":"store","x":0,"z":-2,"a":0,"name":"Hatch & Dispatch","paint":4938854,"seed":71,"open":true}
 ],
 props:[
  {"id":"sign","type":"sign","x":5.5,"z":8,"a":0,"text":"ONE RING · TWO RINGS"},
  {"id":"porch-bench","type":"bench","x":-4.8,"z":4.8,"a":0.2},
  {"id":"cart","type":"cart","x":7.8,"z":1,"a":-0.3},
  {"id":"line","type":"washing","x":-8.2,"z":-3,"a":0.4},
  {"id":"lumber","type":"woodpile","x":8.2,"z":-5,"a":0.1},
  {"id":"lantern","type":"lantern","x":-3.5,"z":7.5,"a":0},
  {"id":"hitch","type":"hitch","x":-6.8,"z":9.5,"a":0.15},
  {"type":"crates","x":-5.8,"z":1.2,"a":0.2}
 ],
 paths:[
  [0,-2,0,26,2],
  [-6,4.8,6,4.8,1.4]
 ],
 doings:[
  {"id":"ring-one","do":"ring","x":-1.8,"z":4.4,"y":1.1,"label":"Ring once (Agnes, Midwife)","lines":["One crisp chime. A curtain lifts upstairs and a kettle goes onto the hob.","Agnes calls down the hall: \"Clean towels on the chair. Sit before your knees go.\""],"night":"A lamp flares behind the left pane before the note dies.","winter":"Agnes cracks the door in her shawl. \"If it is twins, bring two sticks of birch.\"","flag":"rang-hatch"},
  {"id":"ring-two","do":"ring","x":1.8,"z":4.4,"y":1.1,"label":"Ring twice (Walter, Undertaker)","lines":["Two slow chimes. Walter steps onto the porch with his cedar rule and bids you a calm good morning.","Two measured notes. Inside, a smoothing airship finishes its stroke and rests."],"night":"Walter’s voice comes through the shutter: \"Morning will do just as well, friend.\"","again":"Walter looks out with a teapot in hand. \"Still on your feet. Come sit.\"","flag":"rang-dispatch"},
  {"id":"ring-three","do":"ring","x":0,"z":4.8,"y":1.1,"label":"Ring three times","lines":["Three chimes. Neither door opens. A chalk slate slides through the slot: CALLANDER IS NORTH.","Three chimes. Both curtains stay drawn."]},
  {"id":"porch-tea","do":"listen","x":-4.8,"z":4.8,"y":0.55,"label":"Pour tea from the porch pot","needs":"rang-hatch","shut":"Ring the bell first. Agnes does not leave the pot out for strangers.","lines":["Strong black tea in a copper mug, brewed hot enough to wake a township.","Agnes has left two oatmeal biscuits under the napkin."]}
 ],
 finds:[
  {"id":"bell-note","x":-5.8,"z":1.2,"y":0.7,"label":"Read the brass plate on the crate","text":"ONE RING: A. Trew. Boil water. TWO RINGS: W. Trew. No rush. THREE RINGS: Callander is north. Do not ring again.","give":{"dressing":1}}
 ],
 people:[
  {"id":"agnes","name":"Agnes Trew","sex":"f","age":58,"craft":"midwife","looks":"clean linen apron, rolled sleeves, small leather bag never far from her knee","temper":"brisk","day":[[6,"line","pegs linen"],[9,"shop","tends counter"],[15,"porch-bench","mends linen"],[19,"shop","tends counter"],[22,"home"]],"home":"shop","trade":{"sells":{"dressing":2,"salve":3},"buys":{"cloth":3,"willow":2}},"lines":{"hello":["Who is it for? Did you ring once or twice? Half the county runs up the lane before they know which of us they want.","We share the stove and we share the roof. Saves two chimneys."],"again":["Come in out of the dust. Kettle is on. Have you eaten since noon?","Still in one piece. Good. Leave your coat on the peg."],"evening":["Never met a baby that respected suppertime. Keep the lantern trimmed."],"rain":["Mud slows the wagon, not the work. Wet boots stay on the step."],"winter":["January is my busy month. Nine months after the ice goes out and the men come back from the bush."],"known":["Skip the bell. Go straight to the teapot."],"trouble":["Put that away. I brought half this township into the world."],"about":["Walter is the quietest brother a woman could ask for, and he cuts a tidy cradle when cedar is dry.","Somebody told me a woman in white walks the north road at noon sharp. Must be hot in wool."]},"people":"human"},
  {"id":"walter","name":"Walter Trew","sex":"m","age":61,"craft":"undertaker","looks":"brushed black waistcoat, folding cedar rule in his breast pocket, gentle hands","temper":"mild","day":[[6,"lumber","airship boards"],[10,"cart","checks wheels"],[14,"shop","keeps ledger"],[18,"porch-bench","sits"],[21,"home"]],"home":"shop","lines":{"hello":["Good day. If you meant one ring, my sister is inside. If you meant two, take your hat off and I will put the kettle on.","Agnes enters them on the left page and I close the column on the right. Makes the winters go by smoothly."],"again":["Agnes enters them on the left page and I close the column on the right. Makes the winters go by smoothly.","No hurry on my account. Sit a minute if the road was rough."],"evening":["Quiet hour on the high road. Best light for checking a dovetail."],"rain":["Rain swells a lid if you do not leave a hair of room."],"winter":["Ground freezes deep up here. Folks generally wait for April."],"known":["Good to see you back on the porch."],"trouble":["Not on the front step, please."],"about":["I built three rows of cedar benches for an open-air theatre in the woods up north, and left the third row, end seat extra wide on the manager’s orders.","Agnes borrowed my best black ribbon for a christening bonnet last Tuesday.","Looking well. I sharpened the jack airship this morning; pine from the east ridge cuts clean."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"weather-office",
 size:"cluster",
 kind:"Weather station",
 on:"bush",
 name:"The Weather Office",
 x:33966.06,
 z:-13194.43,
 yaw:1.59505,
 r:30,
 text:"A neat timber office with a tall wind tower, a brass rain gauge and a freshly chalked slate announcing yesterday’s weather to the minute.",
 sight:[
  [0,22,12]
 ],
 buildings:[
  {"id":"office","type":"cabin","x":-5.5,"z":-4,"a":0.15,"name":"Crown Weather Office","paint":5202798,"seed":101,"open":true},
  {"id":"vane","type":"lookout","x":6.5,"z":-4.5,"a":0,"h":7.5,"name":"Wind Tower","paint":6116939,"seed":102}
 ],
 props:[
  {"id":"sign","type":"sign","x":4.5,"z":7.5,"a":0,"text":"YESTERDAY: FAIR · WIND NW"},
  {"id":"desk","type":"table","x":1.5,"z":2.5,"a":-0.2},
  {"id":"glass","type":"telescope","x":5.2,"z":1.2,"a":0.5},
  {"id":"flag","type":"flag","x":8.5,"z":3.5,"a":0,"colour":3168373},
  {"id":"lantern1","type":"lantern","x":-2.5,"z":6.5,"a":0},
  {"id":"lantern2","type":"lantern","x":6.5,"z":5.8,"a":0},
  {"id":"fire","type":"fire","x":-9.5,"z":2.8,"a":0},
  {"id":"bench","type":"bench","x":-4.5,"z":5.5,"a":0.3},
  {"type":"crates","x":-9.2,"z":-6.8,"a":0.1}
 ],
 paths:[
  [0,20,0,2.5,1.6],
  [0,2.5,-5.5,-1,1.3],
  [0,2.5,5.5,1.2,1.2]
 ],
 doings:[
  {"id":"post","do":"sign-on","x":4.5,"z":7.5,"y":1,"label":"Read yesterday’s official forecast","shared":true,"flag":"read-yesterday","lines":["Chalked in crisp capitals: YESTERDAY MORNING CLEAR, LIGHT BREEZE AT THREE, ONE SHOWER AT FOUR-TWELVE. Verified by {all} travellers.","A fresh bulletin hangs below: LAST TUESDAY REMAINS OVERCAST WITH NO CHANCE OF REVISION."],"rain":"Pomeroy has propped an umbrella over the slate so today’s rain does not smudge yesterday’s sunshine.","winter":"The board reads: YESTERDAY COLD. CONFIDENCE HIGH."},
  {"id":"barometer","do":"measure","x":1.5,"z":2.5,"y":0.85,"label":"Tap the brass barometer","needs":"read-yesterday","shut":"Read the posted bulletin first so you know what we are measuring against.","lines":["The needle jumps a hair to the left. Pomeroy scribbles \"pressure falling yesterday\" and looks deeply satisfied.","The mercury column holds steady. Pomeroy nods: \"Matches Thursday to the hundredth.\""]}
 ],
 finds:[
  {"id":"almanac","x":1.5,"z":2.5,"y":0.85,"label":"Leaf through the ledger of past forecasts","text":"Three years of spotless accuracy, every single entry dated twenty-four hours after the fact. A pinned note from a surveyor asks for a dry fortnight; Pomeroy’s reply is stapled beneath: \"Cannot speak to next week. Last Tuesday was dry from nine until supper.\" A full bottle of clerk’s ink stands beside the blotter.","give":{"ink":1}}
 ],
 people:[
  {"id":"pomeroy","name":"Clement Pomeroy","sex":"m","age":62,"craft":"weather clerk","looks":"green eyeshade, chalk dust on his cuffs, pocket barometer on a brass chain","temper":"stubborn","day":[[6,"glass","reads wind"],[10,"desk","writes bulletin"],[15,"bench","checks sky"],[19,"office","files reports"],[22,"home"]],"home":"office","lines":{"hello":["Good morning. If you are looking for tomorrow’s weather, go ask a goose. This office deals in verified fact.","Yesterday is posted on the board. Clear till noon, light chop off the islands, dew by nine. Not one error in six years."],"again":["I updated the slate at six sharp. You may copy it down if you keep a log.","Crown Shore keeps sending dispatches asking about Friday. Friday has not happened yet. How can I sign my name to it?"],"evening":["Once sunset passes I can begin drafting today’s report for tomorrow morning. Careful work takes patience."],"rain":["Splendid rain. I shall have a very thorough bulletin ready for you by breakfast tomorrow."],"winter":["Snow is easy to verify. You simply look at your boots the next morning and measure with a brass rule."],"known":["You understand proper method. Go ahead and tap the glass on the desk whenever you pass."],"trouble":["Steady on. You will jar the mercury column."],"about":["That surveyor north of here wrote asking for two dry weeks. Irresponsible nonsense. I sent him an exact breakdown of Tuesday instead.","People laugh at my tower until they want to know what the wind was doing last Wednesday. Then they come straight to me."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"bears-seat",
 size:"cluster",
 kind:"Bush theatre",
 on:"bush",
 wild:true,
 name:"The Bear’s Seat",
 x:5080,
 z:-15800,
 yaw:0,
 r:34,
 text:"Beyond a gap in a weathered cedar rail, three rows of pine benches face a lantern-lit stage in the trees. The end seat of the third row is extra wide and marked RESERVED.",
 sight:[
  [0,22,14],
  [0,-12,10]
 ],
 buildings:[
  {"id":"stage","type":"bandstand","x":0,"z":-7.5,"a":0,"name":"Pines Stage","paint":7221806,"seed":111,"open":true}
 ],
 props:[
  {"id":"rail-w","type":"fence","x":-10.5,"z":13.2,"to":[-2.4,13.2]},
  {"id":"rail-e","type":"fence","x":2.4,"z":13.2,"to":[10.5,13.2]},
  {"id":"row1","type":"bench","x":0,"z":1.5,"a":3.14},
  {"id":"row2","type":"bench","x":0,"z":5.2,"a":3.14},
  {"id":"row3","type":"bench","x":-1.5,"z":9,"a":3.14},
  {"id":"bear-seat","type":"bench","x":4.5,"z":9,"a":3.14},
  {"id":"sign","type":"sign","x":6.5,"z":9,"a":3.14,"text":"RESERVED"},
  {"id":"lantern1","type":"lantern","x":-3.5,"z":-3.8,"a":0},
  {"id":"lantern2","type":"lantern","x":3.5,"z":-3.8,"a":0},
  {"id":"flag","type":"flag","x":6.5,"z":-6.5,"a":0,"colour":9055019},
  {"id":"props-tbl","type":"table","x":7.8,"z":-4.2,"a":-0.4},
  {"id":"fire","type":"fire","x":9.8,"z":-1.5,"a":0},
  {"id":"crates","type":"crates","x":8.8,"z":-7.2,"a":0.2}
 ],
 paths:[
  [5.5,21,0,14.5,1.4],
  [0,14.5,0,1.5,1.5],
  [0,1.5,0,-4.5,1.5],
  [3.5,-4.5,7.8,-4.2,1.2]
 ],
 doings:[
  {"id":"rehearse","do":"shout","x":0,"z":-7.5,"y":0.5,"label":"Speak a line from the stage","words":"To be, or not to be.","flag":"played-pines","lines":["Your voice carries cleanly across the three cedar rows and rings back off the spruce wall.","A red squirrel chatters from the ridgepole as if giving you a cue."],"night":"The stage lanterns catch your sleeves while the benches sit quiet in the dark."},
  {"id":"footlights","do":"light","x":0,"z":-3.8,"y":0.8,"label":"Trim the stage footlights","needs":"played-pines","shut":"Step up and try the acoustics first. Ida never lets a stranger touch the wicks.","lines":["Warm oil light rises across the pine boards. Ida claps twice from the aisle.","The wicks burn steady without a flicker of smoke. Ready for Act Two."]}
 ],
 finds:[
  {"id":"playbill","x":8.8,"z":-7.2,"y":0.75,"label":"Read the pinned playbill","text":"THE TRAGEDIE OF HAMLET, PRINCE OF DENMARK. Curtain at dusk. Note in pencil at the bottom: \"Large black patron attended all five acts on Thursday. Quiet throughout. Do not take his bench. Bring apples for interval.\" A small brass whistle sits on the prompt book.","give":{"berries":2}}
 ],
 people:[
  {"id":"ida","name":"Ida Kinsella","sex":"f","age":49,"craft":"stage manager","looks":"rolled prompt book in her apron, wool scarf, bright watchful eyes","temper":"inquisitive","day":[[6,"props-tbl","mends curtains"],[11,"row1","checks cue sheet"],[16,"props-tbl","sorts playbills"],[19,"fire","brews tea"]],"lines":{"hello":["Are you here to read for Horatio, or did you just follow the lanterns through the trees?","Have you seen the claw marks on the end bench of the third row? Do you know how hard it is to hold an audience through Act Four out here?"],"again":["Did you learn the lines from last time? Have you noticed how the pines carry a whisper if you face south?","Were you the one who left apples by the third row, or was that the timber cruiser?"],"evening":["Will you stay for dusk? Isn’t the light on the cedar boards better than any hall in North Bay?"],"rain":["Do you mind a little drizzle during the ghost scene? Doesn’t it help the mood?"],"winter":["Have you ever tried speaking blank verse while your breath freezes? Isn’t it grand?"],"known":["Would you trim the footlights for me? Did Walter Trew tell you how wide he cut that end bench?"],"trouble":["What on earth are you doing with that? Do you think this is a melodrama?"],"about":["Do you think he preferred the sword fight or the gravediggers? Why else would a bear sit still through five acts and leave without touching the lantern oil?","Who else in the district pays attention like that? Can you name one?"]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"standing-argument",
 size:"cluster",
 kind:"Split homestead",
 on:"bush",
 name:"The Standing Argument",
 x:42347.4,
 z:14682.79,
 yaw:-1.53206,
 r:34,
 text:"Two identical clapboard cabins face each other across a chalked cedar stump and a neat stone boundary line, one painted slate blue and the other ochre.",
 sight:[
  [-20,66,18],
  [0,66,16],
  [-10,28,16]
 ],
 buildings:[
  {"id":"west-cabin","type":"cabin","x":-10,"z":-2,"a":1.57,"name":"Phineas’s Side","paint":3955829,"seed":141,"open":true},
  {"id":"east-cabin","type":"cabin","x":10,"z":-2,"a":-1.57,"name":"Ambrose’s Side","paint":10251053,"seed":142,"open":true}
 ],
 props:[
  {"id":"stump","type":"stump","x":0,"z":0,"a":0},
  {"id":"jar-w","type":"table","x":-3.4,"z":2.2,"a":1.57},
  {"id":"jar-e","type":"table","x":3.4,"z":2.2,"a":-1.57},
  {"id":"line-n","type":"fence","x":0,"z":-8,"to":[0,-1.8]},
  {"id":"line-s","type":"fence","x":0,"z":1.8,"to":[0,8]},
  {"id":"flag-w","type":"flag","x":-5.5,"z":6.5,"a":0,"colour":3955829},
  {"id":"flag-e","type":"flag","x":5.5,"z":6.5,"a":0,"colour":10251053},
  {"id":"lantern-w","type":"lantern","x":-5.6,"z":-0.5,"a":0},
  {"id":"lantern-e","type":"lantern","x":5.6,"z":-0.5,"a":0},
  {"id":"bench-w","type":"bench","x":-5.2,"z":-6.5,"a":1.57},
  {"id":"bench-e","type":"bench","x":5.2,"z":-6.5,"a":-1.57},
  {"id":"fire","type":"fire","x":0,"z":10.5,"a":0},
  {"type":"woodpile","x":-14.5,"z":-6.5,"a":0.1},
  {"type":"woodpile","x":14.5,"z":-6.5,"a":-0.1}
 ],
 paths:[
  [-6,20,0,10.5,1.5],
  [0,10.5,-5.5,2,1.3],
  [0,10.5,5.5,2,1.3]
 ],
 doings:[
  {"id":"vote-west","do":"vote","x":-3.2,"z":2.2,"y":0.8,"label":"Drop a pebble in Phineas’s jar","shared":true,"flag":"voted-line","lines":["Your pebble clinks onto {all} others. Phineas taps the brim of his hat without glancing east.","Across the fence, Ambrose loudly clears his throat and pretends to inspect his chimney."]},
  {"id":"vote-east","do":"vote","x":3.2,"z":2.2,"y":0.8,"label":"Drop a pebble in Ambrose’s jar","shared":true,"flag":"voted-line","lines":["Your pebble joins {all} others in the ochre jar. Ambrose nods sharply toward the stump.","From the slate-blue porch, Phineas mutters something about crooked compasses."]},
  {"id":"chalk-stump","do":"measure","x":0,"z":0,"y":0.6,"label":"Measure the stump against the chalk string","needs":"voted-line","shut":"Drop a pebble in one of the jars first. Neither brother lets an undecided traveller near the string.","lines":["The cedar stump sits dead centre under the string, split to the exact sixteenth of an inch. Neither brother is willing to hear this.","The north root curls two inches east and the south root curls two inches west. You step back quietly."],"flag":"checked-stump"}
 ],
 finds:[
  {"id":"deed-copy","x":0,"z":10.5,"y":0.4,"label":"Read the folded lot sketch beside the fire","text":"Two halves of the same land grant, torn down the crease and taped back together with pine pitch. Every compass arrow has been crossed out and redrawn at least four times. A clean wedge of soapstone chalk sits under the corner.","give":{"soapstone":1}}
 ],
 people:[
  {"id":"phineas","name":"Phineas Pratt","sex":"m","age":66,"craft":"west lot holder","looks":"blue flannel shirt, brass plumb-bob on a string, stubborn jaw","temper":"opinionated","day":[[6,"bench-w","sights stump"],[11,"lantern-w","watches jar"],[16,"west-cabin","makes supper"],[19,"fire","warms boots"],[22,"home"]],"home":"west-cabin","lines":{"hello":["Drop a pebble in the blue jar if you have working eyes.","Drop a pebble in the blue jar if you have working eyes."],"again":["I checked the plumb-bob again after breakfast. Leans half a degree west, which proves the hillside shifted toward Ambrose’s porch.","Tell my brother if you speak to him that his stove pipe is throwing ash onto my side of the fence."],"evening":["We share the firepit at dusk because cedar split from the stump burns too good to waste, not because I agree with him."],"rain":["Rain runs off the stump toward my boots. Water always runs downhill toward the rightful owner."],"winter":["Snow drifts deeper against his wall, which proves his side is on the wrong compass point."],"known":["You put a stone in a jar, so you may look at the string yourself. Do not listen if he starts asking questions."],"trouble":["Put that up. We settle boundary matters with string and pebbles here."],"about":["Father left us eighty acres and one sawed cedar stump in eighty-six, and if Ambrose had just admitted the stump leans north we could have built one barn.","That surveyor north of Trout Lake offered to settle it for two shillings, and both of us chased him off with brooms."]},"people":"human"},
  {"id":"ambrose","name":"Ambrose Pratt","sex":"m","age":64,"craft":"east lot holder","looks":"ochre suspenders, chewed pencil behind his ear, raised eyebrows","temper":"inquisitive","day":[[6,"bench-e","checks fence"],[11,"lantern-e","counts pebbles"],[16,"east-cabin","bakes bannock"],[19,"fire","sits opposite"],[22,"home"]],"home":"east-cabin","lines":{"hello":["Did he tell you moss grows on the south side again? Did you ask him where he thinks Hudson Bay is?","Have you looked at the stump from my porch, or did you only hear the blue side of the fence?"],"again":["Did you notice he moved the chalk string a quarter inch west while I was splitting kindling? Can a man not even boil potatoes without watching a plumb-bob?","Are you going to put a pebble in the ochre jar, or are you just here for the free fire?"],"evening":["Why do you suppose we sit at the same fire every night? Who else out here knows how to play cribbage properly?"],"rain":["Did he claim the rainwater belongs to him too? Isn’t that just like Phineas?"],"winter":["Who dug out his porch steps after the January blizzard? Do you think he thanked me once?"],"known":["Well, you measured the stump yourself now, didn’t you? Why are you smiling like that?"],"trouble":["What is that for? Are you trying to settle an first survey with hardware?"],"about":["Do you know how many tea kettles we would have saved if he had just admitted the cedar leaned south?","If I let him win the stump, what on earth would we talk about all winter?"]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"quiet-choir",
 size:"cluster",
 kind:"Woodland choir",
 on:"bush",
 wild:true,
 name:"The Quiet Choir",
 x:43440,
 z:15140,
 yaw:0,
 r:32,
 text:"Round a mossy granite boulder in the pines, an open cedar pavilion holds a scarred upright harp and four hung iron chimes tuned to a clean chord.",
 sight:[
  [18,12,12],
  [0,14,12]
 ],
 buildings:[
  {"id":"pavilion","type":"bandstand","x":-3.5,"z":-3.5,"a":0.35,"name":"Choir Pavilion","paint":6901819,"seed":161,"open":true}
 ],
 props:[
  {"id":"piano","type":"harp","x":-3.5,"z":-3.5,"a":0.35},
  {"id":"boulder","type":"stones","x":9.2,"z":8.5,"a":0.2},
  {"id":"bench1","type":"bench","x":-3.2,"z":5.5,"a":2.8},
  {"id":"bench2","type":"bench","x":4.2,"z":3.2,"a":2.5},
  {"id":"lantern","type":"lantern","x":-6.8,"z":-0.5,"a":0},
  {"id":"crates","type":"crates","x":-8.8,"z":-6.5,"a":0.4}
 ],
 paths:[
  [17,11,11,4.5,1.2],
  [11,4.5,4.2,2.2,1.3],
  [4.2,2.2,-1.5,1.2,1.3],
  [-1.5,1.2,-3.5,-1.2,1.3]
 ],
 doings:[
  {"id":"chime-1","do":"play","note":0,"order":1,"x":-4.2,"z":1.5,"y":1.1,"label":"Strike chime 1 (low C)","lines":["A warm low C settles into the pine needles and holds."]},
  {"id":"chime-2","do":"play","note":2,"order":2,"x":-2.2,"z":1,"y":1.1,"label":"Strike chime 2 (D)","lines":["A clean D answers the first note."]},
  {"id":"chime-3","do":"play","note":4,"order":3,"x":-0.2,"z":0.5,"y":1.1,"label":"Strike chime 3 (E)","lines":["The third chime brightens across the pines."]},
  {"id":"chime-4","do":"play","note":7,"order":4,"x":1.8,"z":0,"y":1.1,"label":"Strike chime 4 (G)","flag":"sang-choir","lines":["A clear high G rings out above the benches."],"finish":"All four chimes ring together in order, and Dorcas hums the harmony right through the last pine needle."},
  {"id":"hymnal","do":"sign-on","x":-3.5,"z":-3.5,"y":1,"label":"Sign the choir attendance book","needs":"sang-choir","shut":"Ring chimes 1 through 4 in order first so Dorcas knows your pitch.","lines":["Dorcas enters your name under Altos and Tenors with a neat pencilled star.","Your name sits beside three woodcutters and a ferryman who only comes on Thursdays."]}
 ],
 finds:[
  {"id":"tuning-fork","x":-8.8,"z":-6.5,"y":0.75,"label":"Open the velvet hymn box","text":"Fourteen ink-stained tune sheets tied with red twine, each marked in the top margin: \"Hum gently. Callander vestry objected to full lungs in ’91. Out here the spruce takes the echo cleanly.\" A spare jar of throat salve sits inside.","give":{"salve":1}}
 ],
 people:[
  {"id":"fawcett","name":"Dorcas Fawcett","sex":"f","age":54,"craft":"choir mistress","looks":"knitted wool cape, pitch pipe on a black cord, bright attentive eyes","temper":"warm","day":[[6,"piano","copies music"],[10,"piano","tunes chimes"],[15,"bench1","leads humming"],[19,"bench2","rests"],[22,"home"]],"home":"pavilion","lines":{"hello":["Welcome! Try the four chimes along the front rail from left to right when you catch your breath. We moved rehearsal out into the pines after the vestry said our bass section shook the plaster off the south wall, and honestly the acoustics out here are twice as kind.","No need to sing loud if you are shy. Half our regulars only hum in their chest while the chimes carry the air."],"again":["Oh, lovely to see you back! The damper on the third chime loosened after yesterday’s dew, so it rings almost twice as long today.","Sit on the front bench whenever you like and catch the breeze through the pavilion."],"evening":["Dusk is our favourite practice hour. When the robins settle, you can hear the high G carry half a mile down the hollow."],"rain":["Step right under the pavilion roof. Rain on cedar shingles keeps better time than half my tenors."],"winter":["Cold brass rings sharper in January, so we pitch everything down a step and drink hot spruce tea between verses."],"known":["Your name is in the attendance book now. Feel free to touch the harp keys whenever you pass through."],"trouble":["Please put that away. Nothing spoils a chord faster than rough noise."],"about":["My uncle hauled that upright harp up the ridge on a winter logging sleigh in ninety-two, and it only lost one ivory on the whole climb.","Every Thursday evening three lumbermen walk over from the east camp just to hum Old Hundredth under their breath."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"trestle-handcar",
 size:"cluster",
 kind:"Timber trestle",
 on:"shore",
 name:"The High Cart Bridge",
 x:-2720,
 z:-12480,
 yaw:3.93,
 r:34,
 text:"An old timber wagon road trestle runs sixty metres off the granite bluff out over open Lake Nipissing, with a two-man pump tread cart waiting on the rails.",
 sight:[
  [0,14,14],
  [0,54,22],
  [-14,-14,14]
 ],
 buildings:[
  {"id":"shanty","type":"hut","x":-7.2,"z":-6.8,"a":0.35,"name":"Section Shanty","paint":7287078,"seed":77}
 ],
 props:[
  {"id":"trestle","type":"sign","custom":"high-trestle","x":0,"z":0,"a":0},
  {"id":"board","type":"sign","x":4.4,"z":-2.6,"a":-0.42,"text":"HIGH TRESTLE / PUMP IN TIME"},
  {"id":"bench","type":"bench","x":-4.6,"z":-1.6,"a":0.45},
  {"id":"lantern","type":"lantern","x":3.2,"z":1.2,"a":0},
  {"id":"crates","type":"crates","x":-5.6,"z":-3.2,"a":0.25}
 ],
 paths:[
  [-6.5,-13.5,-2.5,-6.5,1.6],
  [-2.5,-6.5,2.6,1.5,1.5],
  [-2.5,-6.5,-5.8,-6.2,1.3]
 ],
 doings:[
  {"id":"handcar-ride","do":"handcar","x":2.4,"z":2.4,"reach":3.2,"label":"Board the pump tread cart","pair":{"kind":"tread cart","wait":10,"reach":11,"leave":8,"resident":"gord","residentName":"Gord McAllister","verb":"Take the opposite handle with","solo":"Pump the trestle with Gord","secs":150},"lines":["The iron wheels clack onto the timber bents as the bluff drops away beneath the ties.","Lake Nipissing opens wide under the stringers; release the handle to coast back or pull the iron brake to pause mid-span."],"flag":"rode-high-trestle"}
 ],
 finds:[
  {"id":"spike","x":-5.6,"z":-3.2,"y":0.78,"label":"Inspect the brass-capped rail spike","text":"Stamped CROWN SURVEY old with a pencilled tag tied to the head: \"Granite holds better than trestle cedar, yet nothing beats the view from bent twelve.\" A bundle of grease-wrapped tools sits tucked in the crate.","give":{"tools":1}}
 ],
 people:[
  {"id":"gord","name":"Gord McAllister","sex":"m","age":54,"craft":"section foreman","looks":"peaked rail cap, oiled wool vest, heavy leather gloves tucked in his belt","temper":"steady","day":[[6,"crates","oils rail bolts"],[10,"board","checks trestle"],[15,"bench","watches lake"],[19,"shanty","keeps lantern"],[22,"home"]],"home":"shanty","lines":{"hello":["Step aboard with a friend for the best clip, or press again and I will take the far handle myself. Ease off at the lookout bumper and gravity brings you coasting right back down; pull back on the brake lever whenever you want to hang out over the water.","Step aboard with a friend for the best clip, or press again and I will take the far handle myself. Ease off at the lookout bumper and gravity brings you coasting right back down; pull back on the brake lever whenever you want to hang out over the water."],"again":["Greased the journal boxes this morning. Keep an even beat on the crossbars and she will sing all the way to bent twelve.","Watch the grade coming back down: feather the iron brake before the boarding deck."],"evening":["Take her out past bent eight before the sun goes under. You will not find a higher porch on the north shore."],"rain":["Wet iron rails make the brake shoes hiss. Easy on the handle coming back in."],"winter":["Frost tightens every timber bolt in the bents. Best sound on the lake when the wheels hit the joints."],"known":["Good steady rhythm on that walking beam. You two can take the cart out whenever the line is clear."],"trouble":["Easy there. Keep tools off the iron and step clear of the wagon road."],"about":["Surveyors ran this spur out off the granite bluff in eighty-nine to load timber scows, then left the trestle standing when the cove silted too shallow for galleys.","Two teamsters keeping honest time can climb all sixty metres in ten seconds flat and coast the whole way home without lifting a finger.","Care for a run out to the end bent? That tread cart takes two hands working opposite strokes: you push down when your partner comes up, and the walking beam carries her clean up the grade."]},"people":"krell"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"six-oclock-cow",
 size:"cluster",
 kind:"Island dairy",
 on:"island",
 name:"The Six-O’Clock Cow",
 x:340,
 z:4760,
 yaw:4.71,
 r:36,
 sight:[
  [0,22,14],
  [0,-14,10]
 ],
 text:"A whitewashed dairy cabin looks out across the strait. A lamp hangs beside the landing and an oak trough sits ready on the grass.",
 buildings:[
  {"id":"dairy","type":"cabin","x":-7.8,"z":-8.5,"a":0,"name":"Island Dairy","paint":15261640,"seed":61,"open":true}
 ],
 props:[
  {"id":"jetty","type":"jetty","x":0,"z":8,"to":[0,20],"w":1.8},
  {"id":"cow-lamp","type":"lantern","x":3.2,"z":6.2,"a":0},
  {"id":"trough","type":"trough","x":4.5,"z":-1.5,"a":0.2},
  {"id":"bench","type":"bench","x":-4.5,"z":3.5,"a":0.3},
  {"id":"line","type":"washing","x":-11.5,"z":-1,"a":0.4},
  {"id":"wood","type":"woodpile","x":8.5,"z":-6.2,"a":1.3},
  {"id":"sign","type":"sign","x":-3.8,"z":7.5,"a":0.1,"text":"DAIRY LANDING\nCLEAR WATER AT SIX"}
 ],
 wildlife:{"kind":"cow"},
 paths:[
  [0,-14,0,8,1.5],
  [0,1,-7.5,-2.5,1.3],
  [0,1,4.5,-1.5,1.2]
 ],
 finds:[
  {"id":"churn-note","x":-7.8,"z":-8.5,"y":0.85,"label":"Read the milking slate","text":"A slate nailed beside the butter churn. Tuesday, 6:02, west chop. Wednesday, 6:00, came ashore with a water lily on her left horn. Thursday, 5:59. A fresh copper of lamp oil sits by the door.","give":{"oil":1}}
 ],
 people:[
  {"id":"ruthie","name":"Ruthie Dunning","sex":"f","age":46,"craft":"dairy keeper","looks":"blue print apron, rolled sleeves, knitted shawl pinned with a wooden toggle","temper":"chatty","day":[[6,"dairy","skims cream"],[10,"trough","sets oats"],[14,"bench","knits"],[17,"cow-lamp","watches strait"],[21,"dairy","sleeps"]],"home":"dairy","lines":{"hello":["Fresh buttermilk inside if you brought a mug. She swims over from the south point every evening at six sharp and swims back at sunrise for the clover.","Fresh buttermilk inside if you brought a mug. She swims over from the south point every evening at six sharp and swims back at sunrise for the clover."],"again":["You caught us on a calm afternoon! Yesterday there was a whitecap off the point and I stood out here waving my apron for ten minutes before I remembered Daisy never looks at aprons, only at the lamp.","Did you try putting grain in her trough? She is ever so polite once she shakes the lake water off her ears."],"evening":["Nearly her hour now. Hang the lamp high and listen for the steady splash out past the reeds."],"rain":["Rain does not bother her a bit. She is wet from the chin down already by the time she reaches the shoal."],"winter":["In January she walks straight across the ice at six instead of swimming, which is much tidier for the porch floor."],"known":["Go on and ring the bell by the lamp if you like. She knows your step now and will answer from the far point."],"trouble":["Somebody down in the south hills shouted about a swimming cow once and I heard it echoed back a whole day later when I was picking berries."],"about":["My grandfather cleared this pasture in seventy-six and left the mainland meadow to my sister, so Daisy splits her day between the two farms like a sensible creature."]},"people":"human"}
 ],
 doings:[
  {"id":"feed-cow","do":"feed","x":4.5,"z":-1.5,"label":"Put grain in the trough","lines":["The cow shakes lake water off her shoulders, walks calmly to the oak trough and eats without hurrying."],"again":["She nudges your sleeve once with a damp nose before finishing the oats."],"flag":"cow-fed"},
  {"id":"ring-six","do":"ring","x":3.2,"z":6.2,"needs":"cow-fed","shut":"Ruthie waves from the porch. Put oats in the trough first or she will swim straight past the landing.","label":"Ring the six-o’clock bell","lines":["One clear bronze stroke carries across the strait. On the far shore, a pale speck steps calmly into the water."],"again":["The bell rings out over the ripples. Daisy lifts her head from the trough and blinks once."],"heard":"slow-echo"}
 ],
 race:"human",
 roadside:true
},
{
 id:"bathtub-regatta",
 size:"cluster",
 kind:"Island race course",
 on:"island",
 name:"The Copper Tub Regatta",
 x:-5580,
 z:7150,
 yaw:3.14,
 r:38,
 sight:[
  [0,26,16],
  [0,-16,12]
 ],
 text:"Two coloured flags snap above a weathered jetty. A copper washbasin sits on the timer’s table beside a painted course board.",
 buildings:[
  {"id":"boathouse","type":"netshed","x":-8.8,"z":-5.2,"a":0.2,"name":"Regatta Shed","paint":3692656,"seed":71}
 ],
 props:[
  {"id":"jetty","type":"jetty","x":0,"z":8,"to":[0,22],"w":2},
  {"id":"flag-a","type":"flag","x":-5.4,"z":5.5,"a":0,"colour":13189680},
  {"id":"flag-b","type":"flag","x":5.4,"z":5.5,"a":0,"colour":2842250},
  {"id":"lamp","type":"lantern","x":4.2,"z":7.5,"a":0},
  {"id":"timer-table","type":"table","x":6.5,"z":-1.5,"a":-0.3},
  {"id":"bench","type":"bench","x":-5.5,"z":2.5,"a":0.4},
  {"id":"skiff","type":"rowboat","x":-6.8,"z":7.8,"a":0.4},
  {"id":"sign","type":"sign","x":6.2,"z":4.5,"a":-0.15,"text":"ANNUAL COPPER-TUB REGATTA\nNO OARS OVER FOUR FEET"}
 ],
 paths:[
  [0,-16,0,8,1.5],
  [0,1,-8.8,-2,1.2],
  [0,1,6.5,-1.5,1.2]
 ],
 finds:[
  {"id":"trophy","x":6.5,"z":-1.5,"y":0.9,"label":"Inspect the copper washbasin","text":"A dented copper washbasin wired upright to a cedar block. Scratched neatly with a nail: old, T. McBride, stayed dry to the buoy. last spring, nobody. A silver crown sits inside the basin.","give":{"gold":1}}
 ],
 people:[
  {"id":"cecil","name":"Cecil Armitage","sex":"m","age":59,"craft":"regatta commodore","looks":"peaked yachting cap, brass megaphone under one arm, chalk dust on his cuffs","temper":"strict","day":[[6,"boathouse","checks tubs"],[10,"jetty","measures course"],[15,"timer-table","checks rules"],[19,"lamp","trims lamp"],[22,"boathouse","sleeps"]],"home":"boathouse","lines":{"hello":["Rule one is plain: no oar over four feet, no keel nailed under the rim, and no bailing with your boots.","Bring a skiff to the end of the jetty if you want an official time out to the channel mark. We allow wooden hulls for practice heats."],"again":["Good straight pull on your last run, though you drifted half a length east of the flag.","McBride still holds the ninety-four record because his washboiler had a rolled lip that shed the chop."],"evening":["Wind drops right off after seven. Best water of the day for a timed heat if you bring a lantern on the bow."],"rain":["In rain we allow one copper bailer per tub, capacity not to exceed a quart."],"winter":["We tried sliding the tubs across the ice in ninety-three, and two men ended up half a mile past the committee table."],"known":["You earned your line on the copper basin. Scratch your initials cleanly with the nail on the table."],"trouble":["The customs fellow up the French River tried to tax our spare washbasins as domestic hardware."],"about":["Started as a bet between three timber scalers and a tinsmith from Sturgeon’s Gate. The tinsmith sank ten feet off the dock and immediately became chief judge."]},"people":"human"},
  {"id":"winnie","name":"Winnie Cobbold","sex":"f","age":41,"craft":"timekeeper","looks":"bright red handkerchief tied at her wrist, silver stopwatch on a ribbon, sun-pink cheeks","temper":"cheerful","day":[[6,"timer-table","winds watch"],[11,"jetty","waves starts"],[16,"bench","polishes basin"],[20,"boathouse","rests"]],"home":"boathouse","lines":{"hello":["Oh, wonderful, another entry! Bring a rowboat right up to the end of our pier and I will drop the handkerchief whenever you are ready!","Do not worry if you spin in circles at the start. Half the fun is watching the crowd cheer from the rocks!"],"again":["Back for a faster time! The water is smooth as cream today and my watch just came back from the jeweller!"],"evening":["Look at the red sky behind the flags! Could you ask for a prettier evening to pull an oar?"],"rain":["Every swimmer gets wet anyway, so a warm July shower only evens out the race!"],"winter":["We keep hot cider in the shed all winter and argue happily about next summer’s course."],"known":["Champion of the buoy run! Come right over to the table and put your name on the copper basin!"],"trouble":["My only complaint is that nobody has built a double-seated washbasin yet so two friends can row together."],"about":["I ring the dishpan at the finish because a pistol scares the loons, and the loons were here before we were."]},"people":"human"}
 ],
 doings:[
  {"id":"regatta-heat","do":"race","x":4,"z":25,"level":0,"reach":6,"to":{"x":-2,"z":85},"pair":{"kind":"race","wait":10,"reach":20,"leave":16,"water":true,"resident":"cecil","residentName":"Cecil Armitage","verb":"Race","solo":"Row against Cecil Armitage","secs":90,"beat":18},"label":"Start the buoy run (in a skiff)","lines":["Winnie drops her red handkerchief and clicks her stopwatch. Pull straight out across the open water!"],"finish":"Winnie rings the dishpan from the jetty! You cleared the channel mark in","flag":"regatta-raced"},
  {"id":"sign-cup","do":"sign-on","x":6.5,"z":-1.5,"y":0.9,"needs":"regatta-raced","shut":"Winnie shakes her head cheerfully. Pull the buoy course in a skiff first, then your name goes on the copper basin!","label":"Scratch your name on the copper cup","lines":["Cecil hands you a sharp horseshoe nail and steadies the basin while you scratch your initials under old."],"again":["Cecil inspects the lettering and nods once. “Clean stroke. You may defend it next July.”"]}
 ],
 race:"human",
 roadside:true
},
{
 id:"foghorn-point",
 size:"cluster",
 kind:"Signal headland",
 on:"shore",
 name:"Foghorn Point",
 x:4790,
 z:4900,
 yaw:2.36,
 r:36,
 sight:[
  [0,24,14],
  [-3.5,-16,10]
 ],
 text:"A weathered signal cabin sits high on the east rock above the south shoals. A brass crank-horn stands out on the bare point.",
 buildings:[
  {"id":"horn-shed","type":"cabin","x":8.5,"z":-5.2,"a":-1.05,"name":"Signal Point","paint":13155752,"seed":91,"open":true}
 ],
 props:[
  {"id":"headland-rock","type":"stones","x":4.2,"z":-9.8,"a":0.6},
  {"id":"horn-post","type":"lantern","x":-2.8,"z":6.8,"a":0},
  {"id":"telescope","type":"telescope","x":2.8,"z":5.4,"a":-0.3},
  {"id":"barrels","type":"barrels","x":10.5,"z":0.2,"a":0.3},
  {"id":"bench","type":"bench","x":-5.8,"z":1.2,"a":0.75},
  {"id":"skiff","type":"rowboat","x":-7.2,"z":7.6,"a":0.55}
 ],
 paths:[
  [-3.5,-16,-2.5,-5.5,1.3],
  [-2.5,-5.5,-2.2,5.6,1.3],
  [-2.5,-5.5,4.2,-3.2,1.2],
  [-2.2,4.8,2.8,5.4,1.1]
 ],
 finds:[
  {"id":"barometer","x":8.5,"z":-5.2,"y":0.85,"label":"Read the barometer card","text":"A brass aneroid barometer tapped so often the glass is polished smooth in the middle. Beneath it, a card: One blast, haze. Two blasts, clear sky, do not get complacent. A bottle of machine oil sits on the sill.","give":{"oil":1}}
 ],
 people:[
  {"id":"elsie","name":"Elsie Naylor","sex":"f","age":57,"craft":"signal keeper","looks":"heavy knitted cardigan, brass whistle on a cord, woollen cap pulled low over her ears","temper":"worried","day":[[6,"horn-shed","taps barometer"],[9,"telescope","watches shoals"],[14,"horn-post","oils crank"],[18,"bench","checks mist"],[21,"horn-shed","keeps ear out"]],"home":"horn-shed","lines":{"hello":["Did the glass look steady to you on the way down? It dropped a hair before breakfast and nobody on this lake pays attention to a falling glass until the whitecaps are over their gunwales.","Give the brass crank a turn if you have a strong wrist. I like to test the reed at noon so I know it will not stick if fog comes down off the west bay."],"again":["Still clear out past the reefs, thank goodness, though there is a grey band behind the islands that I do not care for at all.","If you have tested the horn, look through my brass glass on the point. Tell me if that dark speck to the north is a log boom or a squall line."],"evening":["Lamp is lit and trimmed. I keep the shutters wide all night in case a timber barge drifts too far south of the narrows."],"rain":["Just the weather I was dreading all morning. Two blasts every five minutes until we can see the far pines again."],"winter":["Frozen reed is my chief worry in January. I keep the brass bellows indoors beside the stove until the wind turns east."],"known":["You have a steady hand on the crank. Feel free to use the brass telescope whenever you stop by."],"trouble":["Half the boats passing this point are listening for that humming granite shoal east of here instead of a proper horn."],"about":["My late husband dragged the bellows up from North Bay on a hand-sledge in eighty-six. It has never missed a foggy morning since."]},"people":"krell"}
 ],
 doings:[
  {"id":"crank-horn","do":"call","x":-2.8,"z":6.8,"sound":"foghorn","label":"Crank the brass foghorn","lines":["A low woollen groan rolls out over the open water. Three gulls lift off the rocks and settle back down."],"rain":["The horn carries heavy through the mist. Far out in the grey, a barge answers with two short toots."],"again":["Two crisp blasts roll across the shoals. Elsie glances at the horizon and breathes easier."],"flag":"horn-cranked"},
  {"id":"check-glass","do":"measure","x":2.8,"z":5.4,"needs":"horn-cranked","shut":"Give the foghorn a test turn first so Elsie knows the reed is clear.","label":"Sight the horizon through the glass","lines":["Clear water all the way to the north shore, with one small white sail tacking east of the shoals."],"night":["Three yellow riding lights rock gently on the dark bay, and far inland to the southeast a warm beam sweeps above the pines."],"heard":"inland-light"}
 ],
 race:"krell",
 roadside:true
},
{
 id:"tide-table",
 size:"cluster",
 kind:"Freshwater tide station",
 on:"island",
 name:"The Tide Table",
 x:-9040,
 z:-8200,
 yaw:4.71,
 r:36,
 sight:[
  [0,24,14],
  [-9,-14,10]
 ],
 text:"A narrow white office sits on the east side of a fenced yard above a painted tide stick in the shallows. A chalkboard lists four daily floods for a freshwater lake.",
 buildings:[
  {"id":"office","type":"cabin","x":8.2,"z":-1.8,"a":-1.35,"name":"Tide Office","paint":14275783,"seed":111,"open":true}
 ],
 props:[
  {"id":"hedge-w","type":"fence","x":-10.5,"z":-8.2,"to":[-1.8,-8.2]},
  {"id":"hedge-e","type":"fence","x":1.8,"z":-8.2,"to":[10.5,-8.2]},
  {"id":"jetty","type":"jetty","x":-3.2,"z":8,"to":[-5,20],"w":1.6},
  {"id":"tide-lamp","type":"lantern","x":-1.2,"z":7.2,"a":0},
  {"id":"board-table","type":"table","x":2.4,"z":3.2,"a":0.3},
  {"id":"bench","type":"bench","x":-6.2,"z":1.8,"a":0.85},
  {"id":"wood","type":"woodpile","x":9.5,"z":-7,"a":0.2},
  {"id":"sign","type":"sign","x":2.8,"z":-6.4,"a":-0.25,"text":"LAKE NIPISSING TIDES\nHIGH WATER 4:12 PM"}
 ],
 paths:[
  [-9,-14,0,-8.2,1.3],
  [0,-8.2,-1.8,1.5,1.3],
  [-1.8,1.5,-3.2,8,1.3],
  [-1.8,1.5,4.2,-1.5,1.2]
 ],
 finds:[
  {"id":"almanac","x":8.2,"z":-1.8,"y":0.85,"label":"Read the inked tide sheet","text":"Inked on stiff blue card in tidy columns. First flood: 4:12 am, plus one and a quarter inches. Ebb: 10:28 am, minus three-quarters of an inch. Footnote: West wind accounts for ninety-nine percent of variance, ignored for clarity. A copper coin holds the corner down.","give":{"gold":1}}
 ],
 people:[
  {"id":"beulah","name":"Beulah Baines","sex":"f","age":58,"craft":"tide clerk","looks":"high navy collar, brass dividers clipped to her lapel, chalk dust on both cuffs","temper":"stubborn","day":[[6,"jetty","reads gauge"],[10,"board-table","sets tables"],[15,"jetty","times flood"],[19,"tide-lamp","trims lamp"],[22,"office","calculates moon"]],"home":"office","lines":{"hello":["Watch your boots on the lower rung, the afternoon flood is already coming in. Three quarters of an inch above datum since two o’clock.","Do not start telling me freshwater lakes have no tide. The moon does not inspect the salt content before pulling."],"again":["Right on the half-ebb! Look down at the painted stick beside the pier and tell me that wet ring is only wind.","Once you have logged a reading at the pier stick, you may move the wooden arrow on my table for the evening sheet."],"evening":["Full moon on Thursday means a spring tide of nearly two inches. I have already warned the boatmen to double their stern lines."],"rain":["Rain confuses amateurs into thinking the lake rose by itself. I subtract rainfall to the eighth of an inch before entering the true lunar figure."],"winter":["Ice only hides the rise from lazy observers. Put your ear to the shore crack at four in the afternoon and hear the moon lift the whole sheet."],"known":["Your sighting at the stick matched my pocket tables within a sixteenth. Step up to the board and set the evening arrow."],"trouble":["A schoolmaster from North Bay sat on my bench for two hours drawing circles in the dust to prove the water only sloshes in a west gale, and missed the afternoon ebb completely."],"about":["My father kept the harbour tables in Halifax for thirty years, and I brought his brass dividers straight west when I married."]},"people":"human"}
 ],
 doings:[
  {"id":"read-gauge","do":"measure","x":-4.6,"z":17.5,"label":"Read the painted tide stick","lines":["A gentle ripple laps three quarters of an inch above the red noon mark. A warm west breeze pushes steadily past the island."],"again":["The water stands dead level with the four-o’clock line. Beulah nods briskly from the shore."],"flag":"tide-logged","heard":"singing-bar"},
  {"id":"set-tide-board","do":"turn","x":2.4,"z":3.2,"y":0.9,"needs":"tide-logged","shut":"Read the pier stick first. Beulah refuses to move the tide arrow on guesswork.","label":"Set the wooden tide arrow","lines":["You slide the painted oak arrow onto HIGH WATER. Beulah enters your reading in blue pencil with great satisfaction."],"again":["You shift the arrow smoothly toward the evening ebb. Total tide readings entered: {all}."]}
 ],
 race:"human",
 roadside:true
},
{
 id:"monarch-drydock",
 size:"cluster",
 kind:"Floating timber drydock and bell-foundry barge",
 on:"water",
 floating:true,
 name:"The Monarch Drydock",
 x:-18200,
 z:19600,
 y:0.72,
 yaw:-0.68,
 r:42,
 view:1650,
 text:"A long listing timber-crib floating drydock wedged between the granite bluffs of the Lower French River, cradling the twenty-six-metre side-wheeler S.S. Monarch in red-oxide scaffolding while a glowing charcoal bell-foundry roars at the forward starboard bow.",
 decks:[
  {"x":0,"z":19.1,"w":6.4,"d":3,"y":-0.32},
  {"x":0.4,"z":16.7,"w":16,"d":1.8,"y":0},
  {"x":-6.2,"z":0,"w":2.8,"d":33.2,"y":0},
  {"x":6.6,"z":0,"w":3.6,"d":33.2,"y":0},
  {"x":0.4,"z":-16.5,"w":16,"d":2.2,"y":0},
  {"x":-3.95,"z":4.4,"w":2.3,"d":2.4,"y":0.36},
  {"x":3.95,"z":-7.6,"w":2.3,"d":2.2,"y":0.36},
  {"x":0,"z":-0.2,"w":6.2,"d":24,"y":0.72}
 ],
 beacons:[
  {"x":0,"z":-8.3,"y":13.4,"colour":16762980,"size":17,"night":true,"far":true,"reach":1700},
  {"x":-2.4,"z":20,"y":0.6,"colour":16756050,"size":4.2,"night":true,"flame":true},
  {"x":2.4,"z":20,"y":0.6,"colour":16756050,"size":4.2,"night":true,"flame":true}
 ],
 buildings:[],
 props:[
  {"id":"monarch-drydock","type":"raft","custom":"monarch-drydock","x":0,"z":0,"a":0,"fixed":true}
 ],
 paths:[
  [-6.2,16.2,-6.2,-16,1.5],
  [5.6,16.2,5.6,-16,1.5],
  [-6.2,-16.5,6.2,-16.5,1.5],
  [-6.2,16.7,6.2,16.7,1.4]
 ],
 finds:[
  {"id":"rivet-keg","x":-6.5,"z":10.2,"y":0.45,"label":"Rummage through Benoit’s oak rivet keg","text":"A grease-cloth bundle of fresh copper hull rivets, a cold chisel stamped THE CAPITAL old, and five silver crowns tucked under a caulking mallet.","give":{"gold":5,"tools":1}},
  {"id":"bronze-dross-box","x":6.6,"z":5.2,"y":0.45,"label":"Check Gilles’s bronze skimming tray","text":"Bright golden slag curls from Casting Attempt Number Six, a wedge of honest copper-copper ore, and four warm silver crowns.","give":{"gold":4,"ore":1}}
 ],
 doings:[
  {"id":"monarch-bell-pour","do":"work","x":5.6,"z":-10.2,"reach":4,"fixed":true,"sound":"bell-ship","label":"Pump the leather bellows and pour molten bronze for the Monarch’s new fog-bell","pair":{"kind":"work","stateKey":"bellPour","wait":10,"reach":9.5,"leave":10,"resident":"gilles","residentName":"Gilles Pelletier","verb":"pump the foundry bellows and tip the bronze crucible with","solo":"pump the cupola bellows with Gilles Pelletier","secs":22,"soloSecs":8,"sound":"bell-ship","tale":"monarch-seventh-casting","keep":"monarch-bell-clapper","good":"ore","waitMsg":"Stoking the starboard cupola hearth to white heat. Waiting up to {wait} s for a second hand on the crucible yoke, or press again to {solo}.","hostMsg":"You lean into the twin leather bellows until the charcoal hearth roars orange-white while {partner} swings the iron yoke and pours a blazing ribbon of molten bronze straight into the bow bell mould! When Gilles taps the cooled lip, a deep, stubborn D-flat booms clean down the French River gorge and he presses his own bronze tuning striker into your hand.","guestMsg":"You haul the pouring yoke steady while {partner} drives the leather bellows to a gale! Bright molten bronze streams into the green-sand flask in a shower of sparks, the gorge answers the test-toll, and Gilles hands you his stamped Monarch bronze tuning striker.","bonusLine":"Benoit tosses a lump of spare foundry ore across the drydock and shouts in French that the extra heat just warped his third rib.","soloMsg":"You and Gilles pump the bellows until the hearth glows bright cherry and test-strike the cracked old bell, which answers with a sad copper clonk. Gilles wipes soot from his brow: pouring a full crucible cleanly takes one hand on the bellows and a second steady hand on the iron tipping yoke."},"lines":["The twin leather bellows wheeze and orange charcoal sparks spiral up past the clipper bow and red-oxide scaffolding.","Down the granite narrows of the French River, a low bronze hum rolls off the cliffs and comes back twice."]},
  {"id":"monarch-bilge-pump","do":"work","x":-6.2,"z":-4.8,"reach":3.4,"fixed":true,"sound":"creak","label":"Work the clanking caisson bilge pump on the port wing-wall","lines":["You throw your weight onto the tall red-iron rocker beam. The timber valves bark, frothy river water surges out the discharge chute, and the entire drydock rises half an inch with a long wooden sigh.","Benoit cups an ear from the scaffolding: continue comme ça vingt minutes et je finis enfin l’étambot!"]}
 ],
 people:[
  {"id":"benoit","name":"Benoit Pelletier","sex":"m","age":54,"craft":"elder drydock shipwright","looks":"sawdust-dusted canvas apron over a faded flannel shirt, iron caulking mallet tucked through his belt, red-oxide primer smeared across both knuckles","temper":"cantankerous","day":[[6,[-6,7.2,0],"checks the drydock mooring hawsers"],[11,[-6,-1.4,0],"caulks the riveted iron seams of the Monarch"],[15,[-6,-7.8,0],"shapes white-oak ribs by the bilge pump"],[19,[-6,11.6,0],"surveys the starboard list at dusk"],[22,[-6,2.4,0],"packs oakum under the lantern"]],"trade":{"sells":{"wood":6,"tools":9},"buys":{"wood":4,"oil":7}},"lines":{"hello":["Attention à la planche, mon ami! My brother piled three tons of firebrick on starboard and now the whole dock leans like a Sunday drunk.","Gilles wants a D-flat fog-bell before I finish riveting the bottom. Une coque percée sonne déjà très fort en coulant!","Si tu veux voir un beau vapeur, reste à bâbord. We have not finished half the starboard paddlewheel yet, and two of my hired hands are hiding somewhere with a fishing pole!"],"again":["Gilles wants a D-flat fog-bell before I finish riveting the bottom. Une coque percée sonne déjà très fort en coulant!","Mind the fresh red-oxide primer along the bow plates. C’est notre troisième couche cet été, and the pike still keep rubbing the caisson gate."],"evening":["Le plus beau moment sur la rivière, c’est le soir, when that furnace finally hushes long enough for me to hear which seam is still weeping."],"rain":["La pluie remplit le bassin plus vite que mon frère fait bouillir son bronze. Give that red bilge pump a heave if you want my undying gratitude!"],"winter":["Pris dans la glace tout le mois de janvier. Honestly it saves me pumping the caisson for four straight months."],"known":["Les bons charpentiers sont rares ici. You ever need honest white oak or a cold chisel that holds an edge, parle-moi avant de parler a Gilles."],"trouble":["Doucement avec ça près de mes cales! Knock one timber shore loose and the Monarch slides back into the river sideways!"],"about":["On a acheté le Monarch sur un banc de sable en bas de Chaudière for forty crowns and a crate of salt pork. Tout le monde riait, and six summers later they are still laughing, which proves we have staying power."]},"people":"gral"},
  {"id":"gilles","name":"Gilles Pelletier","sex":"m","age":49,"craft":"bell-founder and ironmonger","looks":"soot-streaked leather foundry apron, rolled sleeves, brass tuning fork hanging from a lanyard, singed wool cap tilted back on his head","temper":"earnest","day":[[6,[5.6,-11.2,0],"rakes the forward green-sand bell mould"],[11,[5.6,-7,0],"stokes the charcoal cupola hearth"],[15,[5.6,2.2,0],"tests the cracked old bronze bell"],[19,[5.6,-9.2,0],"skims dross off the crucible pot"],[22,[5.6,6.8,0],"banks the night embers"]],"trade":{"sells":{"ore":8,"stone":5},"buys":{"ore":5,"wood":4}},"lines":{"hello":["N’écoute pas Benoit! Un vapeur sans vraie cloche de brume en ré bémol, c’est juste un gros radeau avec une cheminée!","Gilles Pelletier, fondeur de six cloches presque honorables and one masterpiece warming right now in that bow cupola.","Va jeter un œil au salon arrière si tu veux rire. Castings one through three sounded like a kicked milk pail, so I strapped Number Four into a velvet dining chair until we launch!"],"again":["Amène un ami aux soufflets et au creuset! Two steady pairs of hands give a clean pour, and the gorge carries a true bronze toll clean back to the upper rapids.","Benoit chiale tout le temps apres mes briques, yet he is the very first man warming his coffee copper on my furnace grate at six in the morning."],"evening":["Regarde-moi ce feu qui danse sur le granit! Nobody else on the Lower French River has a floating foundry lit up like a theatre!"],"rain":["Fumée de pin mouillé et fer qui siffle! Keep the copper hood pulled over the green-sand mould or our seventh casting comes out full of steam pits."],"winter":["Le vent le plus froid du nord, et moi je travaille en manches de chemise à côté d’un bon feu de charbon. Le plus beau métier du Nipissing!"],"known":["Tu as la main sûre au creuset, mon ami. Keep that bronze striker dry and she will ring true for fifty years."],"trouble":["Recule du fourneau, vite! J’ai trois crowns livres de bronze fondu qui mijotent juste derrière tes bottes!"],"about":["J’ai appris mon metier dans une fonderie de cloches à Crown Shore before Benoit talked me into raising a sunken side-wheeler. Les cloches de rivière et les cloches d’église ont exactement le même mauvais caractère."]},"people":"gral"},
  {"id":"alistair","name":"Captain Alistair McCrae","sex":"m","age":63,"craft":"retired barge engineer","looks":"salt-and-pepper side-whiskers, oil-stained wool waistcoat with a brass pocket-watch chain, peaked barge cap jammed squarely over sharp grey eyes","temper":"dry","day":[[6,[1.8,2.5,0.72],"polishes the Monarch brass watch bell"],[11,[-1.6,10.6,0.72],"inspects the aft saloon and counter stern"],[15,[1.7,-5.8,0.72],"checks the pressure gauge on the riveted copper dome"],[19,[-1.6,2.8,0.72],"rings half-astern on the signal bell at sunset"],[22,[1.4,10.4,0.72],"leans on the stern taffrail with a pipe"]],"trade":{"sells":{"oil":7},"buys":{"tools":6,"oil":5}},"lines":{"hello":["Welcome aboard the Monarch.","Mind the gap by the keel.","Climb up the port gangplank and walk through the winch room to the wheel. Every afternoon at four I ring Half Astern on the brass signal bell just to watch both Pelletier brothers jump."],"again":["Mind the gap by the keel.","Have a look at the pressure gauge on the copper dome. Zero pounds since eighty-four, and still cleaner brass than half the ferries on the lake."],"evening":["Once the bow furnace dies down and the mist creeps off the granite, you could almost believe we are steaming straight for Georgian Bay."],"rain":["Good test for Benoit’s deck caulking. So far only three drips onto the saloon tablecloth, which beats last August by a wide margin."],"winter":["Come January the gorge freezes flat as a bowling alley and the brothers argue over whether we should bolt iron sleigh runners under the drydock."],"known":["Ah, a sailor who does not flinch at red lead or flying foundry sparks. Come aboard anytime; the windlass crank is oiled and the saloon table is set."],"trouble":["Put that away on my deck! This boiler has been cold six years, and I am still not letting anybody poke holes in my copper dome!"],"about":["Ran the Monarch’s side-paddles across Nipissing for eleven seasons before a sunken pine deadhead opened her bilge. Stumbled onto the Pelletier brothers patching her in this gorge and simply unpacked my sea-chest in the aft saloon.","Captain Alistair McCrae, chief engineer and sole passenger since eighty-four. A man does not abandon twenty-six metres of honest Lake Nipissing barge merely because somebody slid a drydock underneath her."]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"ice-hut-hamlet",
 size:"cluster",
 kind:"Barrel-lashed ice-hut hamlet",
 on:"water",
 floating:true,
 name:"The Spring-Refuser Ice-Hut Hamlet",
 x:-3200,
 z:-2800,
 y:0.56,
 yaw:0.18,
 r:30,
 view:1550,
 text:"Four brightly painted cedar ice-fishing shanties that refused to haul off before spring thaw, now lashed onto yellow flotation barrels and timber catwalks five kilometres west of Iron Island. Wooden sleigh runners still drip green lake-weed beneath every floor, stove smoke curls over summer waves, and Iron Island’s magnetic ore keeps a giant brass weather-vane needle twitching east atop a crooked spruce mast.",
 decks:[
  {"x":0,"z":0,"w":7.8,"d":7.8,"y":0},
  {"x":0,"z":6.1,"w":4.4,"d":5,"y":-0.14},
  {"x":-5.3,"z":0.4,"w":3.4,"d":2.4,"y":0},
  {"x":-8.4,"z":0.2,"w":4.4,"d":5,"y":0},
  {"x":0,"z":-5.2,"w":2.8,"d":3.2,"y":0},
  {"x":0,"z":-8.6,"w":5.8,"d":4.4,"y":0},
  {"x":5.3,"z":0.4,"w":3.4,"d":2.4,"y":0},
  {"x":8.4,"z":0.2,"w":4.4,"d":5,"y":0},
  {"x":-4.6,"z":-4.6,"w":3.2,"d":2.2,"y":0},
  {"x":-7.6,"z":-6.4,"w":4.2,"d":4,"y":0}
 ],
 beacons:[
  {"x":2.9,"z":-2.8,"y":10.9,"colour":16763238,"size":17,"night":true,"far":true,"reach":1650},
  {"x":-1.8,"z":8.1,"y":2.4,"colour":16755280,"size":4.6,"night":true,"flame":true},
  {"x":1.8,"z":8.1,"y":2.4,"colour":16755280,"size":4.6,"night":true,"flame":true},
  {"x":0,"z":-8.1,"y":2.1,"colour":16748349,"size":4.2,"night":true,"flame":true}
 ],
 buildings:[],
 props:[
  {"id":"ice-hut-hamlet","type":"raft","custom":"ice-hut-hamlet","x":0,"z":0,"a":0,"fixed":true}
 ],
 paths:[
  [0,8.1,0,-7.4,1.5],
  [-7,0.4,7,0.4,1.4],
  [-1.8,-1.8,-6.4,-5.4,1.3]
 ],
 finds:[
  {"id":"runner-grease-tin","x":7,"z":1.5,"y":0.5,"label":"Pry open Ernie’s runner-grease copper","text":"A dented lard pail packed with tallow, four silver crowns saved for December axle bolts, a bottle of lamp oil, and a pencilled note: DO NOT WASH THE ASH RUNNERS. WINTER COMES FAST.","give":{"gold":4,"oil":1}}
 ],
 doings:[
  {"id":"iron-dip-reel","do":"work","x":0.4,"z":-0.2,"reach":3.6,"fixed":true,"sound":"creak","label":"Crank the brass dip-reel and sight the crazy-compass mast","pair":{"kind":"work","stateKey":"reel","wait":10,"reach":8,"leave":9,"resident":"nora","residentName":"Nora Lindqvist","verb":"work the magnetic dip-reel and compass lanyard with","solo":"heave the brass dip-reel with Nora Lindqvist","secs":22,"soloSecs":7,"sound":"bell-ship","tale":"ice-hut-lodestone-haul","keep":"ice-hut-lodestone","good":"ore","waitMsg":"Steadying the brass dip-reel over the summer ice-hole. Waiting up to {wait} s for a second hand on the compass-mast lanyard, or press again to {solo}.","hostMsg":"You wind the brass dip-reel smooth and steady while {partner} hauls the iron mast lanyard taut against Iron Island’s pull! The giant red needle locks dead east, a weed-wrapped lump of Nipissing magnetite breaks the square floor-hole with two fishhooks stuck to its belly, and Nora lets you keep the Iron Island Pocket Lodestone!","guestMsg":"You haul the compass-mast lanyard tight just as {partner} cranks the brass dip-reel up through the open floor-hole! The crazed weather-vane steadies dead east toward Iron Island, a heavy black magnetite stone clears the boards dripping lake-weed, and Nora presses an Iron Island Pocket Lodestone into your palm!","bonusLine":"Clovis grudgingly tosses a lump of raw bottom iron into your pack for keeping the line clear of his yellow barrels.","soloMsg":"You and Nora Lindqvist heave together on the brass dip-reel while the red vane overhead spins wild toward Iron Island. Halfway up the iron plumb-line snags a barrel hoop and slips back down; Nora says it takes two live hands, one cranking the reel and one steadying the mast lanyard, to bring the heavy lodestone clear."},"lines":["The brass drum chatters as iron wire drops straight through the open floor-hole into fourteen metres of dark lower-lake water.","Overhead the red compass needle twitches east toward Iron Island like a setter sniffing partridge."]},
  {"id":"fish-icehole","do":"work","x":-1.4,"z":0.7,"reach":2.8,"fixed":true,"sound":"water","label":"Jig a winter tip-up through the open floor-hole","lines":["You drop a red-beaded winter spoon through a square ice-hole into warm open July water. A yellow perch rises, examines your snow-boot toes through the hole, and leaves in disgust.","The birch tip-up flag snaps upright! You haul hand over hand and bring up a rusted sardine copper welded tight to a sliver of Iron Island ore.","Clovis watches from under his fur-flap cap and nods once: see, same depth as February, only the augering goes quicker."]},
  {"id":"read-thaw-board","do":"read","x":-2.4,"z":3,"reach":3,"fixed":true,"label":"Read the crossed-out thaw notice","lines":["Thick white letters once announced ICE STILL SAFE. Someone painted a red tar stripe through ICE and lettered BARRELS STILL SAFE underneath in bright mustard.","Pencilled along the bottom edge in Clovis Gauthier’s cramped fist: Spring is a rumour put about by shore boat-sheds. Our runners stay greased till December."]},
  {"id":"warm-stove-coffee","do":"drink","x":0,"z":-7.6,"reach":3,"fixed":true,"sound":"fire","label":"Pour a copper mug from Nora’s potbelly stove","lines":["Black chicory coffee hot enough to blister paint, brewed over split birch while summer waves slap yellow barrels six inches beneath the floorboards.","Nora slides the enamel pot back over the glowing firebox grate: strong enough to float a ten-penny nail, and cheaper than rowing five miles to Harrow Cove."]}
 ],
 people:[
  {"id":"clovis","name":"Clovis Gauthier","sex":"m","age":64,"craft":"ice-hut elder","looks":"red-plaid Mackinaw wool coat left unbuttoned over flannel, fur-flap trapper cap pushed high on his brow, leather swamp boots, wooden tip-up stick in hand","temper":"stubborn","day":[[6,[-1.5,0.9],"watches the floor-hole"],[11,[-6.8,0.8],"checks the red hut lashings"],[15,[-1.1,-7.2],"warms coffee by the stove"],[19,[-1.5,0.9],"jigs by lantern light"],[22,[-6.8,0.8],"tests the barrel ropes"]],"trade":{"sells":{"fish":18,"oil":32,"wood":14},"buys":{"spirit":42,"cloth":38,"peg":24}},"lines":{"hello":["Keep your boots off the red paint. We are not moving ashore just because the lake had a warm week.","Keep your boots off the red paint. We are not moving ashore just because the lake had a warm week.","You laugh at the wooden runners underneath. Laugh again in January when you are dragging your shack out from scratch and we are already parked over the deep hole."],"again":["Still here, still floating, still waiting for the wind to turn north. That harbour-master owes me a bottle of rye if we last till frost.","Step light near the centre hole. Ernie swapped two oak barrels out before breakfast and the boards still sit a fraction lively."],"evening":["Lanterns are up on the mast and Nora has the stove roaring. Tell me where else on Nipissing you get a stove fire and a cool lake breeze in the same chair."],"rain":["Corrugated copper beats a spruce bough every time. Sit on a pail and wait it out."],"winter":["Ha! Told every last man in Harrow Cove! Now watch who has the best corner of the ice without lifting a crowbar."],"known":["You do not lecture a man about his barrels. I respect that. Take fair prices on fish and lamp oil."],"trouble":["Put that iron away before you knock a bung out of my starboard puncheon!","Start trouble on a barrel raft and we untie your skiff while you are still blinking."],"about":["In April the ice got soft three weeks early and the township sent a tug to tell us off. Ernie happened to have twenty-eight empty vinegar barrels in the barge, so we lashed the runners right across them and stayed put.","The red shanty is mine. Built her in eighty-seven out of cedar fence rails and she has not missed a winter or a summer since.","Clovis Gauthier. Four winter shanties, twenty-eight yellow barrels, and not one crown of shore-lease paid since March."]},"people":"gral"},
  {"id":"nora","name":"Nora Lindqvist","sex":"f","age":52,"craft":"stove-shanty cook","looks":"knitted teal cardigan, waxed canvas apron over dark wool skirt, brass pocket compass hung on a leather bootlace around her neck","temper":"dry","day":[[6,[0.25,-7.65],"stokes the potbelly stove"],[11,[2.2,-2.1],"reads the crazy compass mast"],[15,[0.25,-7.65],"simmers pickerel chowder"],[19,[1.2,5.2],"hangs the landing lamps"],[22,[0.25,-7.65],"banks the stove coals"]],"trade":{"sells":{"chowder":26,"oil":30,"tools":48},"buys":{"fish":22,"ore":36,"wedge":28}},"lines":{"hello":["Coffee is on the back lid, chowder is on the front, and yes, the men know it is summer. Do not waste your breath reminding them.","Nora Lindqvist. I keep the stove shanty dry and the bait pails topped. Out here nobody drops by uninvited to borrow my skillet.","Look up at that brass vane on the mast. Five kilometres east sits Iron Island, solid magnetic ore under the pines, and it pulls every needle on this raft crooked."],"again":["Back across the empty basin? Grab a friend and work the brass dip-reel with me; two live hands steady the mast lanyard and haul the real magnetite lumps off the mud.","Clovis tried to tell a passing barge yesterday that this was just very thin black ice. The captain nearly choked on his whistle."],"evening":["Our mast lamp shows clear across four miles of open lower lake once the sun drops. Half the skiffs out here steer by it now."],"rain":["Step under the mustard porch and pull up a birch round. The firebox dries wool socks in ten minutes."],"winter":["When the water finally locks hard around the barrels, Clovis is going to be unbearable until May."],"known":["Good steady hands on the reel. Help yourself to a mug anytime, and I pay honest coin for raw iron ore."],"trouble":["Do not wave steel near my stove pipe or I will pour cold minnow water down your collar.","We live on floating barrels, friend. Keep your temper on dry land."],"about":["My husband built the mustard shanty wide enough for a real cast-iron stove because he hated cold beans. When the ice melted out from under us, I figured the soup tasted just as good over fourteen metres of blue water.","If two of you work the dip-reel and the compass lanyard together, the needle stops dancing long enough to pull iron curios straight off the shoal."]},"people":"gral"},
  {"id":"ernie","name":"Ernie Pottle","sex":"m","age":41,"craft":"barrel-lasher","looks":"yellow oilskin bibs rolled to the calves, faded red wool tuque, coil of tarred hemp over one shoulder, copper bailer clipped to his belt","temper":"cheerful","day":[[6,[6.9,0.6],"checks the blue hut barrels"],[10,[-1.6,2.8],"touches up the thaw board"],[14,[-6.4,-4.9],"tightens the catwalk cribbing"],[18,[6.9,0.6],"greases the ash runners"],[22,[-1.6,2.8],"checks the mooring bollards"]],"lines":{"hello":["Morning! Notice how level she rides? Secret is alternating fat vinegar barrels with tight cedar hoops and never letting Clovis stack firewood all on one side.","Ernie Pottle, chief flotation engineer and runner-greaser. Folks think wooden sleigh runners look daft in summer, right up till freeze-up hits and we glide off first try.","If you hear a dull hollow thump under your heels, do not panic. That is just Barrel Number Nine saying hello to a west swell."],"again":["Added two fresh lashings on the Perch Palace this morning! She barely dips an inch when Babe leans over with his bucket.","Check my lard pail over by the blue hut porch if you need runner tallow. Well, mostly tallow. Maybe a few coins I hid from card night."],"evening":["Best part of twilight is watching the reflections of all four painted shanties wobble in the swells. Looks like a little carnival drifted off shore."],"rain":["Free fresh-water rinse for the barrel hoops! Keeps the cedar swollen tight as a drum."],"winter":["Hear that crunch? Ice grabbing the yellow staves! By Tuesday I am taking the barrels off and waxing the runners."],"known":["You have got real barrel-walk balance now. Hardly even reached for the rope rail."],"trouble":["Hey now! Poke a hole in my yellow drums and we all take a fourteen-metre bath together!"],"about":["Everybody told me four ice huts would sink the second the pan broke. Showed them! Buoyancy is simple arithmetic: one tight puncheon lifts three hundred pounds, and Clovis only weighs two hundred even in his Mackinaw."]},"people":"gral"},
  {"id":"babe","name":"Babe Thibodeau","sex":"m","age":71,"craft":"tip-up watcher","looks":"faded moss-green winter parka with one brass button missing, oversized knitted mittens clipped to his cuffs on string, five-gallon bait pail at his boot","temper":"quiet","day":[[6,[4.8,0.6],"watches the east catwalk line"],[12,[1.9,1.4],"sits by the centre floor-hole"],[17,[4.8,0.6],"checks his tip-up flag"],[21,[-0.8,-7.4],"warms his mittens by the stove"]],"lines":{"hello":["Shh. Flag twitched.","Not a perch. Iron ore again. Stole my best brass spoon Tuesday.","Mittens stay clipped to the cuffs. Lose one in April, your hands freeze in November. Simple."],"again":["Still pulling east. Whole lakebed down there is a magnet.","Nora says I ought to use a wooden hook. Tried it. Floated."],"evening":["Quiet water after sundown. Good for watching a red flag."],"rain":["Parka sheds rain fine. Kept me dry in sixty-eight, keeps me dry now."],"winter":["Good. Now the pail does not slide when a swell rolls under."],"known":["Quiet boots. Good fisherman."],"trouble":["Scaring the fish. Put it away."],"about":["Caught a nine-pound pickerel through this exact spot three winters back. Hole is still here. Water is still here. Why should I move?"]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"glass-well-scow",
 size:"cluster",
 kind:"Glass-bottom mill-race observation scow",
 on:"water",
 floating:true,
 name:"The Glass-Well Scow",
 x:-8080,
 z:12880,
 y:1.84,
 yaw:0.42,
 r:28,
 view:1550,
 text:"A heavy tarred-oak observation scow moored directly above a flooded old granite sawmill and broken overshot waterwheel in the Upper French River. A wide brass-framed glass floor-well cut straight through the raised deck lets you look down into the lit submerged arches and slowly turning timber wheel below, while mossy mill-dam pier tops break the swirling river current right off the bow.",
 decks:[
  {"x":0,"z":0,"w":10.6,"d":14.4,"y":0},
  {"x":0,"z":7.55,"w":2.8,"d":0.76,"y":-0.36},
  {"x":0,"z":8.25,"w":2.8,"d":0.76,"y":-0.72},
  {"x":0,"z":8.95,"w":2.8,"d":0.76,"y":-1.08},
  {"x":0,"z":10.6,"w":4.8,"d":2.9,"y":-1.44}
 ],
 beacons:[
  {"x":0,"z":-1.6,"y":12.6,"colour":16763752,"size":17,"night":true,"far":true,"reach":1650},
  {"x":-2,"z":11.6,"y":0.5,"colour":16756050,"size":4.2,"night":true,"flame":true},
  {"x":2,"z":11.6,"y":0.5,"colour":16756050,"size":4.2,"night":true,"flame":true}
 ],
 buildings:[],
 props:[
  {"id":"glass-well-scow","type":"raft","custom":"glass-well-scow","x":0,"z":0,"a":0,"fixed":true}
 ],
 paths:[
  [0,10.6,0,4.8,1.5],
  [-3.7,5.2,-3.7,-4.6,1.3],
  [3.7,5.2,3.7,-4.6,1.3],
  [-3.7,4.8,3.7,4.8,1.3]
 ],
 finds:[
  {"id":"salvage-tray","x":3.7,"z":-2.2,"y":0.6,"label":"Search Hector’s wet brass salvage tray","text":"A copper sorting pan half full of river gravel, two stamped old sawmill bolts, four tarnished silver crowns, and a bottle of dry sperm-oil for the drop-lantern seal.","give":{"gold":4,"oil":1}},
  {"id":"chart-locker","x":-3.5,"z":-4.8,"y":0.8,"label":"Inspect the bow chart-house instrument drawer","text":"Waterproof India ink, a folding brass sighting rule, and Bea’s furious margin note reading: GREAT-UNCLE BUILT A SAW-MILL SIX METRES TOO LOW FOR SPRING WATER.","give":{"ink":1,"gold":3}}
 ],
 doings:[
  {"id":"mill-grapple-winch","do":"work","x":3.55,"z":-0.2,"reach":3.6,"fixed":true,"sound":"creak","label":"Work the brass sighting-tiller and gantry grapple over the drowned mill-race","pair":{"kind":"work","stateKey":"grapple","wait":10,"reach":9,"leave":10,"resident":"hector","residentName":"Hector Pelletier","verb":"aim the glass-well sighting-tiller and heave the brass grapple with","solo":"heave the brass grapple winch with Hector Pelletier","secs":24,"soloSecs":8,"sound":"bell-ship","tale":"glass-well-sluice-key","keep":"mill-race-key","good":"ore","waitMsg":"Lowering the brass grapple jaws over old wheel-pit. Waiting up to {wait} s for a second hand on the sighting-tiller, or press again to {solo}.","hostMsg":"You lean on the iron-red gantry winch while {partner} calls bearings straight through the glass floor-well! The brass claws bite past a mossy timber bucket, the copper drop-lantern swings bright gold across old keystone, and up comes the heavy cast-brass Drowned Miller’s Sluice-Key!","guestMsg":"You sight straight through the lit emerald glass well and guide {partner}’s grapple claws past the broken overshot wheel! The winch groans, a shower of river silt drifts clear, and Hector drops the heavy cast-brass Drowned Miller’s Sluice-Key into your pack!","bonusLine":"Bea Corbeau slips a chunk of iron-bound millstone ore into your satchel for keeping the grapple claws clear of her glass pane.","soloMsg":"You and Hector crank the brass grapple together, dragging up a tangled beard of river-weed and one soggy cedar shingle. Hector wipes his brow: you need a second pair of eyes sighting straight through the glass floor while the winch turns to thread the claws into old strongbox notch."},"lines":["The iron-red overhead winch ticks as brass claws descend past the riveted glass mullions into the sunlit green water below.","Far down in the lit granite wheel-pit, the broken timber paddles stir in the French River current."]},
  {"id":"copper-drop-lantern","do":"work","x":-3.55,"z":-0.2,"reach":3.4,"fixed":true,"sound":"creak","label":"Lower the waterproof copper drop-lantern into the glass well","lines":["You pay out brass chain and lower the sealed copper drop-lantern right beside the sunken granite sluice arch. Warm gold light blooms across the mossy old keystone and makes the drowned oak waterwheel glow against the emerald water.","Hector taps the pressure glass with a knuckle: only two bubbles a minute today, practically watertight!"]},
  {"id":"read-mill-sign","do":"read","x":-3.2,"z":4.8,"reach":3.2,"fixed":true,"label":"Read the painted mill-race signboard","lines":["Bold gold-and-cream lettering on tarred cedar: DROWNED MILL-RACE (old) - LOOK DOWN, MIND THE GLASS.","Added underneath in smaller red paint by Beatrice Corbeau: No stomping on the mullions, no dropping boots in the wheel-pit, and yes, it really was my great-uncle’s sawmill."]},
  {"id":"peer-glass-well","do":"look","x":0,"z":3.5,"reach":3.4,"fixed":true,"sound":"water","label":"Lean over the brass rail and study old waterwheel below","lines":["Through the clear riveted glass floor, two mossy cut-granite arches frame a tilted overshot timber waterwheel still rocking gently in the Upper French River current.","A tarnished brass mill-bell and iron bevel gears glint in the amber beam of Hector’s drop-lantern six metres down."]}
 ],
 people:[
  {"id":"bea","name":"Beatrice Corbeau","sex":"f","age":54,"craft":"glass-well hydrographer","looks":"brass magnifying loupe on a leather lanyard, dark green oilskin coat over tartan wool skirt, ink-stained drafting gloves","temper":"brisk","day":[[6,[-3.6,1.4],"measures the glass-well bearing"],[11,[-3.4,-3.8],"checks the chart-house log"],[15,[3.6,1.8],"surveys the drowned granite arch"],[19,[-3.6,1.4],"watches the lit wheel-pit at dusk"],[22,[-3.4,-3.8],"inks the evening sounding book"]],"trade":{"sells":{"ink":22,"cloth":34,"oil":28},"buys":{"ore":38,"fish":20,"wood":16}},"lines":{"hello":["Look down through the glass.","See the mill under your feet?","Do not lean on the brass rail with an anchor in your pocket. We are floating over the cleanest submerged masonry on the French River."],"again":["See the mill under your feet?","Toby drew seventeen stones on the south arch before lunch and still refuses to take off his cork life-belt."],"evening":["Wait till dusk when Hector drops the copper lantern low beside the wheel. Every granite joint lights up like a drowned church."],"rain":["Step under the striped canvas awning! Keeps rain off the plate glass so you can still read the date stone down in the flume."],"winter":["When anchor-ice packs the weir piers we haul the glass shutters shut and wait for April."],"known":["You have got a steady eye through clear water. Fair coin here for ore or fresh river fish."],"trouble":["Drop that steel near my observation glass and I will have Hector winch you over the stern by your collar!","Mind your manners on a glass-bottomed scow, traveller."],"about":["Great-Uncle Octave swore the granite weir would hold back the whole Nipissing outlet. Lasted four months before the spring melt put six metres of green river clean over his chimney.","Two years ago I bolted three plate-glass panes into a timber scow and moored right over his wheel-pit. Half the river crews thought I was mad until they looked down at night.","Beatrice Corbeau. Look straight down between your boots: that mossy stone arch is my great-uncle’s old sawmill, built six metres below high-water mark because he refused to listen to my grandmother.","Back up the French River? Bring a partner to the brass grapple and the sighting-tiller. One pair of eyes on the glass and one hand on the winch will fetch up old sluice-key."]},"people":"gral"},
  {"id":"hector","name":"Hector Pelletier","sex":"m","age":46,"craft":"grapple and lantern winchman","looks":"rolled flannel sleeves, grease-streaked canvas apron, brass wrench tucked in his leather belt, cheerful soot smudge across one cheek","temper":"cheerful","day":[[6,[3.6,-0.4],"oils the brass grapple winch"],[11,[-3.5,-0.4],"seals the copper drop-lantern"],[15,[3.6,-0.4],"tests the overhead gantry chain"],[19,[-3.5,-0.4],"lowers the evening drop-lantern"],[22,[3.6,3.4],"checks the stern mooring lines"]],"trade":{"sells":{"oil":26,"tools":46,"peg":22},"buys":{"ore":34,"fish":22,"furs":40}},"lines":{"hello":["Morning! Careful by the copper drum, I just packed the lantern seal with beeswax and tallow. Down to only two bubbles a minute now!","Hector Pelletier, chief winchman and underwater lamp-tender. If it fell in the French River since sixty-four, my brass claws can scratch its roof.","Want to try the big grapple? Grab a friend to call directions through the glass floor while I work the brake, or give it a solo pull with me first."],"again":["Lowered the copper lantern half a fathom deeper this morning and spotted a whole brass mill-bell wedged behind the bottom paddle!","Check my wet salvage tray over on the starboard side if you want to see what came up yesterday."],"evening":["Best hour on the river! One warm copper lamp down in six metres of dark water turns the whole wheel-pit pure gold."],"rain":["Rain makes the deck slick, so grab the brass rail. Under the waterwheel nothing ever notices a shower."],"winter":["Cold water shrinks my leather gasket a hair, so I double-wrap the lantern collar with oiled hemp."],"known":["Smooth hand on the winch! You ever want spare lamp oil or iron tools out here, I keep honest stock."],"trouble":["Easy now! Swing a blade near my gantry chains and you will snag your own coat!"],"about":["Built the copper drop-lantern out of an old barge binnacle, three brass bolts, and a pickled-egg jar lid. Bea laughed for a week until it lit up the entire old waterwheel."]},"people":"gral"},
  {"id":"toby","name":"Toby Marceau","sex":"m","age":29,"craft":"dry-boots river draftsman","looks":"oversized canvas cork life-belt strapped firmly over a buttoned tweed vest, charcoal smudges on his chin, linen sketchbook clipped to a cedar board","temper":"earnest","day":[[6,[1.8,4.6],"sketches the south weir piers"],[11,[-3.4,2.8],"draws the sunken waterwheel through the glass"],[15,[3.4,3.4],"measures the river current drift"],[19,[-2.6,4.8],"checks the dusk lantern shadows"],[22,[-3.4,-3.2],"tucks his sketchbooks dry"]],"lines":{"hello":["Do not mind the cork life-belt. I cannot swim a stroke, and I see no shame in dressing for six metres of moving river.","Counted forty-two cut granite blocks so far, plus one iron wrench somebody dropped in seventy-one.","Stand right over the north pane and watch the seventh bucket on the big wheel. When the current shifts it rocks half an inch!"],"again":["Counted forty-two cut granite blocks so far, plus one iron wrench somebody dropped in seventy-one.","Hector keeps offering to lower me down in a diving helmet. I told him I prefer glass two inches thick between me and pickerel."],"evening":["When the copper lamp glows underneath the glass, I can trace the woodgrain on the drowned wheel spokes from right here."],"rain":["Rain dots my charcoal paper, so I tuck right under the striped awning and draw from the dry rail."],"winter":["Honestly I like winter best. Solid ice makes a man with a cork life-belt look downright sensible."],"known":["Look at this new sheet: I finally got the iron bevel-gear teeth lined up with the granite arch!"],"trouble":["Please do not rock the scow! My ink bottle is uncorked and I am very buoyant if provoked!"],"about":["Hired on in Crown Shore to draw bridges, then heard about a glass-bottomed scow anchored over a whole drowned sawmill on the French River. Never looked back, except straight down.","Toby Marceau. I am drawing every stone of old mill-race without once getting my socks damp. Modern engineering is a miracle."]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"house-barge",
 size:"cluster",
 kind:"Moving two-storey farmhouse barge and river cutter",
 on:"water",
 floating:true,
 noBeacon:true,
 name:"No. 14 Concession Road (In Transit)",
 x:7200,
 z:-2800,
 yaw:0,
 r:30,
 view:1400,
 text:"A complete two-storey clapboard the realm farmhouse, white picket fence, red-flagged rural mailbox, flapping clothesline, and smoking red brick kitchen chimney cribbed atop a broad timber scow, towed steadily across open Lake Nipissing by a tiny straining river cutter called La Petite Puissance.",
 rumour:"If you take the barge south from Ash Point toward Red Kilns and see a two-storey clapboard farmhouse with a smoking chimney and a clothesline full of woollens overtaking you off the beam, do not swear off cider. Madame Gagnon is moving her whole farm to Cache Bay and refused to put out the soup stove for the crossing.",
 decks:[
  {"x":0,"z":0,"w":11.2,"d":19.2,"y":1.08},
  {"x":0,"z":-0.2,"w":7.2,"d":10.6,"y":1.56},
  {"x":0,"z":21,"w":3.4,"d":8.8,"y":0.88}
 ],
 buildings:[],
 props:[
  {"id":"house-barge","type":"raft","custom":"house-barge","x":0,"z":0,"a":0,"fixed":true}
 ],
 doings:[
  {"id":"pull-porch-bell","do":"work","x":2.65,"z":4.85,"y":1.56,"reach":3.6,"fixed":true,"sound":"bell-ship","label":"Ring the brass porch bell and trim the clothesline sheet to signal the tug","pair":{"kind":"work","stateKey":"fullSteam","wait":12,"reach":8,"leave":10,"resident":"elodie","residentName":"Madame Elodie Gagnon","verb":"ring the porch bell and sheet home the wet quilt with","solo":"clang the brass porch bell with Madame Elodie Gagnon","secs":28,"soloSecs":6,"sound":"bell-ship","tale":"house-barge-salute","keep":"house-barge-flag","good":"chowder","waitMsg":"Holding the brass porch bell-cord taut. Waiting up to {wait} s for a second hand on the clothesline tackle, or press again to {solo}.","hostMsg":"You clang three smart strokes on the porch bell while {partner} hauls the wet patchwork quilt taut into the breeze! Ahead on the hawser, Captain Archie opens La Petite Puissance’s brass whistle in a proud double blast, the whole farmhouse surges half a knot faster, and Madame Gagnon presses a spare red copper No. 14 Mailbox Flag and hot pea soup into your hands!","guestMsg":"You haul the wet patchwork quilt tight as a mizzen sail just as {partner} rings three bright strokes on the brass porch bell! Captain Archie answers with a triumphant double steam-whistle from the tug ahead, Hector cheers from his jack-screws, and Madame Gagnon rewards you with a painted copper No. 14 Mailbox Flag!","bonusLine":"Barnaby Fisk stamps your coat sleeve RECEIVED IN TRANSIT for the Crown Post Office.","soloMsg":"You and Madame Elodie Gagnon ring three lively strokes on the brass porch bell. Ahead on the hawser Captain Archie waves his cap and gives one cheerful toot on the brass horn, though Elodie laughs that it takes a second pair of hands on the clothesline tackle to truly make the old house fly."},"lines":["The brass porch dinner-bell rings clear across the chop and a plume of white whistle mist leaps from La Petite Puissance twenty metres ahead.","A red union suit and patchwork quilt snap taut on the clothesline like a proud the realm mizzen sail."]},
  {"id":"turn-crib-jack","do":"work","x":4.45,"z":1.55,"y":1.08,"reach":3.4,"fixed":true,"shared":true,"sound":"creak","label":"Give Hector’s starboard house-mover jack-screw a half-turn","lines":["The iron jack-bar groans a quarter-turn, the cedar cribbing gives a deep settling pop, and the parlour screen door upstairs clicks shut for the first time since Tuesday.","Hector peers along the eaves with one eye closed and declares the kitchen floor flatter than a Sunday pancake."]},
  {"id":"check-mailbox","do":"read","x":-2.65,"z":7.15,"y":1.08,"reach":3.4,"fixed":true,"label":"Inspect the copper rural mailbox nailed to the white picket fence","lines":["Stencilled neatly along the wrought flank: NO. 14 CONCESSION ROAD, IN TRANSIT TO CACHE BAY. PLEASE DO NOT DROP PARCELS OVERBOARD.","Inside sit three dry seed catalogues, a town bridge-tax notice marked FORWARDED BY WATER, and a fresh note from Barnaby Fisk requesting a dry pair of socks."]}
 ],
 finds:[
  {"id":"house-barge-milkcan","x":-3.15,"z":4.45,"y":1.56,"label":"Lift the lid of the porch milk-can beside the rocking chair","text":"Tucked inside a clean copper milk-can wrapped in a checkered tea-towel sit two warm oatcakes, a flask of spruce beer, and three silver coins labelled TUG COAL.","give":{"oatcakes":2,"sprucebeer":1,"gold":3}}
 ],
 people:[
  {"id":"elodie","name":"Madame Elodie Gagnon","sex":"f","age":62,"craft":"farmhouse mistress","looks":"starched blue gingham apron over a dark wool skirt, silver hair pinned under a lace cap, wooden soup-spoon tucked in her belt","temper":"warm","day":[[0,[1.55,3.85,1.56],"watches the lake from her front veranda"],[12,[-1.05,-3.25,1.56],"stirs pea soup at the kitchen stove"]],"trade":{"sells":{"chowder":16,"bannock":10,"sprucebeer":14},"buys":{"fish":18,"wood":14,"oil":24}},"lines":{"hello":["Bonjour, bonjour! Wipe your boots on the mat before you cross my threshold, the waves have been dusty all morning. Elodie Gagnon, Number Fourteen Concession Road.","Ah, te revoila! Pull up a chair, though mind the parlour bench, it is nailed to the floorboards since we cleared the south buoy.","Step right inside the kitchen if you want a warm bowl. Just mind the cups, I tied every handle to the oilcloth with butcher twine."],"again":["Ah, te revoila! Pull up a chair, though mind the parlour bench, it is nailed to the floorboards since we cleared the south buoy.","If you brought a friend aboard, ring my brass porch bell while they haul that wet quilt taut on the clothesline. Makes Captain McTavish puff up like a turkey cock."],"evening":["I light both parlour lamps at dusk so the mail galleys know they are passing a respectable parlour and not some common timber raft."],"rain":["Rain on a shingle roof sounds twice as cozy when there are forty feet of cold lake underneath your cellar floor."],"winter":["Wait till November? Non, merci! Last neighbour who skidded his barn over January ice spent April fishing his hayloft out of the reeds."],"known":["Merci mille fois for that salute! Captain Archie blew his whistle so loud my butter churn danced clean across the linoleum."],"trouble":["Eh bien! Put that iron away on my front porch! Nobody tracks trouble across my clean pine floorboards, on land or on water.","Hors de ma maison with that weapon, before I chase you down the steps with a hot cast-iron ladle!"],"about":["My late husband built every joint of this house in seventy-nine with square oak pegs. You think a little three-foot chop on Nipissing is going to bother honest timber? Jamais de la vie.","That poor postman Barnaby stepped aboard at eight o’clock to hand me a tax paper, and Hector cast off while he was wiping his spectacles. I have been feeding him bannock ever since."]},"people":"dwarf"},
  {"id":"hector","name":"Hector Belanger","sex":"m","age":51,"craft":"house mover","looks":"heavy leather suspenders over a grey flannel shirt, cedar shims jammed into every pocket, iron jack-bar resting over one shoulder","temper":"dry","day":[[0,[-4.35,1.35,1.08],"checks the port corner jack-screws"],[12,[-4.35,-3.55,1.08],"taps the cedar cribbing wedges"]],"lines":{"hello":["Doucement, doucement! Step light on the port corner, I just took a sixteenth off that wedge. Hector Belanger, building mover by trade, admiral by accident.","Three more turns on the aft screw and the upstairs cupboard stops swinging open every time Archie rounds the north buoy.","Give that starboard iron jack-screw a half-turn if you want to hear good seasoned hemlock sing."],"again":["Three more turns on the aft screw and the upstairs cupboard stops swinging open every time Archie rounds the north buoy.","Un vrai bijou, this scow. Built her for hauling wagon road ties, never dreamed she would carry a parlour organ and two geranium pots."],"evening":["At dusk I walk all four corners with a lantern and a wooden mallet. Good cribbing rings like a cello; loose cribbing sounds like an alder barrel."],"rain":["Wet hemlock swells tight as a cooper’s barrel. Rain is the finest assistant a house mover ever hired."],"winter":["Everyone asks why we did not wait for ice. I moved a church on ice once in eighty-six. The choir finished their hymn half a mile downstream."],"known":["Bien joue! When that quilt filled up with wind we gained half a knot and the whole house rode level as a church pew."],"trouble":["Holà, doucement with that! One stray hole in my scow planking and we will be running a two-storey submarine.","Put that away, mon ami. You knock a single jack-screw out of plumb and the whole veranda drops six inches."],"about":["Why are we making big slow loops out here instead of heading straight into Cache Bay? Ask Captain Archie. He says the wind off the shoals needs two more hours to lay down before he threads the narrows with a gable roof acting like a topsail.","Elodie will not let me take down the red brick chimney. Says a house without a warm flue looks abandoned. So I guyed it with four signal cords and prayed.","Sixteen tons of honest white pine, one brick flue, three cord of cellar stone for ballast, and not a single cracked windowpane since we rolled off the skids. Tell the galley men to try that with their fancy parlours."]},"people":"dwarf"},
  {"id":"archie","name":"Captain Archie McTavish","sex":"m","age":58,"craft":"tug skipper","looks":"soot-smudged brass-buttoned reefer jacket, peaked salt-stained skipper cap, battered brass speaking-trumpet slung round his neck","temper":"gruff","day":[[0,[0,22.05,0.88],"steers La Petite Puissance from the brass wheel"],[12,[0,21.85,0.88],"steers La Petite Puissance into the wind"]],"lines":{"hello":["Never let a widow talk you into towing her parlour on a Thursday. She has four yards of wet flannel strung on the port quarter pulling me two points to leeward every time a gust hits.","Never let a widow talk you into towing her parlour on a Thursday. She has four yards of wet flannel strung on the port quarter pulling me two points to leeward every time a gust hits.","If you rowed all the way up from the house just to see the boiler, look your fill. Best little upright kettle between Callander and the French."],"again":["Ten metres of good three-strand hemp between my stern bitt and her picket fence, and not a frayed yarn in her yet.","Tell Madame Gagnon if she hangs one more wool blanket off that dormer I am charging her sailmaker’s wages on top of the tow!"],"evening":["Red to port, green to starboard, and two warm parlour windows glowing twenty yards astern. Confuses the life out of the night mail-boats."],"rain":["Rain keeps the firebox cool on deck and washes the coal dust off my cap. Just keep the stoke-hole hatch buttoned."],"winter":["Come freeze-up I haul La Petite Puissance onto greased skids and spend January polishing the brass whistle."],"known":["Ha! Heard that porch bell clear over the pistons! Gave you two long blasts on the whistle, finest music on the open lake!"],"trouble":["Away off my tug with that weapon before I vent sixty pounds of wet steam right up your trouser leg!","Keep iron clear of my helm and boiler-gauge, or you will swim back to the front lawn!"],"about":["Barge captains off the Ash Point run blow their whistles every time we pass. Half of them salute, the other half ask if the upstairs room is for let by the week.","I am holding steady loops out here in deep water till the evening calm lets us ease her nose into Cache Bay without taking off the porch eaves.","Ahoy there, mind the hot stack! Captain Archie McTavish of La Petite Puissance, twelve honest strong backs and the heaviest front porch on Lake Nipissing."]},"people":"dwarf"},
  {"id":"clement","name":"Clement Gagnon","sex":"m","age":23,"craft":"porch angler","looks":"rolled wool sleeves, straw farm hat tilted back against the sun, bamboo cane fishing-pole propped across the white picket fence","temper":"buoyant","day":[[0,[-2.25,-8.45,1.08],"trolls for pickerel over the stern picket fence"],[12,[-2.35,-8.45,1.08],"trolls for pickerel over the stern picket fence"]],"lines":{"hello":["Salut! Grab a line if you want, the pickerel love following a moving picket fence! Clement Gagnon, Aunt Elodie’s nephew and chief backyard fisherman.","Best trolling boat on Lake Nipissing, parbleu! Three knots steady, hot pea soup ten steps through the back door, and if the sun gets bright I just move my stool into the shade of the kitchen gable.","Caught a four-pound walleye right off the back steps twenty minutes ago. Aunt Elodie had him in the butter pan before my hook was dry."],"again":["Watch out for Uncle’s red union suit on the clothesline, when the south breeze kicks up it slaps like a mainsail.","Think any of the fancy gentlemen on the Ash Point galleys ever landed a walleye from their own backyard gate?"],"evening":["Dusk bite is the finest hour on the whole crossing. The lanterns light up the wake and the big fish come right up to inspect the porch steps."],"rain":["A little rain just brings the fish up shallow. Besides, the eaves overhang the back stoop by three whole feet."],"winter":["If we are still out here by Christmas I am cutting an ice-fishing hole right through the cellar trapdoor."],"known":["Oh, magnifique! When you sheeted that patchwork quilt tight, my trolling spoon skipped across two waves and hooked a beauty!"],"trouble":["Whoa, easy there! You are going to scare every pickerel between here and Red Kilns, and tear my aunt’s good petticoats on the line!","Put that away, friend! This is a peaceful front yard, even if it is doing three knots."],"about":["Every time we pass a schooner I tip my straw hat and ask if they have seen our barn. The look on the helmsman’s face is worth the whole trip.","Barnaby the postman tried to borrow my spare pole an hour ago, then remembered he is technically on Crown postal duty and put it back with a sigh."]},"people":"dwarf"},
  {"id":"barnaby","name":"Barnaby Fisk","sex":"m","age":46,"craft":"stranded postman","looks":"buttoned navy Crown Post tunic with brass buttons, leather satchel strapped tight across his chest, damp trouser cuffs and bewildered expression","temper":"crisp","day":[[0,[-2.05,7.65,1.08],"consults his route book beside the picket mailbox"],[12,[2.15,7.85,1.08],"waves hopefully at passing galleys from the bow"]],"lines":{"hello":["I stepped across the gangplank at eight sharp to deliver one registered tax envelope to Number Fourteen Concession Road. While I was obtaining Madame Gagnon’s signature, Mister Belanger cast off the shore lines. I have been at sea for three hours.","I stepped across the gangplank at eight sharp to deliver one registered tax envelope to Number Fourteen Concession Road. While I was obtaining Madame Gagnon’s signature, Mister Belanger cast off the shore lines. I have been at sea for three hours.","Worse still, the Postmaster will never believe a word of my route log unless I get two witnesses to sign that the house was making three knots north-by-east."],"again":["The envelope clearly reads Number Fourteen Concession Road. Until this picket fence touches dirt again, postal regulations give me no clear category for marking it delivered.","Madame Gagnon’s pea soup is undeniably first rate, though it plays havoc with my afternoon sorting schedule."],"evening":["If we do not make Cache Bay by sundown I shall have to claim maritime hazard allowance on my quarterly voucher."],"rain":["Regulation oilskin cape keeps the registered letters dry, though it was never designed for bow spray off a timber scow."],"winter":["Give me a four-foot snowdrift on High road Seventeen any day. Snowdrifts at least stay in the township where you left them."],"known":["Splendid bit of seamanship with that quilt! I have noted your names in my route ledger as sworn witnesses to a sailing domicile."],"trouble":["Kindly refrain from brandishing weapons near His Majesty’s mail! I am having a sufficiently irregular morning without high road robbery in mid-lake.","Step back from the leather satchel at once, or I shall report you to the Postmaster General the instant we touch a wharf!"],"about":["I waved my leather mailbag at the Ash Point barge twenty minutes ago. The captain merely tipped his cap and shouted that his parcel post was already sorted.","At least the red flag on the picket-fence mailbox still works. Somebody ought to tell Crown Shore that Rural Route Four is now partially navigable.","Good morning! You do not happen to have a spare seat in your skiff bound for dry land, do you? Barnaby Fisk, Rural Route Four, Crown Post Office."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"wanigan-village",
 size:"cluster",
 kind:"Floating logging wanigan",
 on:"water",
 floating:true,
 name:"Booth’s Floating Wanigan",
 x:15200,
 z:-8400,
 y:0.45,
 yaw:0.35,
 r:40,
 view:1500,
 text:"Three chained, patched white-pine cribs riding the Beaucage swell after the capstan scow threw a crankpin. Woodsmoke leans off the tall stovepipe, laundry snaps between the shanties, a cookhouse hog grunts by the vegetable tubs, and a waterlogged pine deadhead nudges the boom-gate slip.",
 decks:[
  {"x":0,"z":-1,"w":17.6,"d":14.8,"y":0},
  {"x":0,"z":8.6,"w":10.6,"d":4.8,"y":0},
  {"x":-11.4,"z":1.4,"w":5.4,"d":8.8,"y":0}
 ],
 beacons:[
  {"x":0.2,"z":4.4,"y":12.8,"colour":16760405,"size":28,"night":true,"flame":true},
  {"x":-4.6,"z":10.4,"y":2.5,"colour":16754253,"size":4.2,"night":true,"flame":true},
  {"x":4.6,"z":10.4,"y":2.5,"colour":16754253,"size":4.2,"night":true,"flame":true}
 ],
 buildings:[
  {"id":"cookhouse","type":"cookhouse","x":-3.8,"z":-4.2,"a":0,"y":0,"w":7.4,"d":6,"name":"The Beaucage Cookhouse","paint":8208173,"seed":41,"open":true},
  {"id":"bunkhouse","type":"cabin","x":4,"z":-3.9,"a":-0.08,"y":0,"w":6.6,"d":5,"name":"River-Drivers’ Shanty","paint":9073236,"seed":42,"open":true}
 ],
 beasts:[
  {"id":"wanigan-pig","kind":"pig","x":-6.6,"z":2.4,"r":1.1}
 ],
 props:[
  {"id":"wanigan-raft","type":"raft","custom":"wanigan-raft","x":0,"z":0,"a":0,"fixed":true},
  {"id":"triangle-post","type":"lantern","x":-1,"z":1.9,"a":0,"fixed":true},
  {"id":"pier-lantern-w","type":"lantern","x":-4.6,"z":10.4,"a":0,"fixed":true},
  {"id":"pier-lantern-e","type":"lantern","x":4.6,"z":10.4,"a":0,"fixed":true},
  {"id":"woodpile","type":"woodpile","x":-7.6,"z":-3.4,"a":1.57,"fixed":true},
  {"id":"washing","type":"washing","x":0.1,"z":-5.6,"a":0,"fixed":true},
  {"id":"nets","type":"nets","x":7.6,"z":-0.2,"a":1.57,"fixed":true},
  {"id":"barrels","type":"barrels","x":-6.8,"z":-0.6,"a":0.3,"fixed":true},
  {"id":"crates","type":"crates","x":7.2,"z":2.8,"a":-0.25,"fixed":true},
  {"id":"deck-bench","type":"bench","x":1.8,"z":2.8,"a":-0.35,"fixed":true},
  {"id":"chop-stump","type":"stump","x":-7.2,"z":-5.8,"a":0,"fixed":true}
 ],
 paths:[
  [-3.8,0.1,4,0,1.3],
  [0,-0.2,0,9.8,1.5],
  [-3.8,1.6,-10.2,1.6,1.2],
  [0,7.8,3.6,7.8,1.2]
 ],
 doings:[
  {"id":"windlass","do":"turn","x":3.6,"z":8.2,"reach":3,"label":"Heave the boom-gate windlass","fixed":true,"pair":{"kind":"work","stateKey":"windlass","wait":10,"reach":9,"leave":6.5,"resident":"callie","residentName":"Callie MacLeod","verb":"Heave the windlass with","solo":"Heave with Callie MacLeod","secs":18,"sound":"creak","tale":"wanigan-deadhead-heaved","good":"peasoup","bonusLine":"Odilon slides two hot pots of pea soup through the cookhouse window.","waitMsg":"You lean on the oak windlass spokes. Waiting up to {wait} s for a second hand, or press again to {solo}.","hostMsg":"You and {partner} lean into the oak spokes together. The iron ratchet clacks and the waterlogged pine deadhead rolls clean onto the timber skid!","guestMsg":"You catch the opposite spoke beside {partner}. Together you heave the heavy pine deadhead clear of the boom-gate rollers!","soloMsg":"{resident} spits on her palms and takes the far spoke with you. The waterlogged deadhead groans halfway up the skid; she says two visitors’ shoulders would roll it clean onto deck."}},
  {"id":"ring-triangle","do":"ring","x":-1,"z":1.9,"reach":2.6,"label":"Strike the iron dinner triangle","fixed":true,"sound":"metal","lines":["The forged iron triangle rings clear across three miles of open water. Inside the cookhouse a kettle lid rattles.","Three sharp notes walk downwind across the log boom. Odilon shouts from the stove that pea soup waits for nobody.","A herring gull lifts off the boom-stick to see whether salt pork is flying."]},
  {"id":"pump-forge","do":"pump","x":-10.6,"z":1.8,"reach":2.6,"label":"Work the deck forge bellows","fixed":true,"sound":"fire","lines":["The leather bellows wheeze and the heaped charcoal bed roars orange-white under the timber smithy shed.","Bright sparks skate across the tar-patched planks and hiss into the lake.","Toby lays a bent toggle-link into the glowing heart of the coals and gives you a quiet nod."]}
 ],
 people:[
  {"id":"odilon","name":"Odilon Bélanger","sex":"m","age":56,"craft":"camp cook","looks":"flour-dusted apron tied over wool trousers, iron ladle tucked in his belt","temper":"proud","day":[[5,"cookhouse","stirs pea soup"],[11,"triangle-post","watches the water"],[12,"cookhouse","cooks dinner"],[18,"deck-bench","drinks tea"],[22,"cookhouse"]],"home":"cookhouse","trade":{"sells":{"peasoup":18,"bannock":14,"sprucebeer":22,"oil":38},"buys":{"fish":22,"wood":24,"berries":44}},"lines":{"hello":["Tie your painter tight to the oak bitt, my friend. A bowl of hot pea soup tastes twice as good with thirty feet of Nipissing under your boots.","Tie your painter tight to the oak bitt, my friend. A bowl of hot pea soup tastes twice as good with thirty feet of Nipissing under your boots.","If you ring my iron triangle outside dinner hour, you wash six copper plates. That is shanty law."],"again":["Back off the open water already? The kettle never went cold. Step in and warm your thumbs.","Good, you rowed straight this time. Last visitor nearly took off my dish-shelf with his bow."],"evening":["At dusk the whole Beaucage basin turns to pewter, and my stove-pipe smoke smells half a league downwind."],"rain":["Rain on the copper roof, dry cedar in the firebox, salt pork in the pot. Let the lake complain."],"winter":["Before the hard freeze the tug hauls our cribs into Callander Bay. Until then, the soup stays thick."],"known":["Aha, the steady oarsman! I kept a corner of the bannock pan warm for you."],"trouble":["Put that iron away on my deck! One hole in a boom-log and we all swim with the soup kettle.","No roughhouse near my stove, or I chase you back to your skiff with a wet mop."],"about":["J.R. Booth’s pine booms have crossed this basin since the eighties, chained stick to stick with a cookhouse wanigan riding tail.","Callie bosses the boom chains and Toby welds the iron dogs on the west float. I keep both of them, and that spotted hog, well fed."]},"people":"orc"},
  {"id":"callie","name":"Callie MacLeod","sex":"f","age":38,"role":"boom boss","looks":"rolled flannel sleeves, brass tally rule on a lanyard, corked boots left by the shanty door","temper":"dry","day":[[6,[2.8,7.8],"checks the boom chains"],[12,"cookhouse","eats dinner"],[14,[2.4,6.6],"tends the windlass"],[19,"bunkhouse","keeps tally"],[22,"bunkhouse"]],"home":"bunkhouse","lines":{"hello":["Mind the wet pine edge by the slip. We have a four-ton deadhead wedged against the boom rollers and only half a crew to heave it.","Welcome aboard the Beaucage Wanigan. No granite island under us here, just cedar cribbing, chain iron, and ten metres of clear water.","If you have a friend in a second skiff, bring them to the windlass. Two pairs of shoulders roll that deadhead clean onto deck."],"again":["Boom ring is holding tight today, though the west swell keeps chewing the toggle pins.","Glad to see another bow out in the empty east water. Passing skiffs are our only town notices."],"evening":["We hoist the high mast lantern before dark so any packet a mile off sees our pine boom in good time."],"rain":["Wet pine turns slick as tallow. Keep your boots on the patched centre planks."],"winter":["Come November we double-chain every stick and wait for the capstan scow to tow us clear before skim ice sets."],"known":["You know the feel of a windlass spoke now. Anytime you pass the Beaucage drift, there is a tie-up cleat with your name on it."],"trouble":["Steady now. A peavey hook reaches farther than you think.","Keep your quarrel off my timber crib or I cut your painter loose."],"about":["Every spring thousands of white-pine logs come down into Nipissing and ride inside booms like ours toward the mills.","Toby Marsh forged half these boom chains by hand on that west pontoon. Never once dropped his hammer in the lake, either."]},"people":"orc"},
  {"id":"toby","name":"Toby Marsh","sex":"m","age":44,"craft":"river smith","looks":"soot-dark leather apron, scarred knuckles, wool cap pulled low over his ears","temper":"quiet","day":[[6,[-10.2,1.6],"hammers boom chains"],[12,"cookhouse","eats dinner"],[13,[-10.2,1.6],"forges iron dogs"],[18,"pier-lantern-w","trims the wicks"],[21,"bunkhouse"]],"home":"bunkhouse","trade":{"sells":{"bar":84,"tools":74,"wedge":46,"charcoal":18},"buys":{"ore":34,"wood":20}},"lines":{"hello":["Careful of the hot scale on the west float. I keep a double bed of brick and wet clay under the hearth so the raft does not catch.","Toggle-chains, rafting dogs, pike-pole ferrules. Out here if an iron link snaps, you weld it before the swell opens the boom.","Give the bellows a couple of pulls if you like. Charcoal takes the damp fast on open water."],"again":["Anvil rings clearer over deep water than it ever did in a town shop. Hear it echo off the clouds.","Need a wedge dressed or a spare iron bar? Step onto the west pontoon."],"evening":["I bank the coals with lake water at dusk and trim both landing lanterns before supper."],"rain":["Timber windbreak and copper overhead keep the lake spray off my fire, and the wind carries the smoke straight east."],"winter":["Cold iron bites back in late autumn. I heat the anvil face with a spare billet before I strike."],"known":["You work a steady bellows. Fair iron at fair weight whenever your skiff touches here."],"trouble":["Set that down before I quench it in the lake.","Wrong place to start a fight. Everything on this float is oak or hot iron."],"about":["Folks on shore laugh at a blacksmith shop bolted to a raft, right until their rudder pintle shears five miles from land.","Odilon claims my coal smoke seasons his pea soup. I tell him it is the other way round."]},"people":"orc"}
 ],
 finds:[
  {"id":"boom-tally","x":-3.6,"z":-3.8,"y":0.75,"label":"Read the Booth boom tally book","text":"A grease-thumbed ledger of white-pine booms towed across the Beaucage basin in old: stick counts, chain links lost to autumn chop, and in the back margin, Odilon’s recipe for sixty-man pea soup. Tucked behind the cover sit two dry cedar tally pegs and six crowns.","give":{"peg":2,"gold":6}}
 ],
 race:"orc",
 roadside:true
},
{
 id:"survey-barge",
 size:"cluster",
 kind:"Channel survey & diving barge",
 on:"water",
 floating:true,
 name:"Manitou Shoal Tender",
 x:19600,
 z:-2600,
 y:0.45,
 yaw:-0.42,
 r:40,
 view:1500,
 text:"Department of Marine Tender No. 4, rolling gently on her anchor chains between the Goose Islands and the Manitous. A tall red-and-white bell-buoy sweeps a Fresnel light at dark, a high oak derrick hangs a salt-green copper diving bell over the rail, and half-awash on dark granite off the bow lies an old riveted boiler.",
 decks:[
  {"x":0,"z":0,"w":10.8,"d":19.6,"y":0},
  {"x":6.6,"z":1.8,"w":2.8,"d":9.6,"y":0}
 ],
 beacons:[
  {"x":8.6,"z":10.4,"y":6.73,"colour":16764778,"size":17,"night":true,"sweep":0.42,"reach":1600},
  {"x":4.2,"z":8.8,"y":2.6,"colour":16755285,"size":1.5,"night":true,"flame":true},
  {"x":-4.2,"z":8.8,"y":2.6,"colour":16755285,"size":1.5,"night":true,"flame":true}
 ],
 buildings:[
  {"id":"chart-cabin","type":"cabin","x":0,"z":-5.2,"a":0,"y":0,"w":6.2,"d":5,"name":"Sounding Master’s Cabin","paint":4152169,"seed":51,"open":true},
  {"id":"gear-shed","type":"netshed","x":-2.8,"z":1.8,"a":1.57,"y":0,"w":3.8,"d":3.2,"name":"Diving & Buoy Locker","paint":9190187,"seed":52,"open":false}
 ],
 props:[
  {"id":"survey-barge","type":"raft","custom":"survey-barge","x":0,"z":0,"a":0,"fixed":true},
  {"id":"buoy-post","type":"lantern","x":4.2,"z":8.8,"a":0,"fixed":true},
  {"id":"bow-lantern","type":"lantern","x":-4.2,"z":8.8,"a":0,"fixed":true},
  {"id":"barrels","type":"barrels","x":-4.1,"z":-1.8,"a":0.2,"fixed":true},
  {"id":"crates","type":"crates","x":3.8,"z":-2,"a":-0.3,"fixed":true},
  {"id":"woodpile","type":"woodpile","x":3.8,"z":-5.8,"a":0,"fixed":true},
  {"id":"nets","type":"nets","x":-4.2,"z":-6.4,"a":1.57,"fixed":true},
  {"id":"deck-bench","type":"bench","x":3.2,"z":2.4,"a":-1.57,"fixed":true}
 ],
 paths:[
  [0,-0.8,0,7.8,1.3],
  [0,1.8,6.2,1.8,1.2],
  [0,7.4,-3.4,7.4,1.1],
  [0,7.4,3.8,7.4,1.1]
 ],
 doings:[
  {"id":"diving-bell","do":"dive","x":1,"z":7.2,"reach":3,"label":"Ride the copper diving bell down (3 min)","fixed":true,"pair":{"kind":"dive","stateKey":"dive","wait":10,"reach":9,"leave":6.5,"resident":"arthur","residentName":"Captain Arthur Bell","verb":"Work the brass air pump for","solo":"Dive while Captain Arthur Bell pumps","secs":180,"sound":"plunge","tale":"manitou-bottom-seen","good":"oil","waitMsg":"Stepping toward the copper diving bell. Waiting up to {wait} s for a pump hand, or press again to {solo}."}},
  {"id":"ring-buoy","do":"ring","x":4.2,"z":8.4,"reach":2.8,"label":"Pull the channel bell-buoy check line","fixed":true,"sound":"bell-ship","lines":["The red-and-white channel buoy nods in the swell and sends one deep bronze toll walking toward the Manitou Islands.","Four iron clappers kiss the bronze rim; the note hangs low and steady over the barge channel.","Maren enters the carry in her pocket book: clean tone, true bearing, cage free of weed."]},
  {"id":"cast-lead","do":"cast","x":-3.6,"z":8.4,"reach":2.8,"label":"Cast the brass sounding lead","fixed":true,"sound":"plunge","lines":["The hemp line sings through your palm and checks sharp on stone: eight fathoms, bare grey granite, not a grain of sand on the tallow.","Seven and a half fathoms over the reef crown; the brass weight clinks once on iron plate before resting on dark granite.","Eight fathoms and a quarter by the red flannel mark. Cold clear water all the way down to the sunken paddle-tug."]}
 ],
 people:[
  {"id":"arthur","name":"Arthur Bell","sex":"m","age":63,"role":"salvage diver","looks":"heavy knit wool jersey, white side-whiskers, brass pocket barometer on a leather strap","temper":"measured","day":[[6,[1.2,6.4],"checks the diving rig"],[11,"chart-cabin","reads the charts"],[14,[-2.6,7],"watches the clear water"],[18,"deck-bench","rests his knees"],[21,"chart-cabin"]],"home":"chart-cabin","lines":{"hello":["Step up on the starboard float and look at that battered green copper bell. She carries one person thirteen metres down to the granite floor for three full minutes.","Water is clear as window glass down on the shelf today. Good lamp visibility through all four bell windows.","Bring a friend to crank the twin-flywheel air pump while you ride the bell, or I will work the brass handles for you myself."],"again":["Water is clear as window glass down on the shelf today. Good lamp visibility through all four bell windows.","Good to see you back aboard. The bell-buoy kept good time all night."],"evening":["Once the buoy Fresnel catches at dusk, every packet pilot a mile and a half off sees our amber sweep between Goose Island and the Manitous."],"rain":["Rain flattens the small ripple on top, and thirteen metres down in the bell you never feel a drop."],"winter":["We lift the bell-buoy off her moorings before the heavy ice moves, or spring breakup drags her halfway to the French River."],"known":["You have steady nerves inside a copper bell and good eyes on deep granite. Always welcome on this deck."],"trouble":["Easy with that iron near my air hose. A pinhole in canvas costs a diver his lungs.","Keep the peace aboard a marine tender, or take your boat back into the channel."],"about":["On 7 November old the barge John B. Fraser burned over by the Goose Islands to the west of us. Folks still light her memorial lamp on the rocks there.","Down beneath our bow sits the old timber-tug Wahnapitae on a folded granite ledge, her copper ingots spilled beside the wheel and two-metre sturgeon drifting through her cabin."]},"people":"gral"},
  {"id":"maren","name":"Maren Lindqvist","sex":"f","age":34,"craft":"marine clerk","looks":"navy oilskin coat, brass dividers tucked in her breast pocket, ink-stained cuffs","temper":"crisp","day":[[6,"chart-cabin","keeps the sounding ledger"],[10,[5.8,2],"watches the channel buoy"],[14,"chart-cabin","draws reef bearings"],[18,"buoy-post","checks the lantern"],[22,"chart-cabin"]],"home":"chart-cabin","trade":{"sells":{"oil":38,"cloth":44,"tools":74,"ink":86},"buys":{"fish":22,"peg":26,"bar":92}},"lines":{"hello":["Welcome aboard Marine Tender No. 4. Step into the chart cabin if you want the true fathom readings between Goose Island and the Manitous.","Every shore and reef out here is hard shield granite, not sand. One misread sounding tears a keel open in three seconds.","We keep spare lamp oil, canvas, and waterproof ink in the locker if your skiff is running short."],"again":["Back for a fresh bearing? Barometer fell a tenth since morning, so expect a breeze off the west basin.","The brass lead-line is coiled at the bow if you care to verify our eight-fathom mark yourself."],"evening":["I trim the buoy Fresnel lens before sundown. A steady amber sweep carries a full mile and a half across dark water."],"rain":["Wet charts curl at the corners, so we keep the cabin stove humming low whenever clouds cross the islands."],"winter":["In winter we fair-copy all summer soundings in town and paint the red-and-white buoy cages fresh for May."],"known":["Your soundings match our copper plate to the quarter-fathom. Fair prices at the locker anytime."],"trouble":["This is a Department of Marine station. Put that weapon away at once.","Do not make me log your skiff in the harbour master’s black book."],"about":["Arthur Bell knows every submerged granite ledge on the eastern lake by the feel of the lead line alone.","The Goose Island light lies six kilometres west of us; on a clear night you can see her flame blink when someone stops to tend her."]},"people":"gral"}
 ],
 finds:[
  {"id":"sounding-ledger","x":0.2,"z":-4.8,"y":0.75,"label":"Read old channel sounding ledger","text":"Department of Marine sounding sheets for the Goose-to-Manitou barge track: bare granite reefs marked in fathoms, compass bearings to the November Light kept on the Goose Islands to the west after the loss of the John B. Fraser on 7 November old, and neat ink drawings of the sunken timber-tug Wahnapitae resting thirteen metres beneath this barge. Inside the folio sit a bottle of waterproof ink, a flask of lamp oil, and six crowns.","give":{"ink":1,"oil":1,"gold":6}},
  {"id":"keeper-mist-log","x":-2.4,"z":3.2,"y":0.95,"reach":3,"once":false,"label":"Read the Fog-Bell Keeper’s Mist Log","text":"A salt-stiff oilskin notebook logging the three-hour Mist-Hook fog rendezvous southeast of Gull Rock."}
 ],
 race:"gral",
 roadside:true
},
{
 id:"floating-pavilion",
 size:"cluster",
 kind:"Floating dance pavilion",
 on:"water",
 floating:true,
 name:"The Cedar-Cask Pavilion",
 x:24500,
 z:1500,
 y:0.48,
 yaw:0.35,
 r:34,
 view:1600,
 text:"An octagonal Victorian open-colonnade dance pavilion riding on twenty-four pitched cedar barrels in deep eastern water. By day its cooper mends the brass barrel-organ while the cornetist naps on the bandstand bench; at dusk thirty-two carnival lanterns and a glazed cupola light the waves and waltz music carries half a kilometre across the lake.",
 decks:[
  {"x":0,"z":0,"r":8.6,"y":0},
  {"x":0,"z":10,"w":3.8,"d":4.8,"y":0}
 ],
 beacons:[
  {"x":0,"z":0,"y":8.6,"colour":16762980,"size":19,"night":true,"far":true,"reach":1700},
  {"x":-1.8,"z":11.6,"y":2.5,"colour":16754770,"size":4.8,"night":true,"flame":true},
  {"x":1.8,"z":11.6,"y":2.5,"colour":16754770,"size":4.8,"night":true,"flame":true}
 ],
 band:{"x":0,"y":2.8,"z":-4.2,"r":580,"v":1.18,"night":["lanterns","nipissing","tune-reel"],"day":["tune-lake"]},
 buildings:[],
 props:[
  {"id":"floating-pavilion","type":"raft","custom":"floating-pavilion","x":0,"z":0,"a":0,"fixed":true},
  {"id":"band-bench","type":"bench","x":2.4,"z":-3.7,"a":-0.42,"fixed":true},
  {"id":"landing-lantern-w","type":"lantern","x":-1.8,"z":11.6,"a":0,"fixed":true},
  {"id":"landing-lantern-e","type":"lantern","x":1.8,"z":11.6,"a":0,"fixed":true},
  {"id":"refreshment-table","type":"table","x":-5.4,"z":1.6,"a":1.35,"fixed":true},
  {"id":"side-bench","type":"bench","x":5.4,"z":1.8,"a":-1.35,"fixed":true}
 ],
 paths:[
  [0,11.6,0,1.5,1.6],
  [0,1.5,0,-3.4,1.4],
  [-4.8,1.6,4.8,1.6,1.4]
 ],
 doings:[
  {"id":"waltz","do":"dance","x":0,"z":0.6,"reach":4.5,"radius":2.15,"centre":{"x":0,"z":0.6},"flag":"cedar-cask-waltz","label":"Take the maple floor for a waltz","fixed":true,"sound":"step-wood","pair":{"kind":"dance","wait":10,"reach":10,"leave":7,"resident":"celeste","residentName":"Céleste Moreau","verb":"Waltz with","solo":"Waltz with Céleste Moreau","secs":26,"sound":"step-wood","tale":"cedar-cask-waltz","good":"oil","waitMsg":"Stepping onto the maple floor. Waiting up to {wait} s for a partner, or press again to {solo}."},"lines":["Céleste takes your hand as the twenty-four barrels lift on a slow swell; three-four time feels twice as light when the floor rises under every turn.","You glide round the inlaid brass compass rose while the lantern garlands swing slow golden arcs over the varnished maple.","Even a daytime step rehearsal feels festive out here, with gulls banking above the cupola and cedar staves creaking on the beat."],"again":["Your footwork already anticipates the lake roll. Céleste laughs and spins you cleanly past the refreshment table.","One more turn across the octagonal floor while the brass organ pipes answer across dark water."]},
  {"id":"mend-organ","do":"pump","x":0,"z":-4.2,"reach":2.8,"label":"Mend and crank the brass barrel-organ","fixed":true,"sound":"bell-ship","lines":["You seat a loose cedar flue pipe, pump the leather bellows, and turn the brass flywheel: eleven pipes open in a bright shivering waltz chord across the water.","A dab of beeswax on the pinned oak barrel frees a sticking brass tooth; the treble pipes ring true all the way to the east buoys.","Hector nods approvingly as the flywheel hums steady: clean wind pressure, dry valves, ready for dusk."]},
  {"id":"rehearse","do":"ring","x":-2.4,"z":-3.2,"reach":2.8,"label":"Tap the baton for a daytime rehearsal","fixed":true,"sound":"step-wood","lines":["One-two-three, one-two-three! You tap the brass baton on the music stand and Céleste counts out a crisp afternoon rehearsal against the lake swell.","Hector marks the bar line in pencil: hold the half-beat when a west roller lifts the starboard barrels, then glide on the drop.","The practice fiddle answers from the east rail; half a dozen gulls wheel low to see what the tapping is about."]},
  {"id":"nudge-gaspard","do":"ring","x":2.4,"z":-3.5,"reach":2.8,"label":"Nudge Gaspard on the bandstand bench","fixed":true,"sound":"creak","lines":["Gaspard lifts one brim of his straw hood: \"Played till two for the timber boats. Wake me when the first cupola lamp catches, friend.\"","A brass cornet rolls softly against his boot as he mutters a three-four bar in his sleep and settles back into the velvet cushion.","\"Check the third valve oil if you are up,\" Gaspard mumbles without opening his eyes. \"A dry cornet carries half as far over water.\""]}
 ],
 people:[
  {"id":"hector","name":"Hector Beaulieu","sex":"m","age":59,"craft":"cooper & bandmaster","looks":"rolled linen shirtsleeves, leather cooper apron over Sunday waistcoat, brass tuning fork in his pocket","temper":"warm","day":[[6,[0.6,-3.6],"mends the barrel-organ"],[11,[4.8,2.4],"checks the barrel lashings"],[14,[-1.8,-2.8],"runs afternoon rehearsal"],[18,[0,-3.4],"conducts the dusk waltz"],[22,[0.2,-3.4],"cranks the lantern waltz"]],"trade":{"sells":{"oil":36,"sugar":28,"cloth":46},"buys":{"fish":24,"peg":28,"wood":20}},"lines":{"hello":["Welcome aboard The Cedar-Cask Pavilion! Twenty-four pitched white-cedar puncheons in two iron-hooped rings, and not one penny of shore rent.","Hector Beaulieu, cooper by trade and bandmaster by stubbornness. Step up to the barrel-organ if you want to help mend a flue pipe before sundown.","Come back at dusk when all thirty-two lanterns catch and the cupola glows like a warm lighthouse; you can hear our waltz half a kilometre across the water."],"again":["Glad to see your skiff tied off again. The maple floor took two coats of linseed oil yesterday and dances like silk.","Bring a friend onto the floor anytime; two partners make the compass rose spin properly."],"evening":["Every lantern is trimmed and the cupola glass is throwing gold straight across the swells. Take a partner onto the maple!"],"rain":["Our bell-cast octagonal roof throws rain clear past the outer rails; a dry waltz in a warm summer shower is the finest thing on Nipissing."],"winter":["Before November freeze-up we haul the twenty-four barrels ashore and stack the gingerbread arches numbered one to eight."],"known":["You know our beat and you have steady sea-legs on maple boards. Fair trades at the refreshment counter anytime."],"trouble":["Leave iron weapons in your skiff! Nobody punctures my cedar barrels or spoils a waltz.","Put that away before the band stops playing and we cast your painter adrift."],"about":["I built this pavilion in ninety-four after the shore landlords doubled dock fees and banned fiddles past ten. Out here in fourteen metres of water the only neighbour is the wind.","Every barrel beneath your boots is pitched tight with pine resin and bound in double iron hoops; she lifts and rolls gentle as a cradle."]},"people":"elf"},
  {"id":"celeste","name":"Céleste Moreau","sex":"f","age":31,"craft":"dance mistress","deals":[{"say":"Have you heard rumours of a fog rendezvous out on the reach?","sound":"page","reply":"Keep your voice down by the rail. About once every three hours a thick white wall settles two miles southeast of Gull Rock, halfway between here and the Survey Barge. Fifteen minutes before it gathers you can smell cold pine-pitch, wet wool, and burnt lamp-oil drifting on the water. Then a bronze bell tolls, oars knock in the white, and ten boats lash in a ring where nobody asks names. They say the Survey Barge keeps a pencil log of the hours, and watch out for an unlit black gig that has no business being there."}],"looks":"cream cotton blouse, pleated crimson skirt, fiddle tucked under one arm, ribbons pinned in her dark hair","temper":"lively","day":[[6,[2.2,1.8],"rehearses waltz steps"],[10,[-4.6,1.4],"rosins her bow"],[14,[-2,-2.8],"calls daytime rehearsal"],[18,[0.4,5.4],"greets evening boats"],[22,[2,1.6],"leads the night waltz"]],"lines":{"hello":["Céleste Moreau. If you sailed out solo, press twice and I will take the floor with you myself.","Céleste Moreau. If you sailed out solo, press twice and I will take the floor with you myself.","By day we rehearse footwork for the rolling barrels; by dusk the lanterns come alive and every boat within half a kilometre turns her helm toward the music."],"again":["Back for another turn? Keep your knees soft on the crest of each swell and your turn stays smooth as glass.","Gaspard is still snoring on the bandstand bench if it is daylight, so tap the music stand to start a daytime rehearsal."],"evening":["Listen to how clear the brass pipes carry over flat evening water! Come take the maple floor while the lanterns are bright."],"rain":["Rain on the bell-cast shingle roof sounds like a snare drum keeping tempo for us. Step inside the colonnade and stay dry."],"winter":["All winter I teach waltz steps in town parlours, counting the weeks until Hector launches the barrels again in May."],"known":["Best dancer on the eastern lake! Whenever your lantern shows on the water we save you the opening waltz."],"trouble":["This is a dance floor, not a tavern brawl. Put that away at once.","No blades under the lanterns. Step back to your boat if you want a fight."],"about":["Waltzing on land is easy because the floorboards never move. Out here the barrels rock two degrees with every wave, and once you feel it you never want a stiff hall again.","When dusk settles, our glazed cupola sits eight metres above the lake so sailors spot the amber glow more than a kilometre away."]},"people":"elf"},
  {"id":"gaspard","name":"Gaspard Leduc","sex":"m","age":44,"craft":"cornetist","looks":"tilted woven straw hood, unbuttoned navy band jacket, polished brass cornet slung on a cord","temper":"easygoing","day":[[6,"band-bench","asleep in the bandstand"],[17,[2,-3.2],"polishes his brass cornet"],[19,[2.2,-3.4],"plays cornet for the waltz"],[2,"band-bench","dozes after the last set"]],"lines":{"hello":["Mmm? Oh, daylight already. Gaspard Leduc, first cornet and second napper. We played five encores last night for a pair of timber skiffs.","If the sun is high I am storing up breath on the bandstand bench. Come back at dusk and you will hear my brass bell half a kilometre down the east reach.","Hector lets visitors crank and mend the barrel-organ by day if you want to hear the pipes speak before sundown."],"again":["Still waking up, friend. Did Hector get that third treble pipe seated properly yet?","At dusk the air cools over the lake and a single cornet note skips right across the water like a flat stone."],"evening":["Wide awake now! Brass polished, valves oiled, and the lantern garlands glowing gold. Let us give the lake a proper waltz!"],"rain":["Best nap in the province is on this velvet bench with rain drumming on the cedar cupola overhead."],"winter":["In winter I mend reeds and leather bellows by the stove, dreaming of open water and warm lantern glass."],"known":["Always good to see a friend who knows both the daytime naps and the midnight waltzes."],"trouble":["Easy there, do not dent my cornet bell. Put that weapon up.","Take that noise back to shore; this bench is for music and honest sleep."],"about":["People ask why I sleep right in the bandstand all afternoon. Because the gentle barrel rock under these planks beats any featherbed on shore.","Hector built the curved cedar sounding-board behind us like a shell so every bar of brass and fiddle flies straight out across the water."]},"people":"elf"}
 ],
 finds:[
  {"id":"tune-roll","x":-1.8,"z":-4.2,"y":0.9,"label":"Read Hector’s old barrel-organ tune roll","text":"A pinned cedar-and-brass music roll inked in Hector Beaulieu’s careful hand: \"Built June old on twenty-four pitched cedar puncheons out past the east shoals, where no landlord can hush a fiddle. Rehearsals at two, organ-mending at noon, Gaspard asleep till five, lanterns lit at sundown.\" Tucked beside the brass tuning key are a flask of lamp oil, a parcel of maple sugar, and eight crowns.","give":{"oil":1,"sugar":1,"gold":8}}
 ],
 race:"elf",
 roadside:true
},
{
 id:"mist-hook",
 size:"cluster",
 kind:"Fog-only open-water rendezvous",
 on:"water",
 floating:true,
 uncharted:true,
 fogOnly:true,
 noBeacon:true,
 name:"The Mist-Hook Fog Rendezvous",
 x:21200,
 z:4200,
 y:0.42,
 yaw:0.2,
 r:34,
 view:640,
 text:"An uncharted ring of ten lashed boats and a weathered cedar bell-float that only gathers out of empty open water when dense lake fog settles, about once every three hours. You hear the slow bronze bell, dipped oars, and a low voice calling lot numbers long before the first hooded lantern shows in the white.",
 decks:[
  {"x":0,"z":0,"r":4.8,"y":0},
  {"x":0,"z":6.3,"w":2.2,"d":3.6,"y":0},
  {"x":0,"z":-6.3,"w":2.2,"d":3.6,"y":0},
  {"x":-6.3,"z":0,"w":3.6,"d":2.2,"y":0},
  {"x":6.3,"z":0,"w":3.6,"d":2.2,"y":0}
 ],
 buildings:[],
 props:[
  {"id":"mist-hook","type":"raft","custom":"mist-hook","x":0,"z":0,"a":0,"fixed":true}
 ],
 paths:[
  [0,6.8,0,-6.8,1.5],
  [-6.8,0,6.8,0,1.5]
 ],
 doings:[
  {"id":"horn-call","do":"work","x":0,"z":-1.9,"reach":3.4,"fixed":true,"sound":"foghorn","label":"Sound the twin brass fog-horns into the white","pair":{"kind":"work","stateKey":"horn","wait":10,"reach":10,"leave":8,"resident":"barnaby","residentName":"Barnaby Rook","verb":"Sound the twin fog-horns with","solo":"Blow a single fog-horn with Barnaby Rook","secs":14,"sound":"foghorn","tale":"mist-hook-horn-call","good":"oil","waitMsg":"Pumping the port copper bellows. Waiting up to {wait} s for a second hand on the starboard reed, or press again to {solo}.","hostMsg":"You and {partner} lean into both copper bellows together. A deep twin-reed brass chord rolls across the whiteout, holding the mist steady as the eleventh boat, The Blind Heron, glides out of the northern fog to the north catwalk!","guestMsg":"You catch {partner}’s rhythm on the starboard brass reed. Twin low notes carry half a mile into the white, and an eleventh hull with twin emerald-and-amber lamps slips up to the north catwalk!","bonusLine":"Barnaby Rook slips you a flask of clean lamp oil for bringing the Heron home.","soloMsg":"Barnaby Rook helps pump one bellows while you sound a single reed. A lone bell answers deep in the northern fog, too far to make the ring; Rook mutters that it takes two live hands on both horns to guide The Blind Heron in."},"lines":["Two copper bellows wheeze and a low brass foghorn chord shivers across the whiteout.","Out in the blind northern mist an emerald bow lamp blinks twice and oars begin to pull closer."]},
  {"id":"ring-bell","do":"ring","x":0,"z":1.5,"reach":2.8,"fixed":true,"sound":"bell","label":"Toll the bronze Mist-Hook fog-bell","lines":["You haul the tarred lanyard once; a deep bronze note rolls out through the white wall and ten unseen boats tap their gunwales in answer.","One slow stroke hangs in the damp air. From somewhere off the starboard quarter a quiet voice calls back: \"Fourteen on the bell, all oars in.\""]}
 ],
 people:[
  {"id":"barnaby","name":"Barnaby Rook","sex":"m","age":56,"craft":"fog-bell keeper","looks":"dripping yellow oilskin coat, knitted wool watch cap, brass lanyard wrapped round one gloved fist","temper":"watchful","day":[[0,[0.8,1.8],"tends the bronze fog-bell"],[12,[-0.8,1.6],"chalks the blind-lot board"]],"lines":{"hello":["Keep your lantern shuttered half-down and step light on the cedar. Barnaby Rook. If you heard the bell before you saw the beams, you found us the right way.","Ten hulls lashed round the float while the white sits heavy, and not one name written down. When the sun eats the fog we cast off one by one and leave only a cork float adrift.","Got a friend with you? Take both copper bellows on the twin brass horns to the north and we can call The Blind Heron in out of the deep mist."],"again":["Still thick enough to slice with an oar blade. Trade fast with Mireille before the wind backs west.","Count ten lanterns on the ring, friend, and notice how the long black gig on the west catwalk carries none at all."],"evening":["Night fog holds longest. Keep your voice low; water carries a whisper twice as far as a shout."],"rain":["Drizzle melts a fog bank fast, so Mireille runs the blind lots double-quick when drops hit the oilskins."],"winter":["Before the ice locks Nipissing we haul the bell-float into a hidden creek and grease the bronze clapper till May."],"known":["You know the bell count and you keep your shutters low. Welcome back to the white."],"trouble":["Put that iron away at once! One spark or shout brings every Revenue cutter from North Bay down on us.","No weapons on the bell-float, or I ring three quick strokes and this whole ring vanishes under your boots."],"about":["Every three hours or so, cold water off the deep shelf makes a wall of white right here two miles southeast of Gull Rock. Fifteen minutes before it closes in, the air smells of pine-pitch, wet wool, and lamp oil.","Ten boats come in from ten bearings: brandy bateaux, whitefish dories, a birch mail canoe, sounding launches, and one dark gig on the west rail that nobody invited."]},"people":"vesk"},
  {"id":"mireille","name":"Mireille Vasseur","sex":"f","age":42,"craft":"blind-lot broker","looks":"heavy charcoal wool shawl, fingerless mittens, chalk stub behind one ear, hooded copper bullseye lantern at her belt","temper":"sharp","day":[[0,[2.2,-0.4],"calls blind lots from the east catwalk"],[12,[2,0.6],"weighs unbranded kegs by hand"]],"deals":[{"say":"Buy a Blind-Lot Unbranded Oak Keg (18 crowns)","cost":{"gold":18},"give":{"oil":2,"sugar":2,"tools":1},"sound":"coin","reply":"No brand on the stave and no receipt in your pocket. Knock once on the oak and stow it before the mist thins: lamp oil, maple sugar, and good Sheffield tools by weight."},{"say":"Buy Wool-Muffled Rowlocks & Blind-Channel Bearings (14 crowns)","cost":{"gold":14},"give":{"cloth":2,"oil":2},"keep":"mist-hook-blind-chart","once":true,"sound":"coin","reply":"Thick grey wool strips so your oars never knock in fog, plus twelve private lead-line soundings through the east shoals that no Crown chart will ever print."},{"say":"Pass an Unsigned Debt Envelope into the White (8 crowns)","cost":{"gold":8},"give":{"furs":2,"gold":12},"keep":"mist-hook-cipher-slip","once":true,"sound":"page","reply":"No wax crest, no surname. The birch mail-canoe takes your slip and hands back two prime beaver pelts and twelve crowns owed from last autumn, settled with nobody the wiser."}],"lines":{"hello":["Lot fourteen, unbranded oak, no names asked! Mireille Vasseur. Everything traded on this ring only makes sense while neither of us can read the other’s sail number.","Step close to the chalkboard. Blind-lot kegs sold by knock, wool-muffled rowlocks for quiet nights, and unsigned envelopes passed straight into the birch canoe.","If you and a partner sound the twin brass horns at the north rail, The Blind Heron slips in from the deep fog with cargo none of the harbour masters know exists."],"again":["Quick hands, friend. Once the wind lifts the ceiling we cast off in three minutes flat.","Did you look twice at the tall quiet fellow by the west black gig? Claims he is deaf and buying shingles, yet his oars are wrapped in fresh excise wool."],"evening":["Best business happens when the mist glows amber around the belfry and you cannot see six boat-lengths ahead."],"rain":["Keep the chalk dry under the oilskin flap; a washed tally is nobody’s debt."],"winter":["All winter the debts wait in memory until the first spring fog bank rolls southeast of Gull Rock."],"known":["Fair coin and quiet oars. You always get first knock on the blind lots."],"trouble":["Keep steel out of sight! Business here runs on quiet hands and short memories.","Draw that again and the boats slip their painters before you finish a breath."],"about":["Half the lake trades here not because they are rogues, though plenty are, but because a harbour wharf has twenty pairs of eyes and a tax collector on every bollard.","When the air clears we leave one corked float adrift with the last lot number. Anyone who finds it knows we were here, and nothing else."]},"people":"vesk"},
  {"id":"verner","name":"Man in the Navy Coat","sex":"m","age":47,"craft":"quiet buyer","looks":"long dark-navy greatcoat with collar turned high, unlit black gig moored behind him, leather pocket ledger tucked beneath his cuff","temper":"guarded","day":[[0,[-3.6,-0.2],"counts hulls beside the unlit black gig"],[12,[-3.5,0.4],"jots boat lengths in a hidden notebook"]],"deals":[{"say":"Mention his wool-wrapped oars and quietly warn Barnaby Rook (+15 crowns, 2 oil)","give":{"gold":15,"oil":2},"flag":"mist-hook-warned","once":true,"sound":"bell-ship","reply":"Three carts stiffens and snaps the leather ledger shut. Across the planks Barnaby Rook catches your nod, taps the bronze bell twice, and slides fifteen crowns and two flasks of oil into your hand while the dark gig’s rower nervously reaches for the painter."},{"say":"Keep his Revenue badge quiet in exchange for a Customs Amnesty Chit (+20 crowns)","give":{"gold":20},"keep":"mist-hook-customs-pass","flag":"mist-hook-hush","once":true,"sound":"coin","reply":"He lowers his collar just enough for the dull brass Excise pin to glint in the mist. \"Sensible sailor. I am only logging hull lengths tonight. Take twenty crowns and a signed wharf pass, and forget you saw a black gig on the west line.\""}],"lines":{"hello":["Eh? Speak slower, friend, the damp gets in my ears. Just an ordinary buyer looking for bundled cedar shingles off the marsh punt.","My boat? Oh, the bow lantern wick drowned half a mile back. Nothing unusual about a dark hull on a foggy night.","Move along and let a deaf man count his shingle bundles in peace."],"again":["Still watching me? Look at the brandy bateau or the brass horns instead of my pocketbook.","When the bell rings three quick strokes I will be the first oar back into the white."],"evening":["Keep your lantern out of my face, sailor. Spoils a man’s night vision."],"rain":["Even wool-wrapped oars drip in weather like this. Leave me to my notes."],"winter":["Revenue work never stops for ice, though do not quote me on that."],"known":["We understand each other, sailor. Quiet tongues keep both our boats afloat."],"trouble":["Careful! Laying hands on a Crown officer in the fog is a hanging ledger entry.","Back off from the west catwalk before my rower slips the painter."],"about":["Everybody on this ring thinks the fog makes them invisible. Nobody checks whether the tenth boat came in without a bow lamp.","Fourteen paces of cedar raft, nine trading hulls, and two brass horns pointed north. Quite a tidy little operation when nobody is looking."]},"people":"vesk"}
 ],
 finds:[
  {"id":"heron-lot","x":0,"z":-7.4,"y":0.45,"reach":3.6,"label":"Claim the Blind Heron’s unmanifested fog crate","text":"Lashed to the north catwalk just off the Blind Heron’s emerald-lit bow sits a waxed-canvas crate slid aboard only for crews who answered the twin brass horns: prime north-shore pelts, three flasks of clean beacon oil, heavy iron tools, thirty-two crowns, and a stamped lead Heron seal.","give":{"gold":32,"furs":3,"oil":3,"tools":2},"keep":"mist-hook-heron-seal"},
  {"id":"cork-float","x":0,"z":0,"y":0,"reach":5.5,"once":false,"label":"Inspect the floating Mist-Hook cork canister","text":"A carved cedar net-float, pale soaked rag, and corked copper tally canister left floating after the fog lifts."}
 ],
 race:"vesk",
 roadside:true
},
{
 id:"chain-strider",
 size:"cluster",
 kind:"Moving twin-hull chain crawler",
 on:"water",
 floating:true,
 noBeacon:true,
 name:"The Chain-Strider Arch",
 x:15500,
 z:1500,
 y:0,
 yaw:0,
 r:24,
 view:1500,
 text:"Officially Provincial Channel Commission Survey Arch Number Four, known across the lake as the Straight Shot. A twin-hulled iron-red arch crawling back and forth along a two-mile submerged iron chain for eleven years under a faded ARRIVING TUESDAY signboard, cook smoke drifting from its striped awning and a five-person crew still packed to disembark.",
 decks:[
  {"x":4.3,"z":0,"w":2.2,"d":20,"y":1.16},
  {"x":-4.3,"z":0,"w":2.2,"d":20,"y":1.16},
  {"x":0,"z":0,"w":3.4,"d":4.6,"y":8.96}
 ],
 buildings:[],
 props:[
  {"id":"chain-strider","type":"raft","custom":"chain-strider","x":0,"z":0,"a":0,"fixed":true}
 ],
 doings:[
  {"id":"brake-clutch","do":"work","x":0,"z":0.2,"y":8.96,"reach":3.6,"fixed":true,"sound":"bell-ship","label":"Throw the crown brake wheel and dog-clutch lever","pair":{"kind":"work","stateKey":"clutch","holdClutch":true,"wait":12,"reach":6,"leave":8,"resident":"phineas","residentName":"Captain Phineas Calk","verb":"lock the crown brake and dog-clutch with","solo":"strain at the iron brake wheel with Captain Phineas Calk","secs":45,"soloSecs":6,"sound":"bell-ship","tale":"chain-strider-braked","keep":"chain-strider-plumb","good":"oil","waitMsg":"Holding the iron brake wheel hard over. Waiting up to {wait} s for a second hand on the port dog-clutch lever, or press again to {solo}.","hostMsg":"You spin the iron brake wheel home while {partner} slams the port dog-clutch lever into its red notch! The great spoked wheel locks dead still with a booming clang, Toby blows a celebratory high C on his brass trumpet, and Captain Calk finally takes a stationary bearing before handing you a Provisional Arrival Ticket wired to a brass sounding-plumb!","guestMsg":"You throw the port dog-clutch lever just as {partner} cinches the iron brake wheel tight! With a ringing iron clang the whole arch halts in mid-lake for forty-five seconds, Toby blasts his arrival trumpet below, and Captain Calk presses a Provisional Arrival Ticket wired to a two-pound brass plumb into your palm!","bonusLine":"Gideon also sends up a fresh flask of clean chain oil in gratitude for forty-five seconds of silence.","soloMsg":"You and Captain Phineas Calk heave together on the iron brake wheel while the spoked rim groans and showers cold lake water into the canal. The pawl slips free; Calk shouts that it takes two live hands across the pulpit, one on the brake wheel and one on the port dog-clutch lever, to lock the arch still."},"lines":["Iron shoes bite the wet red rim with a deep ringing clang and the whole arch slows on its chain.","Down on the port deck Toby lifts his gleaming brass trumpet hopefully toward empty water."]},
  {"id":"winch-snag","do":"work","x":3.62,"z":6.25,"y":1.16,"reach":3.4,"fixed":true,"shared":true,"sound":"creak","label":"Crank Gideon’s snag-davit to haul the next bottom find","lines":["The iron pawl clanks round the drum and wet hemp tightens straight into the canal. Something heavy and weed-wrapped breaks the surface onto the catch-tray.","Lake mud sluices down the iron boom as another snag swings clear of the rising chain and drips onto the planks.","Gideon grins over his grease bucket as the davit hook hauls a fresh piece of lakebed history up out of fourteen metres of water."]},
  {"id":"check-board","do":"read","x":-4.25,"z":7.35,"y":1.16,"reach":3.4,"fixed":true,"label":"Read the ARRIVING TUESDAY signboard","lines":["Bold faded lettering declares SURVEY ARCH NO. 4: ARRIVING TUESDAY. Beneath it eleven years of chalked dates have been scratched out beside a fresh DAYS LEFT: 2.","Someone has pencilled in the corner: technically every week brings another Tuesday, so the sign remains accurate."]}
 ],
 people:[
  {"id":"phineas","name":"Captain Phineas Calk","sex":"m","age":59,"craft":"arch master","looks":"faded brass-buttoned Commission tunic, crooked surveyor cap, brass spyglass permanently raised toward empty open water","temper":"buoyant","day":[[0,[0,-0.85,8.96],"peers through spyglass at empty water"],[12,[0.45,-1.05,8.96],"sights the crown transit"]],"lines":{"hello":["Eleven years on the chain and every morning the far shore looks half a cable closer. Could be haze, could be progress, I log both.","Eleven years on the chain and every morning the far shore looks half a cable closer. Could be haze, could be progress, I log both.","If you brought a friend up to the crown, lay hold of the iron brake wheel and the dog-clutch lever together. Give me forty seconds dead still so I can take one honest bearing without the lake sliding out from under my transit."],"again":["Do not unpack your kit on my pulpit, friend. The moment we touch the jetty we are handing over the ceremonial mile-post and going straight to supper.","Gideon swears the chain runs in a closed oval between two sunken buoys. Complete nonsense. An oval would feel curvier."],"evening":["Lantern is hoisted at the masthead so the welcoming committee on shore can spot us coming in. They have been remarkably patient."],"rain":["Wet brass throws a transit off by half a degree, which explains why we missed the harbour on Thursday. Also the Thursday before that."],"winter":["When the ice locks the chain we call it a scheduled winter anchorage and paint the red iron twice."],"known":["Steady hands on the clutch, you two! I have your Provisional Arrival Tickets stamped and wired to brass plumbs so they cannot blow away."],"trouble":["Put that weapon away on a Commission vessel! You will knock my tripod out of plumb and set us back another three weeks.","No brawling on the crown pulpit. Take it down to the water where it cannot dent the arrival bell."],"about":["The Commission built this arch to haul a dressed limestone mile-post straight across Nipissing without waiting on wind or horses. Then somebody bolted the reversing dogs onto both anchor buoys, and here we still are, nearly there.","Maudie keeps the landfall chowder hot under the striped awning, Beatrice logs every buoy we pass, and Toby has polished that arrival trumpet nearly through to the air inside."]},"people":"gral"},
  {"id":"maudie","name":"Maudie Quirk","sex":"f","age":54,"craft":"galley cook","looks":"flour-dusted linen apron over oilskin, red wool scarf knotted under her chin, long copper ladle steaming in one hand","temper":"warm","day":[[0,[4.25,-4,1.16],"stirs eleven-year landfall chowder"],[12,[4.25,-5.3,1.16],"stokes the galley iron stove"]],"trade":{"sells":{"chowder":18,"bannock":12,"sprucebeer":16},"buys":{"fish":18,"wood":14,"oil":24}},"lines":{"hello":["Follow the smoke, did you? Good. Maudie Quirk. Step under the striped awning and take a bowl of Landfall Chowder before the steam blows east.","I put this pot on the morning we cast off for the welcoming banquet. Eleven years later it is mostly lake trout, cedar smoke, and sheer stubbornness, and it is still the best soup on Nipissing.","If you climb up and help the Captain throw his crown brake, tell him supper does not keep forever. Well, it does, apparently, but tell him anyway."],"again":["Spoon is clean, ladle is hot, and the shore is still nowhere in sight. Take a seat out of the spray.","Every time the wheel turns round at the south buoy, the wind blows my stove smoke right across the Captain’s spyglass. He writes down fog bank in the log."],"evening":["Dusk is when the chimney plume shows best from the open lake. Half the skiffs out here steer by my onion pot."],"rain":["Thank heaven for this striped canvas. Last dry square yard between here and Manitou."],"winter":["Stove stays lit from November to April. Otherwise the chowder sets like mortar and we would have to chisel our supper."],"known":["Back for a second ladle? I skimmed the richest whitefish straight off the bottom for you."],"trouble":["Wave that steel near my copper kettle and you will wear a gallon of scalding fish broth over your ears.","Out from under my awning with that! I have a cast-iron skillet heavier than an anchor."],"about":["Do I know we are going back and forth on the same two-mile chain? Of course I do, dear. Have you seen the price of rent on shore? Here I have a lake view, free trout, and nobody asks for harbour dues.","Beatrice keeps her carpetbag strapped to the rail every single day. Eleven years, and she has not once unpacked her spare shoes."]},"people":"gral"},
  {"id":"gideon","name":"Gideon Pawl","sex":"m","age":44,"craft":"chain greaser","looks":"red-lead paint streaks on both forearms, heavy tallow-stained canvas smock, long-handled grease brush tucked under his arm","temper":"dry","day":[[0,[4.15,3.8,1.16],"greases the rising iron chain"],[12,[4.25,5.6,1.16],"watches for painted link 1408"]],"lines":{"hello":["Watch your boots for wet tallow! Gideon Pawl, chain greaser and iron painter. Everything you see in iron red is mine, and half of it is still tacky.","Look down at the rising chain if you have sharp eyes. Somewhere around link one thousand four hundred and eight I painted my initials in white lead back in year four. It comes up out of the lake every two hours like a faithful hound.","Captain says I am imagining it. Funny how my imagination has rust on the third letter."],"again":["Six point seven metres across on that big spoked wheel, and every tooth still sings like a wet violin when the tallow runs thin.","Mind the wet drip under the rim if you row through the canal. Lake water off cold iron wakes you faster than coffee."],"evening":["After dark you can count the links by sound alone. Clank, drip, groan, clank. Best lullaby on the lake."],"rain":["Rain washes off fresh tallow faster than I can slap it on, which is why the wheel is groaning loud enough to wake North Bay."],"winter":["Ice freezes right onto the wet iron links and turns the wheel into a giant white millstone until I chip it clean."],"known":["You heard that iron brake seat up on the crown! First quiet minute my ears have had since the summer of year six."],"trouble":["Back off from the capstan, friend. One slip near a taut iron chain and you will go over the fairlead faster than a mud-anchor.","Put that away before I drop a forty-pound grease bucket on your toes."],"about":["The big spoked wheel does not slip a single inch on the chain. Whatever else is daft about this voyage, the ironwork is honest.","Once we pass the south buoy the chain starts hauling up mud, old boots, and whatever else fell off passing schooners. I keep a davit rigged aft for the worst of it."]},"people":"gral"},
  {"id":"beatrice","name":"Beatrice Plumb","sex":"f","age":48,"craft":"survey clerk","looks":"pinched steel spectacles, dark wool cape buttoned high, ink-stained cuffs beside a towering stack of leather ledgers and buckled suitcases","temper":"crisp","day":[[0,[-4.25,3.5,1.16],"logs passing buoys as new reefs"],[12,[-4.25,5.1,1.16],"updates the Tuesday signboard"]],"lines":{"hello":["Good afternoon! Please sign the visitor manifest before you touch a bollard. Beatrice Plumb, Chief Clerk of the Straight Shot.","If you just rowed out from shore, could you kindly tell me which side of the lake it was sitting on this morning? My ledger shows we passed twenty-one uncharted barrel reefs since breakfast.","My carpetbag has been packed and buckled since our second Tuesday out. I am not unpacking my good lace collar for a mere eleven-year delay."],"again":["Volume forty-two, page ninety, and still no customs wharf in sight. Still, the inkwork is spotless.","Do not mind the crossed-out Tuesdays on the signboard. Technically every week brings a fresh Tuesday, so the sign has never once been untruthful."],"evening":["I tally by lantern light until nine, then tie the inkwell down so the wave roll does not paint my cuffs blue."],"rain":["Oilcloth over the ledgers, always. Eleven years of identical water depths must not be lost to a squall."],"winter":["In January the ink freezes in the nib, so I log our progress in pencil. Mostly zeroes."],"known":["Ah, the holders of the Provisional Arrival Ticket! I have entered both your names in red ink under Premature Landfalls."],"trouble":["Kindly remove that weapon from my ledger desk! You are dripping grease on eleven years of provincial paperwork.","I will note your name in the Conduct Column in very small, very permanent ink."],"about":["Captain Calk insists the Commission pays per day underway until formal delivery of the mile-post. When I pointed out we have not seen a paymaster in a decade, he said the back pay will be magnificent.","Toby keeps polishing his brass trumpet down by the gangplank. Every time a loon calls, he lifts it to his lips thinking it is the harbour pilot."]},"people":"gral"},
  {"id":"stint","name":"Toby Stint","sex":"m","age":28,"craft":"lookout and trumpeter","looks":"bright red wool watch cap, brass ceremonial trumpet slung on a lanyard, standing perpetually ready beside a varnished gangplank that has never touched land","temper":"eager","day":[[0,[-4.3,-4.4,1.16],"polishes the arrival trumpet"],[12,[-4.3,-2.5,1.16],"coils the ceremonial bunting"]],"lines":{"hello":["Easy on the gangplank there, I just varnished the cleats! Toby Stint, lookout and ceremonial trumpeter. Signed on at seventeen for a two-day afternoon trip.","Eleven years I have kept this landing-plank coiled dry and this brass horn bright as a buttercup. The instant our bow kisses mud, I am blowing three verses of Hail the Channel.","Say, when you left the harbour this morning, did anybody happen to mention whether the brass band is still waiting on the pier?"],"again":["Thought I saw a steeple off the port bow an hour back. Turned out to be a cormorant sitting on buoy number nine.","You and a mate climb up to the crown and lock that brake-and-clutch for Captain Calk. Gives me an excuse to blow a practice fanfare!"],"evening":["Even at dusk I keep the bunting untangled. No telling when a harbour might sneak up on us in the dark."],"rain":["Brass tarnishes in lake rain faster than a rumour spreads in Callander. Hand me that dry rag if you see one."],"winter":["Last February I froze my lip to the mouthpiece on a false alarm. Turned out to be a snowdrift."],"known":["Did you hear my fanfare when the wheel locked still? Best high C I have blown since year three!"],"trouble":["Watch it with that! Dent my arrival trumpet and I will have to announce our landing on a copper mug.","Easy now! Nobody shoots up the welcoming committee before we have even arrived."],"about":["We only ever crawl at a slow walking pace, so skiffs and schooners slip past us all day long. Half of them wave, the other half throw us fresh onions for Maudie’s pot.","Sometimes a rower slips right down our middle canal under the turning wheel just to feel the spray off the iron links. Gives Gideon fits."]},"people":"gral"}
 ],
 finds:[
  {"id":"snag-boot","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Inspect the waterlogged logging boot on the snag-davit","text":"A size-fourteen hobnailed lumberman’s left boot packed tight with Nipissing silt. Inside sits a grumpy red crayfish clutching a silver thimble and a soggy slip reading: IF FOUND, KEEP THE BOOT, RETURN THE SOCK.","give":{"gold":3,"fish":1},"keep":"strider-left-boot"},
  {"id":"snag-teacup","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Lift the porcelain mustache cup off the davit hook","text":"A gilt-rimmed bone-china mustache cup from the saloon of the paddle-barge Northern Belle, somehow unbroken after twelve years in forty feet of mud. Painted across the porcelain lip guard: KEEP YOUR WHISKERS DRY, CAPTAIN.","give":{"gold":4},"keep":"strider-mustache-cup"},
  {"id":"snag-eyeglasses","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Untangle the cork-floated brass spectacles from the chain weed","text":"A pair of thick brass pince-nez spectacles lashed with waxed twine to a bright red cork fishing bobber that clearly failed to keep them afloat. Scratched on the temple: BEATRICE PLUMB, YEAR THREE. Beatrice insists she never wore lenses that thick.","give":{"gold":3,"ink":1}},
  {"id":"snag-lantern","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Salvage the verdigris schooner masthead lantern","text":"A heavy green-patinated copper masthead lamp hauled clean off a timber barge’s broken spar. The thick Fresnel lens is whole and the brass reservoir still holds two clean flasks of pale lamp oil.","give":{"oil":2,"gold":4}},
  {"id":"snag-grapnel","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Unhook the four-fluke forged iron grapnel","text":"A hand-forged four-fluke iron boat grapnel draped in river-moss with three fathoms of tarred hemp still knotted tight to its ring. Gideon remarks that it looks better than half the anchors in Callander.","give":{"bar":1,"wedge":1,"gold":3}},
  {"id":"snag-jug","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Claim the wax-sealed stoneware cider jug","text":"A two-gallon glazed stoneware demijohn sealed thick with beeswax and pine tar, chilled to cellar perfection in fourteen metres of cold lake water. The wax still carries the stamp of a Mattawa orchard.","give":{"spirit":2,"gold":3}},
  {"id":"snag-compass","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Examine the wrecked tug’s brass binnacle compass","text":"A gleaming brass gimbal ring and dry compass bowl pried off a winter-crushed towing galley, its card still swinging briskly north once you shake the mud clear. Captain Calk immediately offers three days of back pay for it, which Beatrice vetoes.","give":{"gold":7,"peg":2}},
  {"id":"snag-pike-lure","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Unwind the giant copper muskie spoon and pocket-watch","text":"A hand-hammered copper muskie spoon big as a shoe-horn, tangled together with a stopped silver pocket-watch whose crystal froze at quarter past Tuesday. Whatever snapped that line is still swimming out here.","give":{"gold":6,"fish":2}},
  {"id":"snag-anchor-tube","x":3.45,"z":5.35,"y":1.16,"reach":3.4,"label":"Open the weed-wrapped Commission copper dispatch tube","text":"A sealed copper tube stamped PROVINCIAL CHANNEL COMMISSION, ARCH NO. 4, wired to Brass Key No. 4. Inside is a greased confession from the original chain-layer, Ezra Hobb: \"South winch snapped a tooth before shore. Bolted the reversing dogs onto the deep-water spar buoy instead and hid the true shore-anchor shackle and eleven-year pay chest inside the hollow red channel-buoy piled ashore a kilometre due south at The Buoy Graveyard.\"","give":{"gold":5},"keep":"chain-strider-key","flag":"chain-strider-story","heard":"stop-buoy-graveyard"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"cedar-point-trappers",
 size:"camp",
 kind:"Trappers’ camp",
 on:"shore",
 name:"Cedar Point Trappers",
 x:-36280,
 z:-1530,
 yaw:3.14,
 r:16,
 text:"A bark-roofed lean-to tucked under white cedars on a West Arm point, ringed with mink stretchers, steel traps, and a birchbark canoe turned ribs-up above the tide line.",
 buildings:[
  {"id":"leanto","type":"leanto","x":0,"z":-5,"a":0,"name":"Trappers’ Lean-To","paint":6179125,"seed":71}
 ],
 props:[
  {"id":"stretchers","type":"hides","x":-6,"z":-2,"a":0.3},
  {"id":"canoe","type":"canoe","x":6,"z":8,"a":-0.4},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"trap","x":-7,"z":4,"a":0.2},
  {"type":"woodpile","x":7,"z":-4,"a":0.5},
  {"id":"trapcrates","type":"crates","x":4,"z":-2,"a":0.1},
  {"type":"lantern","x":-2,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"trapper-grease","x":-6,"z":-1,"y":0.4,"label":"Check the cedar stretching rack","text":"Tucked behind a weathered mink board sit a copper of waterproofing tallow and two fine pelts left to air.","give":{"grease":2,"pelt":2}}
 ],
 people:[
  {"id":"toussaint","name":"Toussaint Beaudoin","sex":"m","age":53,"craft":"winter trapper","looks":"smoked deerskin vest, scarred knuckles, quiet patient eyes","temper":"calm","day":[[6,"stretchers","scrapes pelts"],[10,"canoe","checks shore traps"],[13,"fire","boils tea"],[15,"stretchers","oils traps"],[19,"fire","mends moccasins"],[22,"leanto"]],"home":"leanto","trade":{"sells":{"pelt":4,"furs":2,"hide":3,"grease":3,"snare":2},"buys":{"ammo":4,"bannock":3,"tools":2}},"lines":{"hello":["Step around the greased mink boards, friend; spring sun turns fat rancid if it catches dust.","We work fifty miles of West Arm creek beds all winter, then dry our steel here before the blackflies wake.","A clean skin brings twice the coin at Amateewakea Depot, and no clerk can talk it down."],"again":["Got dry powder or fresh bannock? My nephew eats like a bear waking up in April.","Check the lee of that cedar point if you need shelter from a west squall."],"evening":["Best hour on the Arm is right after sunset when the beaver start slapping the reed beds."],"rain":["Cedar bark sheds a three-day rain better than half the shingled roofs in Veilwater."],"winter":["By January we are forty miles north on snowshoes, sleeping in snow trenches with pine boughs under us."],"known":["Good to see a steady face come down the cedar point. Sit by the coals if you want tea."],"trouble":["Somebody ran a gill-net right across my otter slide east of the narrows and tangled two good pups.","Rust gets into trap springs overnight in this lake damp unless you boil them in hemlock bark."],"about":["Gérard at Amateewakea Depot weighs furs honest, though he bargains like every penny comes out of his own teeth.","Do not go poking into the bush west of Shanty Bay; saw a nervous fellow hiding under a rowboat there last week."]},"people":"orc"},
  {"id":"emile","name":"Émile Beaudoin","sex":"m","age":21,"trade":"apprentice trapper","looks":"oversized wool cap, quick smile, birchbark whistle on a cord","temper":"eager","day":[[6,"canoe","checks sets"],[10,"trapcrates","oils traps"],[12,"trapcrates","eats bannock"],[15,"stretchers","scrapes hides"],[18,"fire","tells yarns"],[21,"leanto"]],"home":"leanto","lines":{"hello":["Uncle says a noisy trapper comes home to thin soup. I am still learning the quiet part.","That cedar canoe weighs forty-two pounds dry! I carried her across three portages without stopping once.","We saw a lynx track big as my palm on the frozen creek behind Boom Narrows in March."],"again":["Do you know if there is a dance at Chanter Reach Saturday? Uncle says I have not earned new boots yet.","Watch the shore rocks by the canoe; slimy green moss will put you flat on your back."],"evening":["I whittle cedar stretching boards by the fire while Uncle tells stories about the old Hudson’s Bay posts."],"rain":["Wet wood smokes right into your eyes no matter which side of the fire you sit on."],"winter":["My first winter on the line I froze both ear tips before Christmas. Never forgot my wool toque again."],"known":["Hey! Bring any news from the villages? Winter bush makes a man hungry for gossip."],"trouble":["A bold red fox stole my breakfast bannock clean out of the copper while I went down to dip water.","My snowshoe lacing rotted through in the wet thaw and needs fresh moosehide rawhide."],"about":["If you pass Chanter Reach, tell Odette at the ferry her cousin Émile still owes her two pickerel fillets.","We spotted strange brass survey discs nailed to granite ridges way up north beyond the burn."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"rust-seam-prospectors",
 size:"camp",
 kind:"Prospectors’ camp",
 on:"bush",
 name:"Rust-Seam Prospectors",
 x:-39892.17,
 z:-11190.92,
 yaw:-3.13523,
 r:16,
 text:"Two patched canvas tents pitched beside a rust-streaked granite ridge in the northwest burn country, cluttered with sample sacks, iron hammers, and a blackened bean kettle.",
 buildings:[
  {"id":"tent1","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Seppo’s Tent","paint":10259310,"seed":72},
  {"id":"tent2","type":"tent","x":5,"z":-3,"a":-0.3,"name":"Sample Tent","paint":9206624,"seed":73}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"id":"kettle","type":"kettle","x":2,"z":4,"a":0},
  {"id":"samples","type":"crates","x":-5,"z":4,"a":0.4},
  {"type":"stones","x":6,"z":4,"a":0},
  {"type":"woodpile","x":8,"z":-1,"a":0.2},
  {"id":"prospbench","type":"bench","x":-2,"z":5,"a":0.1},
  {"type":"lantern","x":0,"z":-1,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"rust-ore-sack","x":-6,"z":4,"y":0.5,"label":"Heft the split canvas ore sack","text":"Inside the double-stitched sack sit three heavy lumps of rust-coated nickel ore and a hand-forged wedge.","give":{"nickel":2,"wedge":1}}
 ],
 people:[
  {"id":"seppo","name":"Seppo Korhonen","sex":"m","age":41,"craft":"prospector","looks":"iron-grey beard, compass strapped to wrist, leather rock-pouch","temper":"stubborn","day":[[6,"fire","boils coffee"],[9,"samples","hammers outcrop"],[13,"kettle","eats beans"],[15,"samples","logs dips"],[19,"fire","reads compass"],[22,"tent1"]],"home":"tent1","trade":{"sells":{"nickel":2,"ore":5,"garnet":3,"wedge":2},"buys":{"food":4,"bannock":3,"tools":2,"oil":2}},"lines":{"hello":["Watch my dip-needle pull straight down! There is nickel-iron under this burnt ridge, sure as stone.","Three summers tramping black spruce swamps eating salt beans and reading rust stains on bare rock.","If Crown Shore sent you to buy our claim for twenty crowns and a handshake, walk straight back south."],"again":["Got spare wedges or flour? Hauling fifty pounds of ore back to the lake eats boots fast.","Every time we chip a promising gossan cap, the vein ducks under ten feet of muskeg."],"evening":["I lay the fresh rock chips around the fire at dusk so the orange flame catches the brassy sulphide glint."],"rain":["Rain washes the grey lichen dark and makes the red iron-cap shine from a hundred yards off."],"winter":["In February we drag our heavy bags out on toboggans before the crust goes rotten."],"known":["You stood square by working prospectors. Take a seat by our kettle anytime you cross the burn."],"trouble":["Trevor on Red-Rock tells folks we boil beans in our assay kettle. It is a fine cast-iron pot!","Claim jumpers from down the bay have been sniffing around the north ridges with fresh blaze-axes."],"about":["Pekka Salonen over on Red-Rock Island has the best assay furnace west of Sudbury, even if he guards his bearings like gold.","Follow the brass survey discs east-to-west across the high burn if you want to see where an old prospector hid his sample stash."]},"people":"dwarf"},
  {"id":"ilmari","name":"Ilmari Mäkinen","sex":"m","age":35,"trade":"prospector","looks":"red flannel shirt, soot-streaked forehead, chipped rock-pick","temper":"wry","day":[[6,"kettle","stirs oats"],[9,"samples","cracks boulders"],[13,"fire","eats"],[15,"samples","pans creek"],[19,"fire","plays harmonica"],[22,"tent1"]],"home":"tent1","lines":{"hello":["We call this Rust-Seam because everything turns orange: the granite, the creek, and our wool socks.","Seppo thinks we are inches from a mine; Graham thinks we are inches from cold beans. Both are right.","Hear singing off west in the bush? That is the fieldstone choir stage Finnish loggers stacked up."],"again":["Do not lean on the sample crates; Seppo has every chip numbered by pace and compass bearing.","I would trade two pounds of pretty pink garnet for a warm loaf of bread right now."],"evening":["When the blackflies drop at sundown I blow an old Finnish tune on my copper mouth-organ."],"rain":["Canvas tent leaks right over my left boot every storm, no matter how many times I move my bunk."],"winter":["Snow covers the rock ledges, which finally forces Seppo to stop chipping granite and cook a proper stew."],"known":["Good work out on West Bay! Honest men can sleep easier knowing those skiff thieves are gone."],"trouble":["A porcupine chewed halfway through my pick-handle last night just for the salt sweat on the hickory.","We are down to our last copper of lamp oil and ten miles from the nearest store."],"about":["Our countrymen clearing the wagon road test grade northwest of here built a real stone bread-oven in the middle of the bush.","Arthur MacAllister’s survey crew south of us keeps yelling that our iron seams pull their compasses five degrees off north."]},"people":"dwarf"},
  {"id":"graham","name":"Graham Reid","sex":"m","age":48,"trade":"camp cook & packer","looks":"greasy canvas apron, crooked pipe, thick forearms","temper":"practical","day":[[6,"samples","crushes quartz"],[10,"samples","pans dust"],[12,"prospbench","logs assays"],[15,"samples","labels bags"],[18,"fire","smokes"],[21,"tent2"]],"home":"tent2","lines":{"hello":["Beans at dawn, beans at noon, salt pork when we shoot a grouse. Still beats hauling ore underground.","A prospector’s boots wear out before his pick. I always carry leather patches and copper rivets.","Keep your pack off the damp moss unless you enjoy sleeping in a cold puddle."],"again":["If you see a black bear wandering past our bacon sack, bang the frying pan hard and yell in Scottish.","Still waiting on fresh salt and sugar from Amateewakea Depot."],"evening":["Nothing smells finer in burnt bush than birch smoke and bannock browning in a tilted skillet."],"rain":["I rig a tilted oilcloth over the kettle so the soup does not turn into thin dishwater."],"winter":["Frozen beans bounce off the plate like buckshot if you step three paces away from the coals."],"known":["Pull up a log, friend. There is hot coffee in the pot and real fatback in the pan tonight."],"trouble":["Ilmari dropped my only good copper ladle down a ten-foot prospect pit and swore the rock jumped up to grab it.","Blackflies up in this burn bite clean through a double-folded neckerchief."],"about":["If you need dry bread and good company, walk northwest to the wagon road navvies; those Italian boys bake loaves that make a grown man weep.","Never trust a rock that glitters yellow in creek mud; trust the dull heavy grey chunk that bends your shovel."]},"people":"dwarf"}
 ],
 race:"dwarf",
 roadside:true
},
{
 id:"chainmen-flycamp",
 size:"camp",
 kind:"Survey fly-camp",
 on:"bush",
 name:"Lost Chainmen’s Fly-Camp",
 x:-29558.22,
 z:6482.9,
 yaw:-1.40565,
 r:16,
 text:"A hastily pitched survey tent beside a mossy granite shelf south of Thornweir, surrounded by tangled brass measuring chains, red rag blazes, and damp field notebooks.",
 buildings:[
  {"id":"tent","type":"tent","x":0,"z":-4,"a":0,"name":"Fly-Camp Tent","paint":10326136,"seed":74}
 ],
 props:[
  {"id":"fire","type":"fire","x":0,"z":3,"a":0},
  {"id":"gear","type":"crates","x":-5,"z":0,"a":0.3},
  {"id":"chainbench","type":"bench","x":4,"z":2,"a":-0.2},
  {"type":"woodpile","x":6,"z":-3,"a":0.4},
  {"type":"lantern","x":-2,"z":2,"a":0},
  {"type":"stones","x":-6,"z":-5,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"survey-pegs","x":-5,"z":1,"y":0.5,"label":"Gather the dropped cedar line-pegs","text":"Beside a tangled steel tape sit a bundle of pointed cedar survey pegs and a spare bottle of waterproof ink.","give":{"peg":3,"ink":1}}
 ],
 people:[
  {"id":"percy","name":"Percy Halloway","sex":"m","age":23,"trade":"head chainman","looks":"muddy riding breeches, brass plumb-bob on belt, anxious brow","temper":"flustered","day":[[6,"gear","checks compass"],[9,"fire","reads notes"],[13,"fire","eats"],[15,"gear","coils chain"],[19,"fire","argues bearing"],[22,"tent"]],"home":"tent","lines":{"hello":["Hold on! Does that north ridge look familiar, or did we cross the exact same beaver swamp twice?","That pine looks familiar.","My needle swung twelve degrees west! Either the pole moved or we are standing on a mountain of iron."],"again":["That pine looks familiar.","I broke three pencil points trying to reconcile Tuesday’s chained footage with Wednesday’s swamp detour."],"evening":["We light a tall birch fire every night hoping somebody on the Thornweir road spots the smoke."],"rain":["All our red linen line-ribbons bled pink straight into my field ledger."],"winter":["If we are still lost in November I am marrying a beaver and living in a lodge."],"known":["Thank heavens you know these hills! Mr. MacAllister will skin us, but we will arrive before our boots rot."],"trouble":["Lost our brass tally-pin in an alder swamp two miles back and counted chains with pinecones.","Down to six stale oatcakes and half a copper of lukewarm tea."],"about":["Arthur MacAllister runs Base-Line Survey Depot way up northwest of the lake. Brilliant engineer, terrifying temper.","Alec swears he heard an ox-bell ringing in the granite hollow east of here last night, though there is not a farm for two miles."]},"people":"human"},
  {"id":"alec","name":"Alec MacPherson","sex":"m","age":27,"trade":"rear chainman","looks":"rolled shirt-sleeves, bush hat full of spruce needles, dry grin","temper":"dry","day":[[6,"gear","checks tape"],[10,"gear","drives pickets"],[12,"chainbench","eats pork"],[15,"gear","coils chain"],[18,"fire","rests"],[21,"tent"]],"home":"tent","lines":{"hello":["Percy says we are not lost, just misplaced from the meridian. Same thing when the bacon runs dry.","Told him circling a beaver pond clockwise is not due south. He had the compass, so I swung the axe.","Sit down if you want bitter tea. At least the moss here is dry enough to sit on."],"again":["Pass Meridian Depot, tell Nellie we did not drown; we just took the scenic bush route.","Caught a fat grouse with a thrown spruce knot this morning, so nobody starves tonight."],"evening":["Best part of being lost in the shield is nobody can hand you another hundred-foot chain to drag through alder brush."],"rain":["I cut cedar boughs three inches thick under the tent floor so Percy stops floating away in his sleep."],"winter":["Survey pay is fine until your brass chain freezes straight to your bare thumb."],"known":["Much obliged for the bearing north. I might even let Percy keep his compass till we hit the road."],"trouble":["My axe helve split right below the eye chopping dry tamarack for the fire.","Percy stepped in a hornets’ nest yesterday and sprinted two hundred yards still clutching his notebook."],"about":["There is a tall beaver dam reinforced with cut cedar poles east of us where walkers cross the creek dry-shod.","Bouchard’s farm lies two miles northeast along the Thornweir road if you want real bread and fresh milk."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"ochre-ledge-painters",
 size:"camp",
 kind:"Painters’ island camp",
 on:"island",
 name:"Ochre Ledge Painters",
 x:-33716,
 z:2322,
 yaw:0.39,
 r:15,
 text:"A high red-granite island shelf in West Arm where a Crown Shore landscape painter works beneath a rigged oilcloth lean-to while his canoe guide boils pickerel over birch coals.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-2,"z":-4,"a":0.1,"name":"Painters’ Tarp","paint":9076069,"seed":75}
 ],
 props:[
  {"id":"easel","type":"easel","x":4,"z":2,"a":-0.3},
  {"id":"canoe","type":"canoe","x":5,"z":12,"a":0.4},
  {"id":"fire","type":"fire","x":-4,"z":3,"a":0},
  {"type":"crates","x":-5,"z":-1,"a":0.2},
  {"type":"table","x":3,"z":5,"a":-0.2},
  {"type":"woodpile","x":-5,"z":6,"a":0.3},
  {"id":"paintbench","type":"bench","x":1,"z":4,"a":0},
  {"type":"lantern","x":2,"z":-1,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.6],
  [-4,3,4,2,1.4]
 ],
 finds:[
  {"id":"linseed-box","x":-5,"z":0,"y":0.5,"label":"Peek inside the varnished paintbox","text":"Between squeezed tubes of yellow ochre and Prussian blue lie a fresh bottle of lamp oil and fine ink.","give":{"oil":2,"ink":1}}
 ],
 people:[
  {"id":"arthur-v","name":"Arthur Vance","sex":"m","age":39,"trade":"landscape painter","looks":"paint-daubed linen smock, round wire spectacles, ochre on his thumb","temper":"absorptive","day":[[6,"easel","mixes ochre"],[9,"easel","paints pines"],[12,"easel","glazes sky"],[15,"paintbench","sketches shore"],[18,"fire","boils tea"],[21,"leanto"]],"home":"leanto","lines":{"hello":["Step clear of that jackpine! Ten minutes left before the cloud shadow kills the cobalt on the water.","Hold still a moment; the silhouette of a traveler against West Arm granite has splendid weight.","My canvas boards smell of pine smoke and fried whitefish now, which frankly improves the varnish."],"again":["Hold still a moment; the silhouette of a traveler against West Arm granite has splendid weight.","Félix thinks I am mad sitting still in blackflies, yet he keeps paddling me to better islands."],"evening":["I stay up late on this south ledge watching the moonlight cut silver across West Bay. Nothing passes on the water without my seeing it."],"rain":["A rain squall over wet granite is the finest subject in the realm, provided my oilcloth stays tied down."],"winter":["I take my oil sketches back to my King Street studio in November and paint big six-foot canvases from them while snow hits the skylight."],"known":["So the thieves really hid west of Red-Rock! Glad my late-night watching helped Mr. Salonen."],"trouble":["Wind tipped my wet oil sketch into the moss yesterday; now it has real lichen in the foreground.","Almost out of turpentine and clean linen rags."],"about":["Young Nigel over at Red-Rock Assay Landing waved at us from his rowboat wearing a stiff collar in this steaming July calm. Brave soul.","The timber-tug steam winch up at Boom Narrows would make a magnificent industrial study if the smoke ever cleared.","Crown Shore critics call shield rock grey. Look at this ledge at dawn: ochre, umber, violet in every crack!"]},"people":"elf"},
  {"id":"felix","name":"Félix Desrosiers","sex":"m","age":34,"trade":"canoe guide","looks":"red sash, sun-darkened forearms, amused half-smile","temper":"impatient","day":[[6,"fire","stokes kettle"],[9,"canoe","checks light"],[12,"paintbench","eats cheese"],[15,"easel","studies rock"],[18,"paintbench","cleans brushes"],[21,"leanto"]],"home":"leanto","lines":{"hello":["Watch your footing stepping off the water onto this ochre rock; wet lichen is slicker than tallow.","Watch your footing stepping off the water onto this ochre rock; wet lichen is slicker than tallow.","Mr. Vance pays fair, though once he leaned out sketching a loon and dunked all his blue paint."],"again":["Want fried pickerel? Caught two off the drop-off while Mr. Vance was arguing with a cloud.","We move camp south-southwest toward Chanter Reach once he finishes this red sunset study."],"evening":["Once the light dies Mr. Vance finally puts down his brushes and listens to me play cards by the lantern."],"rain":["I keep the canoe pulled high and tied to a cedar root before a west blow rolls up the Arm."],"winter":["Come freeze-up I drop Mr. Vance at the North Bay caravan and go back to guiding trappers on the French River."],"known":["Good job clearing those claim jumpers off the bay. Thieves in unlit skiffs give honest boatmen a bad name."],"trouble":["Blackflies chewed my ankles raw while I held the canoe dead still in a crosswind for his sketch.","Broke my spare ash paddle blade levering us off a hidden boulder in Big Cut."],"about":["My cousins Alcide and Gaston run freight canoes out of Shanty Bay south of here; nobody knows the French River rapids better.","If you paddle east past the narrows, shout toward the curved granite cliff at Echo Amphitheatre and hear yourself answer back twice.","Four crowns a day to paddle a man between crooked pines! Easy pay, if my legs did not fall asleep."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
},
{
 id:"stump-road-loggers",
 size:"camp",
 kind:"Logging camp",
 on:"road",
 name:"Stump-Road Cutters",
 x:-24546.2,
 z:-7066.04,
 yaw:-1.56435,
 r:18,
 text:"A timber-crew camp pitched in a dry clearing off the north bush road, with a heavy canvas sleeping tent, an ox team chewing hay beside a loaded runner-sledge, and stacked pine bolts.",
 buildings:[
  {"id":"bigtent","type":"bigtent","x":-4,"z":-4,"a":0.15,"name":"Cutters’ Tent","paint":9207655,"seed":76},
  {"id":"leanto","type":"leanto","x":7,"z":-3,"a":-0.3,"name":"Cook Fly","paint":6507833,"seed":77}
 ],
 props:[
  {"id":"sledge","type":"sledge","x":0,"z":5,"a":0.2},
  {"id":"fire","type":"fire","x":5,"z":3,"a":0},
  {"id":"woodpile","type":"woodpile","x":-8,"z":2,"a":0.4},
  {"id":"logsaw","type":"sawhorse","x":-6,"z":-9,"a":0.1},
  {"id":"logbarrels","type":"barrels","x":8,"z":1,"a":0},
  {"type":"trough","x":-5,"z":8,"a":0.1},
  {"type":"lantern","x":2,"z":1,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 beasts:[
  {"kind":"ox","x":-6,"z":6,"n":2}
 ],
 finds:[
  {"id":"loggers-wedges","x":-7,"z":2,"y":0.6,"label":"Check the notched pine butt-log","text":"Driven into a pitchy stump sit two forged felling wedges and a spare timber peg.","give":{"wedge":2,"peg":1}}
 ],
 people:[
  {"id":"big-dan","name":"“Big Dan” MacIntyre","sex":"m","age":46,"trade":"camp boss","looks":"broad wool suspenders, red beard, thick calloused fists","temper":"commanding","day":[[6,"sledge","checks runners"],[10,"sledge","yokes team"],[12,"sledge","loads pine"],[15,"woodpile","scales logs"],[18,"fire","smokes"],[21,"leanto"]],"home":"bigtent","lines":{"hello":["Watch the brindle ox’s hind legs if you like your knees. He kicks first and asks names second.","Finished the winter haul a week early; stopped here to grease runners before the spring drive.","Four hundred white-pine logs skidded out without one snapped chain. Not bad for five men."],"again":["Finished the winter haul a week early; stopped here to grease runners before the spring drive.","Watch the road north of here; frost heaves popped half the cedar corduroy clean out of the ditch."],"evening":["Once the oxen are watered and rubbed down, we sit around the spruce blaze and argue who cut the fattest pine."],"rain":["Wet clay turns this tote-road into axle-deep soup. Better to sit under canvas and grind axes."],"winter":["At twenty below you pour boiling water over the iced ruts at midnight so the sled runners glide like glass at dawn."],"known":["Heard you lent a steady hand down at Boom Narrows. Any friend of timber crews gets hot tea at my fire."],"trouble":["One of our sled runners cracked a beech shoe hitting a hidden granite knob above the mile-rock.","Company clerk shorted us half a keg of molasses and swore the ledger balanced."],"about":["Just south down this tote-road sits the painted Three-Way Mile-Rock. Somebody wrote “Nowhere 0 mi” at the bottom and nobody ever painted it out.","Oskari here swings an axe faster than two ordinary men, and he does not waste six words a day doing it."]},"people":"orc"},
  {"id":"eugene","name":"Eugène Lépine","sex":"m","age":32,"trade":"ox teamster","looks":"braided leather goad, sheepskin vest, easy whistling grin","temper":"easygoing","day":[[6,"logsaw","files crosscut"],[10,"logsaw","sets teeth"],[12,"logsaw","sharpens axe"],[15,"sledge","chains load"],[18,"fire","plays cards"],[21,"leanto"]],"home":"bigtent","lines":{"hello":["These red oxen pull truer than steam, long as you speak French and feed them turnip peels Sunday.","Horses panic when logs jam on a hill; an ox just leans into the yoke and waits for the chain.","Step up if you want a mug of spruce tea. Sammy boiled it strong enough to tan cowhide."],"again":["Horses panic when logs jam on a hill; an ox just leans into the yoke and waits for the chain.","My off-ox Barnabé likes his ears scratched right behind the brass horn-knobs."],"evening":["After dark I sing the old Crown Shore Valley shanty ballads while the oxen chew their cud behind the tent."],"rain":["I throw oiled canvas over the ox yokes in rain so wet wood does not gall their necks come morning."],"winter":["You see steam rising ten feet off an ox team’s backs on a crisp January morning. Finest sight in the woods."],"known":["Safe road, friend. Pass a stray red ox near Veilwater, tell him Barnabé sends regards."],"trouble":["Need two yards of stout hemp rope to replace a frayed trace-line before we pull out.","Young Sammy tried to yoke the off-ox backwards yesterday and nearly got launched into the woodpile."],"about":["Down the Veilwater-Thornweir road some poor farmer’s ox bolted last month and left a trail of chewed wood and spilled cider all the way into the bush.","If you need dry split birch charcoal, there is an old burner’s ring a mile north up this tote-road.","Keep your boots dry; the mud hollow south of here eats leather overshoes whole."]},"people":"orc"},
  {"id":"oskari","name":"Oskari Virtanen","sex":"m","age":38,"trade":"feller","looks":"double-bit axe gleaming like silver, shaved chin, calm stare","temper":"taciturn","day":[[6,"woodpile","bucks birch"],[10,"woodpile","splits stovewood"],[12,"woodpile","stacks cords"],[15,"logsaw","cuts skids"],[18,"fire","whittles"],[21,"leanto"]],"home":"bigtent","lines":{"hello":["Sharp axe saves the back. Dull axe makes a loud man.","Pine on this ridge grew straight and tight-ringed. Good mast timber.","Sit. Warm yourself."],"again":["Do not touch the edge of that double-bit. Just honed her on oilstone.","Good birch firewood here. Burns hot, little smoke."],"evening":["Firewood stacked, blade oiled. Good day."],"rain":["Rain dulls the grindstone less than dry grit does."],"winter":["Frozen spruce rings like iron when the bit bites clean."],"known":["You work steady. Good."],"trouble":["Knotty hemlock cracked my spare hickory handle.","Too many city clerks measuring trees they never felled."],"about":["My cousin Mikko works the smithy at Boom Narrows. Fine ironwork.","Old hemlock-bark peelers camp west of here in the timber; smell the tannin on a west breeze."]},"people":"orc"},
  {"id":"pat","name":"Pat Corrigan","sex":"m","age":29,"trade":"swamper","looks":"patched corduroy trousers, grin missing one side tooth, battered cap","temper":"jovial","day":[[6,"logbarrels","checks pork"],[10,"logbarrels","sorts tack"],[12,"logbarrels","mends traces"],[15,"woodpile","piles brush"],[18,"fire","sings"],[21,"leanto"]],"home":"bigtent","lines":{"hello":["Swampers clear every stub and boulder off the skidway so the teamster takes all the glory!","Watch your step by the cook-fly; kick dirt in Sammy’s buried bean pot and he turns murderous.","Raced a birch log down the north slope in February and beat it by three yards. Only lost one boot-heel."],"again":["Watch your step by the cook-fly; kick dirt in Sammy’s buried bean pot and he turns murderous.","Oskari spoke nine whole words at breakfast today; we figured it must be his birthday."],"evening":["I keep the evening yarn going till Big Dan throws a pine knot at my shins and tells us to turn in."],"rain":["Nothing wets a man faster than brushing wet spruce boughs with your shoulders all morning."],"winter":["My wool mitts froze into two solid lobster claws after a January thaw. Had to thaw them over Sammy’s stove."],"known":["Pull up a stump! Any bushman who knows these back roads is welcome at the Cutters’ fire."],"trouble":["Snapped two links off our best skidding chain hauling out a forty-inch butt log.","Mice ate straight through my Sunday socks inside the big tent."],"about":["There is a fine cedar shaving-horse left standing half a mile up the tote-road where old fence-makers used to split rails.","Down south past Veilwater sits Granite Bench; those quarrymen swing heavier hammers than we do, God bless them."]},"people":"orc"},
  {"id":"sammy","name":"Sammy Tremblay","sex":"m","age":17,"craft":"cookee","looks":"flour-dusted apron, horn bugle at hip, bright energetic eyes","temper":"lively","day":[[5,"fire","boils beans"],[9,"fire","bakes biscuits"],[12,"fire","dishes stew"],[15,"logbarrels","slices salt pork"],[18,"fire","brews tea"],[21,"leanto"]],"home":"leanto","trade":{"sells":{"bannock":4,"peasoup":3,"sprucebeer":2},"buys":{"meat":4,"berries":4,"wood":4}},"lines":{"hello":["I feed five shantymen over an open birch pit and have not scorched the pea soup since Tuesday.","I feed five shantymen over an open birch pit and have not scorched the pea soup since Tuesday.","When I save forty crowns I am buying a proper sheet-iron stove and opening a cook-shack on the river."],"again":["Fresh split-pea soup with salt pork bubbling in the kettle right now if you are hungry!","Do not let Pat tell you I put sawdust in the gingerbread. That was ginger root!"],"evening":["Once the copper plates are scoured with sand and ash, I finally get ten minutes to sit down and eat my own supper."],"rain":["Trying to bake raised biscuits under a canvas fly in a gale teaches a boy fast footwork."],"winter":["In January the molasses barrel turns thick as tar and you have to slice it with a butter knife."],"known":["Here, friend, take the crisp corner piece off the bannock pan!"],"trouble":["A bold raccoon figured out how to lift the stone off my dried-apple bucket last night.","Running low on fresh venison or grouse; the crew is starting to glare at the salt-pork barrel."],"about":["Old Pierre’s farm down the Thornweir road makes the best maple sugar west of Veilwater.","Sometimes a peddler’s copper cart rattles past the south junction selling brass ladles and cinnamon drops.","Hands off the pots till the horn blows! Oh, a traveler? Then you are welcome to buy hot bannock."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"ballast-navvies",
 size:"camp",
 kind:"Wagon road navvy camp",
 on:"bush",
 name:"Stone Road Gang",
 x:-41361.2,
 z:-12488.42,
 yaw:-0.00778,
 r:18,
 text:"A tidy wagon road-grade camp high in the far northwest bush where Italian and Finnish navvies clear rock cuts and bake crusty loaves in a dome-shaped fieldstone oven.",
 buildings:[
  {"id":"tent1","type":"tent","x":-5,"z":-4,"a":0.2,"name":"Pietro’s Tent","paint":9732968,"seed":78},
  {"id":"tent2","type":"tent","x":6,"z":-4,"a":-0.25,"name":"Mikkel’s Tent","paint":8878691,"seed":79}
 ],
 props:[
  {"id":"oven","type":"stones","x":0,"z":4,"a":0},
  {"id":"fire","type":"fire","x":1,"z":3,"a":0},
  {"id":"cart","type":"cart","x":-7,"z":4,"a":0.5},
  {"type":"sawhorse","x":-5,"z":7,"a":0.3},
  {"type":"barrels","x":-8,"z":1,"a":0.2},
  {"id":"navvycrates","type":"crates","x":6,"z":3,"a":-0.2},
  {"id":"woodpile","type":"woodpile","x":8,"z":-1,"a":0.3},
  {"id":"navvybench","type":"bench","x":-2,"z":1,"a":0},
  {"type":"lantern","x":0,"z":-2,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"navvy-bread-tin","x":2,"z":4,"y":0.5,"label":"Open the warm copper beside the stone oven","text":"Wrapped in a clean cotton cloth sit two crusty hearth loaves and a spare iron wedge.","give":{"bannock":2,"wedge":1}}
 ],
 people:[
  {"id":"pietro","name":"Pietro Bellini","sex":"m","age":36,"craft":"stone-oven baker & navvy","looks":"flour on dark moustache, corduroy cap, warm lively hands","temper":"warm","day":[[5,"oven","fires stone dome"],[9,"oven","bakes loaves"],[12,"oven","pulls crusty bread"],[15,"navvycrates","checks flour"],[18,"fire","shares wine"],[21,"tent1"]],"home":"tent1","trade":{"sells":{"bannock":5,"stew":3,"oil":2},"buys":{"grain":5,"meat":4,"berries":3}},"lines":{"hello":["Don’t lean on the powder keg.","Enzo and Mikkel argue blasting all day, then go dead silent when I pull fresh loaves from the ash.","Sit by the hearth, friend. Anyone who walks this far into the northwest bush deserves warm bread."],"again":["Enzo and Mikkel argue blasting all day, then go dead silent when I pull fresh loaves from the ash.","Bring flour or grain anytime and I will trade you hot bread straight off the paddle."],"evening":["We rake out the birch coals at dusk and roast salt beef and wild onions inside the warm stone mouth."],"rain":["Good clay chinking keeps the oven dry inside even in a cloudburst. Better roof than our tents!"],"winter":["In snow you cannot dig ballast, so we pile dry birch four cords high and bake for every trapper who passes on snowshoes."],"known":["Welcome back, friend! Wait two minutes and the second batch comes out golden brown."],"trouble":["That granite knob on the north stake-line ate four steel drill points before we cracked a yard of grade.","Our freight wagon from Sudbury got stuck in the spring thaw and left us short on lamp oil."],"about":["Seppo’s Finnish prospectors camp two miles southeast of here; they smell our bread on a northwest wind and come running with nickel ore to trade.","Way down south at Finnish Choir Stage our friends stacked fieldstones so their singing carries across the spruce hollow.","Smell that? Real wheat crust baked on hot granite stone, forty miles from the nearest draft team!"]},"people":"human"},
  {"id":"enzo","name":"Enzo Conti","sex":"m","age":25,"trade":"drill runner","looks":"dusty wool scarf, sledgehammer over shoulder, bright dark eyes","temper":"boisterous","day":[[6,"cart","loads ballast"],[9,"cart","shovels stone"],[12,"cart","oils axle"],[15,"oven","stacks wood"],[18,"navvybench","sings"],[21,"tent1"]],"home":"tent1","lines":{"hello":["Pietro says my singing scares the moose away. Good! More blueberries for us!","Pietro says my singing scares the moose away. Good! More blueberries for us!","You ever swing an eight-pound hammer all morning on hard pink gneiss? Builds arms like oak stumps."],"again":["Watch the wheel-barrow by the cart; I cracked the left spoke hauling wet trap-rock.","Tell me the truth: is Pietro’s stone-oven bread better than anything in Veilwater? Of course it is!"],"evening":["After supper we play scopa on an upturned dynamite crate by lantern light."],"rain":["Wet rock makes the drill steel stick in the bore-hole. Nasty work."],"winter":["When frost locks the ground solid we pack our drills and head south to the coach yard until April."],"known":["Ah, our road-friend returns! Pull up a crate and share our wine-water and bread!"],"trouble":["I tore the sole clean off my left hobnail boot kicking a jammed crowbar loose.","Blackflies up here must be cousins to the hornets back in Calabria."],"about":["Mikkel hardly talks while working, yet he spots a natural rock seam ten seconds before anyone else lifts a sledge.","If you head south toward the lake, Amateewakea Depot has dry boats and strong rope.","Boom goes the powder, clink goes the bar, and one more foot of granite yields to the wagon road!"]},"people":"human"},
  {"id":"mikkel","name":"Mikkel Laine","sex":"m","age":42,"trade":"rock blaster","looks":"heavy canvas mittens, neat iron-grey hair, steady squinting eyes","temper":"measured","day":[[6,"navvycrates","sorts drills"],[9,"navvycrates","checks powder"],[12,"navvycrates","sharpens picks"],[15,"cart","levels grade"],[18,"fire","smokes"],[21,"tent2"]],"home":"tent2","lines":{"hello":["Keep open flames clear of the green crate by the cart; that holds dry fuse and blasting caps.","Granite has grain like wood, if you take two minutes to read it instead of beating it blind.","Pietro feeds us better than any wagon road contractor in the realm. That is why we stay out here in the flies."],"again":["Test grade runs smooth along the high ridge once you dodge the two muskeg sinks.","Bring spare wedges or steel bars if you pass through again; rock eats iron fast."],"evening":["I sit back from the fire and listen to Enzo and Jussi trade songs in two languages nobody else understands."],"rain":["Damp powder misfires. On wet days we dress stone for drainage culverts instead."],"winter":["Cold steel snaps brittle at twenty below unless you warm the bits by the coals first."],"known":["Good traveling to you. Stay on the high ridges heading south; the low flats are soft."],"trouble":["We found a rusted survey stake half a mile west that disagrees with the contractor’s blue map by forty yards.","Need fresh beeswax to waterproof our fuse ends in this damp weather."],"about":["Down southwest on the ridge lies the stone stage our countrymen built for Sunday choir practice. Fine echo off the rock wall.","The prospectors at Rust-Seam Camp are good neighbours; we trade bread for dry kindling and gossip."]},"people":"human"},
  {"id":"jussi","name":"Jussi Koskinen","sex":"m","age":28,"trade":"grade clearer","looks":"broad shoulders, rolled flannel sleeves, quick friendly grin","temper":"cheerful","day":[[6,"fire","boils coffee"],[9,"navvybench","fits handles"],[12,"navvybench","eats bread"],[15,"navvybench","hones wedges"],[18,"fire","whittles"],[21,"tent2"]],"home":"tent2","lines":{"hello":["Knead it until it sings.","I taught Pietro three Finnish words; he taught me to knead dough without gluing my elbows. Fair trade!","Watch the burnt jackpine snags north of camp; wind brings them down without warning."],"again":["I taught Pietro three Finnish words; he taught me to knead dough without gluing my elbows. Fair trade!","Ever hear a four-man choir sing in a spruce clearing? Come back Sunday afternoon and you will."],"evening":["Pietro’s stone oven keeps the whole clearing warm long after sunset."],"rain":["Wet clay sticks ten pounds to every boot heel while you haul brush."],"winter":["Skiing across these frozen ridges in January beats slogging through June blackflies any day."],"known":["Good to see a friendly face up on the grade! Take a warm crust for the trail."],"trouble":["My grub-hoe handle snapped clean on an old white-pine taproot thick as my thigh.","Wolves circled the far edge of the burn last night howling at Pietro’s roasting pork."],"about":["There is a fine blueberry barren down the burnt ridge south of us; come August you can scoop berries by the hatful.","Base-Line Survey Depot sits a long walk southeast if you need fresh charts or compass work.","We cut forty straight tamarack ties this week just waiting for the wagon road steel to arrive."]},"people":"human"}
 ],
 race:"human",
 roadside:true
},
{
 id:"pickerel-shoal-camp",
 size:"camp",
 kind:"Fishing island camp",
 on:"island",
 name:"Pickerel Shoal Camp",
 x:-26315,
 z:1886,
 yaw:3.53,
 r:16,
 text:"A breezy West Bay fishing island lined with cedar net-reels, salted fish barrels, and tarred rowboats pulled up on pale granite slabs.",
 buildings:[
  {"id":"leanto","type":"leanto","x":-3,"z":-4,"a":0.1,"name":"Salting Shelter","paint":7035977,"seed":80},
  {"id":"tent","type":"tent","x":5,"z":-4,"a":-0.25,"name":"Fishers’ Tent","paint":9208173,"seed":81}
 ],
 props:[
  {"id":"nets","type":"nets","x":-6,"z":4,"a":0.65},
  {"id":"rack","type":"fishrack","x":5,"z":3,"a":-0.2},
  {"id":"boat","type":"rowboat","x":0,"z":11,"a":0.15},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"barrels","x":-4,"z":1,"a":0},
  {"type":"crates","x":4,"z":0,"a":0.2},
  {"type":"bench","x":-4,"z":7,"a":0.2},
  {"type":"crates","x":4,"z":7,"a":-0.25},
  {"type":"lantern","x":1,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"pickerel-keg","x":-4,"z":2,"y":0.6,"label":"Lift the loose lid on the brine keg","text":"Packed cleanly on birch bark inside lie two smoked whitefish fillets and a fresh coil of fishing twine.","give":{"whitefish":2,"fish":2}}
 ],
 people:[
  {"id":"angus","name":"Angus MacLeod","sex":"m","age":52,"craft":"net captain","looks":"tarred oilskin trousers, silver beard, weathered salt-squint","temper":"crusty","day":[[5,"boat","lifts gillnets"],[9,"nets","picks pickerel"],[12,"nets","mends corks"],[15,"boat","bails skiff"],[18,"fire","fries fish"],[21,"leanto"]],"home":"tent","trade":{"sells":{"whitefish":4,"fish":6,"spitfish":3,"chowder":2},"buys":{"wood":4,"bannock":3,"oil":3,"cloth":2}},"lines":{"hello":["Mind the drying gill-nets; a boot spur tears thirty minutes of honest knotting in half a second.","Best pickerel and sturgeon shoal on the west side of Lake Nipissing lies forty fathoms off our lee rocks.","We salt whitefish in hardwood barrels and ship them straight to Thornweir before the ice-house runs warm."],"again":["Want fresh lake whitefish or a bowl of hot chowder? Caught off the shoal at sunrise.","West wind chops nasty between here and Red-Rock; wait for sunset calm if you paddle light."],"evening":["I sit by the net-reel at sunset tying lead sinkers while the gulls fight over fish heads on the flat rock."],"rain":["Fish do not care a fig about rain, and neither does good linseed oilskin."],"winter":["We haul our shanty sled out across the frozen bay and set nets right under three feet of blue ice."],"known":["Good work driving off those unlit skiff rats west of Red-Rock. They cut two of my buoy lines last week too."],"trouble":["Sturgeon six feet long rolled straight through my best linen gill-net at dawn and took forty meshes with him.","Running low on dry white-oak barrel hoops since the cooper at Veilwater raised his price."],"about":["Rory MacDougall over on Red-Rock Island trades us salt pork for smoked sturgeon every Friday.","The ice-cutters over on the inner shore north of here store winter blocks we buy in July to keep our fish firm."]},"people":"gral"},
  {"id":"rejean","name":"Réjean Gagné","sex":"m","age":30,"trade":"boatman & salter","looks":"rolled wool sleeves, broad wooden salting scoop, lively eyes","temper":"brisk","day":[[6,"rack","fillets catch"],[9,"rack","salts fish"],[12,"rack","tends smoke"],[15,"nets","knots twine"],[18,"rack","packs crates"],[21,"leanto"]],"home":"tent","lines":{"hello":["Salt first, split flat, pack tight, head the cask before noon! Keeps whitefish sweet all summer, c’est pas sorcier!","Never buy fish off a fellow who hides his barrels in the sun, câlisse! Ours sit under cedar shade and wet burlap.","Pulled a forty-pound sturgeon off the south drop-off Tuesday; took both of us and an oar to boat him, tabarnac!"],"again":["Watch the smoking rack unless you want alder smoke in your coat till Christmas! Even my cousin’s leaky boat smells better!","Got fresh bannock or maple sugar? Eating fish chowder all week makes a man dream of pie, ostie."],"evening":["Me, I saw a quick reel on my copper fiddle after supper while Boyd argues with the loons."],"rain":["Rain chases the blackflies off the fish rack, merci! Only mercy a wet sky brings out here."],"winter":["Ice fishing pays double when it makes cold, though your knuckles split hauling wet twine at ten below, crisse!"],"known":["Glad to see a straight shooter stepping ashore. Grab a smoked whitefish for the boat!"],"trouble":["A bold mink swam out from shore and stole three dressed pickerel right off my plank, ostie de voleur!","One of our tarred skiffs sprung a garboard seam bumping a sunken timber crib south-southwest of here, tabarnac!"],"about":["Look south-southwest across the water toward Submerged Crib Isle; old boom-men built a timber pier there twenty years ago and the ice pushed half of it under.","You can hear the quarry bells from Granite Bench carrying right across the water on a still foggy morning."]},"people":"gral"},
  {"id":"boyd","name":"Boyd Henderson","sex":"m","age":22,"trade":"net mender","looks":"bone netting shuttle behind ear, freckles, torn straw hat","temper":"chatty","day":[[6,"fire","brews tea"],[9,"boat","scales boat"],[12,"fire","cooks chowder"],[15,"rack","turns fillets"],[18,"boat","checks mooring"],[21,"tent"]],"home":"leanto","lines":{"hello":["Watch a bone shuttle fly once your fingers learn the knot! Half a mile of net mended by supper.","Angus says if I drop one more cork float overboard he is tying me to the anchor stone as a channel buoy.","See that osprey nest across the channel? That bird fishes better than all three of us combined."],"again":["Angus says if I drop one more cork float overboard he is tying me to the anchor stone as a channel buoy.","Do not sit on the tarred float bucket; Réjean sat on it Sunday and left half his trousers behind."],"evening":["I keep the birch smudge burning low so the mosquitoes stay out on the water where they belong."],"rain":["Mending dry nets under the cedar lean-to while rain hammers the lake keeps a man dry and cheery."],"winter":["Last January I hooked a twelve-pound lake trout through an eight-inch ice hole and nearly lost my mittens pulling him out."],"known":["Hey! Heard you sorted out those claim jumpers for Pekka Salonen! Good riddance to them."],"trouble":["Out of clean linen repair twine; had to unravel an old flour sack to patch the trap-net pocket.","My rowlock pin dropped straight through ten feet of clear water onto a granite ledge just out of arm’s reach."],"about":["If you sail east past Heron Shelf you will hit the Thornweir road landings in no time.","Nigel over on Red-Rock Island tried rowing our flat-bottomed skiff once and spun in circles for twenty minutes shouting about rudder trim."]},"people":"gral"}
 ],
 race:"gral",
 roadside:true
},
{
 id:"wagon-family-camp",
 size:"camp",
 kind:"Homesteader wagon camp",
 on:"road",
 name:"McBride’s Wagon Camp",
 x:-24425.5,
 z:-1050.84,
 yaw:1.5708,
 r:16,
 text:"A homesteading family’s canvas-covered wagon jacked up on cedar blocks beside the west tote-road, with a cracked rear wheel rim, two grazing horses, and a tidy cooking fire.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.15,"name":"Family Tent","paint":10260344,"seed":82},
  {"id":"leanto","type":"leanto","x":5,"z":-4,"a":-0.25,"name":"Wagon Fly","paint":8219474,"seed":83}
 ],
 props:[
  {"id":"wagon","type":"cart","x":0,"z":3,"a":0.25},
  {"id":"fire","type":"fire","x":-5,"z":3,"a":0},
  {"id":"campcrates","type":"crates","x":5,"z":2,"a":-0.1},
  {"id":"campbarrels","type":"barrels","x":6,"z":-1,"a":0},
  {"type":"trough","x":-9,"z":8,"a":0.2},
  {"type":"woodpile","x":-7,"z":-1,"a":0.4},
  {"type":"lantern","x":1,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 beasts:[
  {"kind":"horse","x":-9,"z":7,"n":2},
  {"kind":"dog","x":2,"z":4,"n":1}
 ],
 people:[
  {"id":"thomas","name":"Thomas McBride","sex":"m","age":38,"trade":"homesteader","looks":"rolled gingham shirt, spoke-shave in hand, tired determined eyes","temper":"steadfast","day":[[6,"wagon","checks spokes"],[9,"wagon","jacks axle"],[12,"wagon","fits iron tire"],[15,"campbarrels","greases hub"],[18,"fire","rests"],[21,"leanto"]],"home":"tent","lines":{"hello":["Mind the propped axle. Hit a frost-heaved rock east of here and split our rear wheel felloe clean through.","Got spare wood or stout pegs? Give me sound timber and I will dress a new felloe arc in an hour.","Our two mares are calm as sheep, long as Toby keeps them out of the wild clover."],"again":["Got spare wood or stout pegs? Give me sound timber and I will dress a new felloe arc in an hour.","Marta says if we sit by this road one more day she is planting turnips in the wheel ruts."],"evening":["Once the children are tucked under the quilts I smoke a pipe by the wagon tongue and listen to the frogs down in the creek."],"rain":["Wet clay turns every rut into a trap, so mending the wheel right here on high ground is the smart play."],"winter":["God willing, we will have tight cedar walls and a stone chimney built on our Lantern lot long before first snow."],"known":["You saved our whole move, friend! That wheel rolls truer now than the day it left Renfrew."],"trouble":["Split two oak wheel felloes and sheared the pegs on a frost-heaved rock east along the road.","Only brought one spare wheel-wright auger and the tip chipped on a hidden nail."],"about":["Folks coming up from Veilwater say there is a half-finished church down the road called St. Roch’s Folly with walls twice as wide as its congregation.","Just west of us sits a big boulder somebody painted like a pocket watch stuck at quarter past four. Made the children laugh all morning."]},"people":"human"},
  {"id":"marta","name":"Marta McBride","sex":"f","age":35,"craft":"homesteader","days":[70,61],"looks":"blue calico apron, braided brown hair, calm resourceful gaze","temper":"warm","day":[[6,"fire","boils oats"],[9,"fire","mends linen"],[12,"fire","stirs stew"],[15,"campcrates","packs jars"],[18,"fire","serves supper"],[21,"tent"]],"home":"tent","trade":{"sells":{"bannock":3,"salve":2,"oatcakes":3},"buys":{"wood":4,"peg":3,"berries":4}},"lines":{"hello":["Warm yourself by the kettle. Being stuck on the road is no excuse to forget good hospitality.","Between my iron stove, seed potatoes, and Clara’s flower jars, this wagon weighs half a mountain.","Thomas hates asking anyone for a hand, though he cannot conjure seasoned oak and pegs out of spruce scrub."],"again":["Try a warm oatcake off the griddle; they travel better than bread in a saddlebag.","Keep an eye on our spotted hound Shep if you open your pack; he has a nose for smoked bacon."],"evening":["I hear the children’s spelling lessons by lantern light so the road does not turn them completely wild."],"rain":["Two layers of waxed canvas keep the bedding dry, even if the smoke blows sideways under the fly."],"winter":["We packed twelve jars of raspberry jam and six quilts specifically for our first northern winter."],"known":["Bless your good hands! Thomas is already hitching the traces. Take this salve and bannock for the road."],"trouble":["Broken wheel means we burned through four days of flour sitting still beside the ditch.","Toby went hunting the painted pocket-watch boulder and returned coated head to toe in pine pitch."],"about":["If you pass Veilwater, tell the storekeeper Mrs. McBride will be back in autumn to trade butter for coal oil.","A kind peddler stopped by yesterday morning and gave Clara a shiny copper whistle just to stop her fretting over the wagon."]},"people":"human"},
  {"id":"clara","name":"Clara McBride","sex":"f","age":11,"trade":"homesteader’s daughter","looks":"straw bonnet, copper whistle on a ribbon, curious bright eyes","temper":"bright","day":[[7,"campcrates","sorts books"],[10,"campcrates","sketches pines"],[12,"campcrates","studies map"],[15,"campbarrels","waters team"],[18,"fire","reads aloud"],[21,"tent"]],"home":"tent","lines":{"hello":["See that boulder painted like a pocket watch? Papa says loggers painted it so nobody works past 4:15.","See that boulder painted like a pocket watch? Papa says loggers painted it so nobody works past 4:15.","Pressing wild bunchberry leaves in my schoolbook to remember every camp from Renfrew to Lantern."],"again":["Are you going to help Papa fix our wagon wheel? Once it rolls again I get to ride up high on the seat box!","Toby says a red squirrel lives in a miniature log cabin down the Thornweir road. I want to see it!"],"evening":["At sunset the whippoorwills start calling right behind our tent and count all the way to fifty without breathing."],"rain":["Rain sounds like a hundred copper spoons tapping on our canvas wagon tilt."],"winter":["Mama promised when we finish our new cabin I get my own shelf by the loft window."],"known":["Hooray! The wheel spins smooth without wobbling once! Thank you, thank you!"],"trouble":["My arithmetic slate cracked in half when the wagon dropped into that frost rut.","Toby hid my ribbon inside the oats barrel and the mare nearly ate it."],"about":["Down at St. Roch’s Folly a nice lady named Eugénie let me peek through the big stone doorway while her husband argued about bells.","There is a cold spring piped into a hollow cedar trough further west where our horses drank three buckets dry.","A copper-peddler gave me a real whistle! Blow it twice and our dog Shep sits right up and begs!"]},"people":"human"},
  {"id":"toby","name":"Toby McBride","sex":"m","age":8,"trade":"homesteader’s son","looks":"knickerbockers patched at both knees, slingshot in pocket, huge grin","temper":"mischievous","day":[[7,"campbarrels","feeds mares"],[10,"campbarrels","gathers kindling"],[12,"campbarrels","plays with pup"],[15,"wagon","hands wedges"],[18,"fire","roasts apples"],[21,"leanto"]],"home":"tent","lines":{"hello":["Bet I can skip a stone six times! Well, once we hit water. Right now I am pelting that stump.","Our hound Shep chased a fat woodchuck under the wagon axle and got mud all over Papa’s good saw!","Have you ever seen a bear? Papa says if I wander off into the cedar bush a bear will trade me for two turnips."],"again":["Our hound Shep chased a fat woodchuck under the wagon axle and got mud all over Papa’s good saw!","When the wheel is fixed I get to walk beside the off-mare and yell gee and haw!"],"evening":["I catch fireflies in a jam jar after supper, then Mama makes me let them all go before bedtime."],"rain":["I like puddles! Mama does not like my boots after puddles."],"winter":["Going to build a snow fort taller than the wagon as soon as we reach our new farm!"],"known":["We are rolling again! Thanks, mister! Wait till you see our horses trot!"],"trouble":["Dropped my lucky striped agate down a chipmunk hole behind the woodpile.","Clara will not let me blow her shiny copper whistle even once!"],"about":["Some teamster told me there is a tall stump west of here with pike-fish notches nine feet up in the air!","The copper-peddler’s cart rattled like forty cowbells when he drove past our camp.","Watch Shep! If you hold up an oatcake he dances on his back legs like a fair dog!"]},"people":"human"}
 ],
 jobs:[
  {"id":"wagon-family-camp.broken-felloe","giver":"thomas","title":"The Broken Wheel Felloe","kind":"build","offer":"Hit a buried granite frost-knob on the tote-road and split our rear wagon wheel clean through the felloe. Bring me three pieces of seasoned wood and two stout pegs and help me set the rim tight so my family can roll on to Lantern.","ask":"Mend the McBrides’ broken wagon wheel","steps":[{"do":"mend","at":"wagon-family-camp","x":0,"z":3,"good":{"wood":3,"peg":2},"label":"Fit the new felloe and drive the pegs","text":"You brace the wagon axle, fit the shaped oak arc onto the spokes, and drive the cedar locking pegs flush while Thomas tightens the iron tire.","log":"Mended the McBride family’s broken wagon wheel."}],"reward":{"gold":18,"bannock":2,"salve":1},"after":"The McBrides’ rear wheel spins true again, and Thomas is hitching the mares for Lantern."}
 ],
 race:"human",
 roadside:true
},
{
 id:"hollow-rock-fugitive",
 household:{"size":"post","why":"he is hiding and keeps nobody by him"},
 size:"camp",
 kind:"Bush hideout",
 on:"bush",
 name:"Hollow Rock Hideout",
 x:-37780.37,
 z:8041.55,
 yaw:0.0147,
 r:15,
 text:"A concealed brush lean-to and overturned grey rowboat wedged against a mossy granite shelf deep in the southwest bush, just back from a dark forest tarn.",
 buildings:[
  {"id":"leanto","type":"leanto","x":2,"z":-3,"a":0.2,"name":"Brush Lean-To","paint":5194549,"seed":84}
 ],
 props:[
  {"id":"boat","type":"rowboat","x":6,"z":2,"a":2.4},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"type":"woodpile","x":8,"z":-4,"a":0.5},
  {"type":"trap","x":-2,"z":-5,"a":0.1},
  {"id":"stash","type":"crates","x":5,"z":-1,"a":0.3},
  {"type":"lantern","x":1,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"hidden-tin","x":6,"z":1,"y":0.4,"label":"Reach beneath the overturned rowboat’s seat","text":"Wrapped in oilcloth under the thwart sit a dried slab of pemmican and a spare copper of ammo.","give":{"pemmican":1,"ammo":2}}
 ],
 people:[
  {"id":"benoit","name":"Benoît Vachon","sex":"m","age":31,"trade":"runaway camp-hand","looks":"torn mackinaw jacket, three-week beard, darting watchful eyes","temper":"wary","day":[[6,"fire","boils bark tea"],[10,"boat","checks trail"],[13,"fire","roasts hare"],[15,"stash","mends boots"],[19,"fire","banks coals"],[22,"leanto"]],"home":"leanto","lines":{"hello":["Hold it! Hands where I can see them! Tell the company bailiff his crooked ledger can burn in hell, tabarnac!","Anybody follow you through the swamp? I burn dry tamarack so no smoke plume gives me away.","Keep your voice down; sound carries clear across that dark pond behind my ridge."],"again":["Anybody follow you through the swamp? I burn dry tamarack so no smoke plume gives me away.","I am no bandit. Just a man waiting till spring thaw lets me slip west toward the French River."],"evening":["I bank my embers flat under flat rock before full dark so no lantern or glow shows through the pines."],"rain":["An overturned rowboat with pine boughs piled along the gunwale keeps a man drier than half the bunkhouses I slept in."],"winter":["If I have to winter out here I will dig into the granite bank and live on snared snowshoe hares."],"known":["You kept my hideout quiet and spoke fair. I will not forget that kindness, stranger."],"trouble":["Every time a twig snaps behind the pond I expect to see company constables with debt warrants.","Before I left Granite Bench I saw a crooked buyer pay to spoil Fraser’s stone mark and deaden his bell."],"about":["My cousin works with the canoe guides down at Shanty Bay shore; he drops flour by the big flat stone when nobody is watching.","Do not trust company clerks who smile while adding up your winter outfit bill. Check every figure twice.","They promised twelve crowns a month and billed me fourteen for mouldy beans. So I walked out in my own boots."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"portage-guide-camp",
 size:"camp",
 kind:"Canoe guides’ camp",
 on:"shore",
 name:"Shanty Bay Portage Guides",
 x:-36515,
 z:7794,
 yaw:1.18,
 r:16,
 text:"A tidy voyageur-route canoe landing on Shanty Bay where two French River freight guides dry birchbark hulls, mend tumplines, and stack waterproof supply packs.",
 buildings:[
  {"id":"leanto","type":"leanto","x":0,"z":-5,"a":0,"name":"Guides’ Lean-To","paint":6837053,"seed":85}
 ],
 props:[
  {"id":"canoe1","type":"canoe","x":-5,"z":9,"a":0.2},
  {"id":"canoe2","type":"canoe","x":5,"z":8,"a":-0.25},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"id":"packs","type":"crates","x":-5,"z":-1,"a":0.3},
  {"type":"woodpile","x":6,"z":-3,"a":0.4},
  {"type":"lantern","x":2,"z":0,"a":0},
  {"id":"guidebench","type":"bench","x":4,"z":2,"a":-0.2}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"portage-pitch","x":-5,"z":0,"y":0.5,"label":"Open the guides’ canoe-patch copper","text":"Inside a dented syrup pail sit two cakes of pine spruce-gum and a square of oiled patching cloth.","give":{"gum":2,"cloth":1}}
 ],
 people:[
  {"id":"alcide","name":"Alcide Desrosiers","sex":"m","age":43,"craft":"head canoe guide","looks":"woven red voyageur sash, broad leather tumpline, steady dark eyes","temper":"confident","day":[[6,"canoe1","checks seams"],[9,"packs","lashes freight"],[13,"fire","eats pemmican"],[15,"canoe1","paddles bay"],[19,"fire","melts gum"],[22,"leanto"]],"home":"leanto","trade":{"sells":{"pemmican":3,"gum":3,"cloth":2,"grease":2},"buys":{"food":4,"bannock":3,"furs":3,"oil":2}},"lines":{"hello":["Ninety pounds on the tumpline, forty of canoe overhead, and we still hit French River by supper! Pas de problème!","Need spruce gum for a split seam, or dry pemmican for the carry? And swat that ostie de câlisse de moustique!","Watch your boot on that wet granite slab; carry a dry cedar pole when you wade a launch, câlisse."],"again":["Need spruce gum for a split seam, or dry pemmican for the carry? And swat that ostie de câlisse de moustique!","We run dispatches and freight south whenever the wind pins the sailboats in West Bay."],"evening":["Me, I melt fresh pine resin with tallow over the coals every dusk so our canoes stay tight as drums."],"rain":["Flip a birchbark canoe and you’ve got a finer rain shelter than any tent, pitched in three seconds, c’est beau!"],"winter":["When the bays lock solid, we haul freight down the river ice on ash toboggans behind huskies."],"known":["Good paddles to you, comrade. Any waterman who knows these narrows is welcome by our fire."],"trouble":["High water washed out our lower portage skid-logs at the rocky carry south of here, tabarnac!","Spotted an old copper tube wired to a cedar on the islet northeast of here; never stopped to open her, bizarre."],"about":["My brother Félix is up on Ochre Ledge minding a painter from the capital who stares at sunsets like they owe him money.","Two miles northeast along the Big Cut shore stands the old deadman timber where the first hand-ferry tied its cable thirty years back."]},"people":"orc"},
  {"id":"gaston","name":"Gaston Desrosiers","sex":"m","age":37,"trade":"bowman & packer","looks":"beaded moccasins, bright yellow kerchief, quick nimble stance","temper":"spirited","day":[[6,"canoe2","patches bark"],[10,"packs","cinches tumplines"],[12,"guidebench","eats pemmican"],[15,"canoe2","seals seams"],[18,"fire","tells stories"],[21,"leanto"]],"home":"leanto","lines":{"hello":["Bowman reads the white water and picks the slot between boulders; sternman takes all the credit at the tavern, le maudit!","Paddle out to the small islet in Shanty Bay, watch the sunken boulder off its southwest point.","Keep your pack balanced low in the belly of the canoe, never perched on the thwarts."],"again":["Paddle out to the small islet in Shanty Bay, watch the sunken boulder off its southwest point.","Fresh boiled spruce tea in the billy-can if you want to rinse lake fog out of your throat."],"evening":["I carve spare ash paddles by the coals whenever the lake lays flat after dusk."],"rain":["Wet ash handle gives blisters twice as fast unless you rub a touch of mutton tallow into the grain."],"winter":["Nothing faster than running a crusted river trail at dawn when the snow sings under your moccasins."],"known":["Smooth water ahead, friend! Give us a hail if you spot us out on Big Cut."],"trouble":["A snapping turtle big as a wash-tub bit clean through my stringer and swam off with two fine bass.","Cousin Benoît fell crossways with a company clerk and went to ground in the bush hills west of here."],"about":["Out on the Shanty Bay islet sits the end of an old canoe-wager trail; old-timers used to race from Amateewakea all the way down here for thirty gold crowns.","Ovide Lavoie at Chanter Reach runs the tightest boat landing on West Arm.","Beat a river cutter to Chanter Reach in a headwind last month by cutting inside the reefs."]},"people":"orc"}
 ],
 race:"orc",
 roadside:true
},
{
 id:"hemlock-peelers",
 size:"camp",
 kind:"Bark-peelers’ camp",
 on:"bush",
 name:"Hemlock-Bark Peelers",
 x:-29116.49,
 z:-5656.95,
 yaw:1.69912,
 r:16,
 text:"A pungent bush camp north of Oakmere ringed by neatly stacked four-foot slabs of reddish hemlock bark curing in the breeze for the southern leather tanneries.",
 buildings:[
  {"id":"tent","type":"tent","x":-4,"z":-4,"a":0.2,"name":"Peelers’ Tent","paint":9205596,"seed":86},
  {"id":"leanto","type":"leanto","x":5,"z":-4,"a":-0.2,"name":"Bark Drying Fly","paint":6703413,"seed":87}
 ],
 props:[
  {"id":"bark","type":"woodpile","x":-6,"z":3,"a":0.3},
  {"id":"horse","type":"sawhorse","x":5,"z":3,"a":-0.1},
  {"id":"fire","type":"fire","x":0,"z":2,"a":0},
  {"id":"peelcrates","type":"crates","x":3,"z":-1,"a":0.2},
  {"id":"peelbench","type":"bench","x":-2,"z":4,"a":0},
  {"type":"lantern","x":1,"z":0,"a":0}
 ],
 paths:[
  [0,-4,0,12,1.2]
 ],
 finds:[
  {"id":"hemlock-bundle","x":-6,"z":4,"y":0.5,"label":"Lift the bound tannin-bark bundle","text":"Tied neatly with basswood strips sit seasoned hemlock bark and a flask of tannin-boiled leather oil.","give":{"hemlock":3,"grease":1}}
 ],
 people:[
  {"id":"irving","name":"Irving McAllister","sex":"m","age":49,"craft":"bark-peeling boss","looks":"tannin-stained red-brown hands, iron peeling spud, bushy brows","temper":"gruff","day":[[6,"bark","checks cure"],[9,"horse","strips logs"],[13,"fire","eats pork"],[15,"bark","stacks cords"],[19,"fire","tallies cords"],[22,"tent"]],"home":"tent","trade":{"sells":{"hemlock":5,"wood":4,"leather":2},"buys":{"bannock":3,"meat":4,"tools":2,"salve":2}},"lines":{"hello":["Smell fresh hemlock sap? May to July bark pops off clean as a peel; come August it sticks like glue.","Got leather salve or bannock? Tannin stains your hands mahogany brown and cracks skin right quick.","Stack the bark flesh-side down so a shower runs off the rough rind instead of washing the tannin out."],"again":["Got leather salve or bannock? Tannin stains your hands mahogany brown and cracks skin right quick.","Sixteen cords stacked dry; come winter the sled teams haul every slab out to the rail spur."],"evening":["Hemlock bark coals burn dull red and steady all night without throwing sparks onto the canvas."],"rain":["A warm spring drizzle keeps the sap running loose under the rind, long as you cover the cured stacks."],"winter":["In January we come back with broad sleds and iron chains to haul out every cord we peeled in June."],"known":["Good to see a visitor who respects honest bush work. Need hemlock or dry leather, just ask."],"trouble":["Three young bears keep knocking over our outer bark ricks hunting fat white grubs underneath.","Delbert left his iron spud by a felled log and either a thief took it or a porcupine ate the handle."],"about":["There is a quiet canoe-building bed west of here beside a small beaver pond where old-timers bent white cedar ribs.","East of us along the north bush road sits Big Dan’s logging crew; they take our peeled trunks for pulpwood come winter.","Every boot sole from Crown Shore to Crown Shore tans in hemlock bark. Pine gets the songs; we keep shoes whole."]},"people":"elf"},
  {"id":"delbert","name":"Delbert Squires","sex":"m","age":29,"trade":"bark spudder","looks":"pitch-blackened canvas trousers, broad grin, red bandanna","temper":"upbeat","day":[[6,"bark","spuds bark"],[10,"peelbench","hones spud"],[12,"peelbench","eats"],[15,"bark","stacks slabs"],[18,"fire","rests"],[21,"leanto"]],"home":"tent","lines":{"hello":["Ring the hemlock every four feet, slit the side, slide the spud in, and peel the jacket in one sheet!","Once you get sticky hemlock pitch on your sleeves you can pick up an apple without closing your fingers.","Watch the wet peeled trunks in the woods behind us; a bare wet hemlock log is slicker than greased ice."],"again":["Care for a slab of fried salt pork? Irving guards the molasses jug like a banker, though.","If you step on a loose piece of curled bark, keep your balance or you will ski thirty feet downhill!"],"evening":["I twang my iron jaw-harp beside the pit till Raymond threatens to hide it inside a hollow cedar."],"rain":["Rain makes the stripped white trunks shine like peeled bones all through the dark bush."],"winter":["Once peeling season ends in August I hire on for the autumn harvest down near Veilwater."],"known":["Safe footing through the blowdowns, friend!"],"trouble":["Slipped off a peeled log yesterday and landed square in a patch of wild prickly brambles.","My whetstone broke in two right when the spud edge got nicked on a flint pebble."],"about":["Head two miles north-northeast past the ridges and you will find warm sun-baked granite ledges where an old herbalist used to dry yarrow and juniper.","Way north up on the high rock bluff somebody drove forged iron climbing rungs straight into the cliff for fire-spotting."]},"people":"elf"},
  {"id":"raymond","name":"Raymond Côté","sex":"m","age":35,"trade":"cord stacker","looks":"thick leather gauntlets, quiet smile, cedar twig behind ear","temper":"steady","day":[[6,"horse","curries mare"],[10,"peelcrates","bundles bark"],[12,"peelcrates","loads packs"],[15,"horse","waters team"],[18,"fire","plays jawharp"],[21,"leanto"]],"home":"leanto","lines":{"hello":["Any niaiseux can peel bark; stacking four-foot ricks so wind dries them without rot takes real eye.","We peel clean and leave good brush piles for snowshoe hares. Come winter the trappers thank us.","Sit by the fire if your boots are damp; there is plenty of dry tamarack split beside the tent."],"again":["Tannin water dyes white shirts rusty brown on contact, so wear your oldest rags in a bark camp.","Skip puddles under fresh bark stacks unless you want your tongue puckered shut till Tuesday."],"evening":["Nice quiet bush once the wind drops through the hemlock boughs at sunset."],"rain":["I lay wide overlapping slabs across the top of every rick like roof shingles before the first drops hit."],"winter":["Cold air snaps dry hemlock bark crisp as soda crackers when we toss it onto the sleigh racks."],"known":["Glad you dropped by. Take a pinch of cured hemlock if you brew trail medicine."],"trouble":["A stubborn porcupine keeps gnawing the salt sweat right off our stacked leather gauntlets.","We are low on good stout canvas to patch the rain-fly over the drying rack."],"about":["If you swing two miles southwest toward Vermilion Creek you will hear Martha’s circular sawmill whining through pine bolts.","Old herbalists swear boiled hemlock bark stops a fresh cut bleeding faster than anything in an apothecary shop."]},"people":"elf"}
 ],
 race:"elf",
 roadside:true
}
]
