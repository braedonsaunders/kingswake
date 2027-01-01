import {guard} from './ferryFare.js'
import {nearWarmFire} from './cookFire.js'
import {bearingIce} from './ice.js'
// Buried things, and the drawings that lead to them. Every spot is a real one,
// and every drawing is made from the real shoreline there. r is how much of the
// lake the drawing shows to either side.
// A course is read from the named feature towards the hiding place.
// The pencil views were taken from a skiff's height, 47 m off the cache.
const page=(name,x,z,r,gold,text,detail)=>({name,x,z,r,gold,text,...detail})
export const charts={
 eighth:page('Bread for eight',-38455.5,-594.5,420,28,'Black Rock has a hungry mouth. / Black Rock has a broken tooth. / Where the water wets its chin, / slip a hand and draw it out.',{verse:true,cache:true,find:'knife'}),
 toll:page('A toll in both directions',-36625,-3495,420,36,'Doster’s Narrow. Face 293°. Row forty-seven metres from the view. Another crew has a copy. They paid the same as you did.',{view:18,bed:-1.51,rival:true}),
 goat:page('A very good imitation',-34763,-4773,610,0,'Musky Bay. My father had nothing to pay with. The ferryman said there were three paying passengers and had he asked the other two?',{slip:0}),
 twiceLeft:page('Two lefts',-33904,-1274,660,31,'Round Bay. Read by moonlight, nine to four. The chest is beneath the runners. I can promise you a pair. I cannot promise you a right.',{night:true,bed:-2.66,frost:true,find:'furMitts'}),
 boots:page('The boatman’s boots',-36065,8165,590,31,'At Shanty Bay a rowan bends, / the long path to the water ends. / Above the reeds, a board in shade. / Read the board before the spade.',{verse:true,grave:'His boots are here. His feet at last are warm.'}),
 velvet:page('An invitation to leave',-30773.02,2697.46,390,44,'Odette at Stilts Portage kept the other half inside her glove. The seal shows an empty chair.',{half:'stilts-portage.odette',joined:'In Lothalen swim under the main pier, two metres to the right as you face the lake. Count twenty-nine metres from the quay.',bed:-4.03,find:'boardingaxe'}),
 greenHead:page('A duck in winter',-22495,-342,650,39,'Merganser Bay. Turn the sheet towards the sky at noon. The green head of the duck is the box. Look beneath the ice or sound three metres down.',{noon:true,ice:true,bed:-2.89}),
 milk:page('The second passenger',-20543,-862,640,0,'Evelyn at the Birch-Bark Painters used the other side for a drawing. Look for a goat with a very straight back.',{half:'birch-painters.evelyn',joined:'The next bay east of Merganser Bay. The girl is carrying a cup with both hands. Her father carries a bucket in each. The goat has walked on the map.',slip:1}),
 blind:page('Where the oar runs out',-16006,8415,600,43,'A finger of the French runs west. / Of two long fingers take the higher. / Where all the water comes to rest, / two sticks lie cold without a fire.',{verse:true}),
 tine:page('Teeth marks',-18310,-2847.5,420,43,'Pike Point, Pike Point, bite the line. / Two for the fish and one for mine. / Follow the rust just over the spray. / Find what the pike could not take away.',{verse:true,cache:true,find:'spear'}),
 deepWatch:page('The second bell',-19910,-7760,920,110,'Northwest Bay. Three metres down. At the first bell we jump in. At the second we haul. If you hear a third there is another boat above you.',{bearings:['Middle West Bay','West Hardwood Island'],bed:-3.11,rival:true}),
 letterHome:page('To my brother',-15114,-6232,700,41,'West Hardwood Island. The box is on the outside of the island. I said I would bring him home. The shore was the best I could do.',{grave:'Leave this letter sealed. He knows the words.'}),
 latch:page('The door that floated',-13451.34,797.68,430,45,'Séraphin at the Broken Choir Cart kept the lock. The key hangs from this half of the paper.',{half:'stop-choir-cart.seraphin',joined:'Narrow Port. Twenty-nine metres out under the main pier, left as you face the lake. Four metres below the boards. Take the knocker.',bed:-4.16,find:'targe'}),
 ripple:page('A crease in the river',-12540,10621,480,49,'French River. Point your skiff at 150°. The sketch was made from the stern. Row forty-seven metres. The box rests in the shallows.',{view:35,bed:-1.85}),
 kettle:page('Bright as a mirror',-11860.5,-7710,620,47,'The little island east of East Hardwood Island. Pewter shines almost like silver when it is wet. I hid the kettle with my savings in a shallow split in the stone.',{bearings:['Collins Bay','East Hardwood Island'],cache:true}),
 seed:page('What the gardener planted',-6825,-5520,430,49,'On Garden Island nothing grows / above the little bed I chose. / A board against the sky. / Read first. Then pass me by.',{verse:true,grave:'The deck boy asked for good dry ground. He has it.'}),
 height:page('Another inch',-7473,-12241,710,56,'In Cache Bay the lamps go out one by one. Read after nine and before four. The box rests three metres below the ice road.',{night:true,bed:-3.22,frost:true,find:'quiltJack'}),
 cheese:page('Less the rind',-5041,-9005,610,0,'Marta at Spruce-Gum Kettle wrapped her needles in the bottom corner. She says the paper smells of cheese.',{half:'herb-root-camp.marta',joined:'On the bank of Sturgeon River. The girl is taller than her father now. The ferryman has drawn teeth marks round the cross.',slip:2}),
 stack:page('Under the stack',-10454,-299,610,48,'Hay Rock. The box rests three metres below the surface. At noon the straw turns to gold on the page.',{bed:-3.07,noon:true}),
 sundial:page('Give me the sun',5427,-6200,550,52,'Stand on Cockburn Island where those two courses cross. Wait for the brass sun between the sticks to catch the light.',{bearings:['Iron Island','Burritt Island'],find:'shortsword'}),
 dab:page('A brushful of islands',6981.5,-7834.5,520,57,'Toba’s Little Islands. I lost my brush overboard. Face 113° and row forty-seven metres from the drawing to find the paint box.',{view:43,bed:-1.71}),
 mitten:page('The third runner',11130,-7887,520,59,'Jocko Point Islands. Read the sheet at noon. A sleigh has two runners. The third went through the ice with the box. Sound two metres.',{noon:true,bed:-2.15,frost:true}),
 nail:page('The last spike',2127,-2287.5,460,61,'Iron Island, down the slope / below the working, past the rope. / Strike one blow and stand aside. / Two crews came along for the ride.',{cache:true,verse:true,rival:true,find:'maul'}),
 white:page('The pale flock',13754,-2010,610,63,'Goose Islands. The water on this chart darkens between nine and four at night. Then you can count the islands.',{night:true}),
 wingtip:page('Lost to the light',20376.5,2383.5,810,72,'North of Gull Rock Light, in two and a half metres of water. I looked up at the lamp. I ought to have looked at my feet.',{bed:-2.6,bearings:['Cross Point','Rusty Rock']}),
 scrape:page('The missing keel',699,5137,640,70,'Hunters Bay, facing south. Forty-seven metres from the view, just up the bank. The scrape on the keel makes a fine straight edge for drawing.',{view:49}),
 promise:page('A promise in steel',16327,4212,420,0,'At Cordwood Cove ask Duncan for the piece with a hilt on it. The girl in the drawing is wearing the coat of the quay watch.',{half:'tug-wooders-cove.duncan',joined:'Cross Point. Two short strokes on the shore. The fourth fare is written in a different hand.',slip:3}),
 rushlight:page('A healer’s case',16777.28,4117.67,350,66,'Percy at Vermilion Sketch Rocks has the half with a reed on it. He has signed the reed.',{half:'stop-easel-rocks.blenkhorn',joined:'Silt-Fang, under the main pier. Swim forty-four metres out from shore on the right as you face the lake. Dive four and a half.',bed:-4.55,find:'wand'}),
 nest:page('The lookout’s wager',25907,-3905.5,560,116,'Great Manitou Island. Face 353°. Forty-seven metres from the view. The lookout sealed the catch with three brass pins. Each came from a different bay.',{bed:-1.45,view:53,find:'crossbow',pins:['toll','deepWatch','nail']}),
 tollStone:page('One stone short',26992.5,-3245,340,98,'Calder Island. The mason looked for this stone for three days. It is the only one on the bank that rings hollow.',{cache:true,bearings:['Great Manitou Island','Rankin Island']}),
 string:page('The longest line',28169,13272,720,86,'Fish Bay. At noon the little knots appear on the line. The last knot lies under the ice in almost three metres of water.',{noon:true,frost:true,bed:-2.71}),
 knot:page('An empty hammock',36205,-1764,490,72,'Heyworth Island. A hammock tied at both ends and a stone in the middle. Read the tally board before you dig.',{grave:'Forty years at the oars. Let him sleep.'}),
 bell:page('The long silence',37988,4265,730,145,'Callander Narrows, four below. / Three brass pins to let me go. / West, north-west, then Iron’s shore. / Listen for a rival oar.',{verse:true,rival:true,bed:-3.81,find:'staff',pins:['toll','deepWatch','nail']}),
 fare:page('Paid in full',33120.04,-8468.98,440,82,'Put four receipts together. Take them to the watch on the main pier at High-Anchor before sundown.',{half:'crown.fare',joined:'High-Anchor. Swim beneath the left edge of the main pier, twenty-nine metres out from the quay. Four metres down, beneath the place she stands watch.',bed:-4,find:'longsword'}),
 gullWake:page('A bell without a tongue',-33492,1238,920,27,'North-east of Gull Island the bell went over first. The box followed. Look down four metres for the brass lock.',{bearings:['Gull Island','Warren Bay'],bed:-4.10}),
 rushes:page('The short oar',-35597,9253,450,25,'Daoust Bay. Row east-north-east, 068°. When the banks fit the drawing, go another forty-seven metres straight on. Reach under the bow.',{view:23,bed:-1.14}),
 redThwart:page('A red thwart',-26185,3868,520,33,'Look due south in Rogers Bay. The man in the bow drew this. He counted forty-seven metres from here to the box, then fell in measuring the last one.',{view:25,bed:-1.4}),
 thimble:page('The sailmaker’s thimble',-25333,-84.75,680,38,'Jennings Point. A seam in the rock just above the water swallowed my thimble. On a second visit, with a mallet, it swallowed rather more.',{bearings:['Playfair Point','Merganser Bay'],cache:true}),
 littleOak:page('Ink of the owl',-10510,-4398,520,42,'Little Oak Island. Moon milk dries as clear as water. Hold the leaf open between nine at night and four in the morning.',{night:true}),
 table:page('One place laid',-5653,1045,610,48,'Jennings Island. I laid the table on the beach. When I turned round the lake had eaten everything but the salt. Look for two crossed sticks.',{}),
 gullWing:page('The right wing',13139,-5694,630,54,'A gull cut down the middle. Duncan at Goose Island Landing folded the other wing into his hat.',{half:'goose-island-landing.duncan',joined:'The gull flies again. Duncan has pencilled “Burritt Island” under its feet. Dig where the sticks cross.'}),
 redWater:page('A washerwoman’s curse',19722.25,6697.75,470,58,'Rusty Rock, you stained my sheet, / you turned my Sunday linen red. / Three steps up from dripping feet, / I wedged my wash beneath your head.',{verse:true,cache:true}),
 fiddle:page('The fiddler’s elbow',35171,-4682,570,65,'First Rocky Point. Face west-north-west, 293°. Put the bow in the middle of the drawing. Row forty-seven metres. The fiddle case lies in a crack on the bank.',{view:57,cache:true}),
 plum:page('The very last plum',41825,2300,760,72,'East Morrison Island. We planted the stone so close to the water that even a very small tree would need to know how to swim. Dig between the crossed sticks.',{bearings:['Callander Bay','Wasi Falls']})
}
// Four little drawings on the backs of the receipts make the left side
// of a chart. The other half stayed with the last paying passenger.
export const fares=[
 'One man, one little girl and one goat. Fare received in full. One very good imitation of a goat.',
 'One man, one girl and two goats. One cup of milk, still warm. The cup to be returned on the evening crossing.',
 'One young woman. One cheese, less the rind. The master acknowledges that he also ate the rind.',
 'One guard, travelling alone. A sword with a goat on the hilt. To be held for the first passenger who cannot pay.'
]
export const slipsFound=w=>Object.entries(charts)
 .filter(([id,h])=>h.slip!=null&&w.province.sites.found['hoard.'+id]).map(([,h])=>h.slip)
export function guardTalk(w,p){
 const page=(key,choices=[])=>({text:guard.lines[key],choices})
 const ask={say:'Were you the little girl?',to:'see'},blade={say:'What happened on the fourth crossing?',to:'blade'}
 const nodes={
  first:page(p.tales.includes('joined.crown.fare')?'after':'first',[
   slipsFound(w).length===4?ask:{say:'Do you know a ferryman who took no coin?',to:'hint'}]),
  hint:page('hint'),see:page('see',[{say:'Was it really that good an imitation?',to:'call'},blade]),
  call:page('call',[blade]),blade:page('blade',[{say:'“Fare received in full.”',to:'paid'}]),paid:page('paid')
 }
 return {name:guard.name,voice:guard.voice,nodes}
}
export const finds={
 knife:['The Bread Knife',4,'Eight nicks in the horn grip. A ferryman used them to cut a loaf into eight equal fares. A quick dagger for close work.'],
 furMitts:['Odd Hands',4,'Two widows each knitted one left mitten. One thumb moved twice. Fur for the ice road.'],
 boardingaxe:['The Usher',5,'An elf carried this brass hook to a duel in place of a sword. Its axe head hooks a shield aside.'],
 spear:['Third Prong',6,'A pike took the other two. A blacksmith drew the middle tine long enough to stop a charge.'],
 targe:['Half a Door',7,'An orc held a gate until the last cart cleared. Her round shield still wears the door knocker.'],
 quiltJack:['The Blue Stitch',7,'A sailmaker sewed her son’s height into the lining each spring. A quilted jack for cold days.'],
 shortsword:['Noonday',8,'A pilot filed a sun into the guard where his thumb rested. Short sword for a quick cut.'],
 maul:['One Good Blow',8,'A dwarf drove the last spike in a pier. Then he retired. His square maul breaks a guard.'],
 wand:['Reed Bone',9,'A Vesk healer bound a cracked wand in rushes. It leaves one hand free for a shield.'],
 crossbow:['The Perch',14,'A Krell lookout carved her first nest into the stock. A crossbow for a long, level shot.'],
 staff:['Below the Bell',15,'A Gral felt the ferry bell through this copper staff. Two hands keep the cost of a spell low.'],
 longsword:['The Last Fare',11,'The girl from the crossing grew up to guard the quay. Her goat-hilted long sword gives reach.']
}

export const chartWing=(p,id)=>p.tales.includes('right.'+id)?'right':p.tales.includes('left.'+id)?'left':null
export function readable(h,p,w){
 if(h.half&&!p.tales?.includes('joined.'+h.half))return false
 const clock=((w.time+620)%2400+2400)%2400
 return h.noon?clock>=1100&&clock<1300:!h.night||clock>=2100||clock<400
}
export function otherHalf(p,w,key){
 return p.maps?.find(id=>charts[id]?.half===key&&!w.province.sites.found['hoard.'+id]&&!p.tales.includes('joined.'+key))
}
export const hoards={
 elbow:{name:'Where the lake bends its arm',x:-34504,z:-121,r:1500,gold:34,text:'It goes along quite straight for miles, and then it remembers something, and turns. I sat on the inside of the bend and ate my lunch. Then I buried the plate.'},
 oak:{name:'Not that Oak Island',x:-38694,z:-1984,r:1300,gold:46,text:'People have spent two hundred years and a great deal of money digging on an island of this name, somewhere else. Nobody has ever tried <i>this</i> one. I find that very funny. You will not need a pump.'},
 coopers:{name:'The barrel maker’s share',x:-37546,z:-3103,r:1200,gold:38,text:'Up the West Arm, past the narrow part, where a man once made barrels. He said he could never find a safe place to keep his money. He was standing on it at the time.'},
 littles:{name:'One of the small ones',x:-40866,z:-718,r:1100,gold:30,text:'There are several of them. They are all little. It is on the little one. No: the <i>other</i> little one.'},
 bigcut:{name:'The shortcut',x:-35487,z:4868,r:1400,gold:36,text:'There is a big one and there is a small one. The small one is quicker and the big one is prettier. I took the big one, twice, once each way, and dug a hole in between.'},
 playfair:{name:'A fair game',x:-27095,z:2520,r:1300,gold:32,text:'We played cards for it all night, out on the point, and nobody would admit to losing. So we put it in the ground. Whoever comes back for it first is the one who <i>needed</i> it.'},
 umbrella:{name:'For a rainy day',x:-16628,z:62,r:1100,gold:42,text:'It is the shape of what you hold over your head. I have been saving this for a rainy day, and then every time it rained I did not feel like rowing.'},
 gulls:{name:'Guarded by four hundred',x:-16450,z:-4459,r:1300,gold:40,text:'You will hear it before you see it. Wear a hat. I am quite serious about the hat.'},
 hardwood:{name:'The middle of three',x:-13407,z:-5616,r:1800,gold:38,text:'One to the west and one to the east, and the good trees all in the middle. We cut one down, and had a think, and stopped. The stump has the best view.'},
 snake:{name:'Do not put your hand in there',x:-8748,z:-8462,r:1300,gold:44,text:'There are no snakes. I called it that so that people would leave it alone. There was <b>one</b> snake. He knows about the box. He is all right.'},
 ferris:{name:'Mouth of the round bay',x:-6743,z:-10222,r:2400,gold:34,text:'Go in at the front door, and it is just on your right-hand side, where you would keep the umbrellas.'},
 fisher:{name:'The one that got away',x:8584,z:2727,r:1500,gold:36,text:'Everyone fishes off the end of the point. Everyone. Forty years. And not one of them has ever turned round.'},
 manitou:{name:'The smaller brother',x:24916,z:-1868,r:2600,gold:48,text:'Five islands stand together in a ring, in the open lake, and they are the rim of something that blew up. Not the great one. The one that is always being compared to him.'},
 beacon:{name:'Under the old fire',x:26901,z:9374,r:1500,gold:40,text:'They used to burn a fire on it so that people could find the river. When they stopped, nobody took the ashes away. Dig in the black.'},
 stormy:{name:'Well named',x:28086,z:9011,r:1500,gold:44,text:'It went from glass to six feet in the time that it takes to say so. I was ashore by then, holding on to a tree. I promised that if I got home I would give it all away. I am a person of my word, but I did not say to <i>whom</i>.'},
 lonely:{name:'Nobody for miles',x:27648,z:5777,r:1700,gold:42,text:'There is only one, and it is a long way from the others, and it has been called what it is called since before there was anybody to feel sorry for it. I stayed a week. We got on very well.'},
 ...charts
}
export const hoardIds=Object.keys(hoards)
// Letters in bottles. Whoever wrote them did not expect an answer.
export const letters=[
 'To whoever finds this: the fish are at the third weed bed past the point. I am telling you because you will never find the point.',
 'If you are reading this you are holding it the right way up. Well done. Most of them were not.',
 'HELP. I am marooned on an island. (Later.) It is not an island. I walked round the back. Please ignore.',
 'I told her that I would write every day. There are two hundred and eleven more of these.',
 'We launched her this morning in front of everybody, with a band. We had not put the plug in. She is directly underneath where I threw this.',
 'It is so flat tonight that there are two skies. I did not know who else to tell.',
 'Dear Lake. You have had: one boot, one good knife, a dog (returned), my hat, and my uncle’s hat. I should like us to call it even.',
 'There are three skunks who cross the road at the camp every evening, in single file, like people with an appointment. Nobody knows where they go. I followed them once. I will not be doing that again.',
 'The ice spoke all night. If you have never heard it: it is like a very large door, a very long way off, that nobody is ever going to be able to shut.',
 'I have rowed right round it, keeping the shore on my left. It took five weeks. When I got home I found that I had left the lamp on.',
 'The fog came down the lake this morning like a white wall, with the sun on it. It took the island, and then the dock, and then my coffee. I sat inside it for an hour. It was the quietest I have ever been.',
 'If found, please return this bottle. It is a good bottle.',
 'I keep a rock in the bow. I would like it recorded, somewhere, that he was very brave.',
 'Whoever you are, I hope that somebody is waiting for you with the lamp lit. If nobody is: come to the camp. Round Bay, west end. Say that Odile owes me one.',
 'Black flies: 1. Me: 0. This is my last clean piece of paper, and I am spending it on that.',
 'I saw it. It came up beside the boat and it was longer than the boat and it had a face like a very old man who has just been told some news. I am not going to say a word to anybody. I am only going to put it in a bottle.'
]
// Wishes, written on paper lanterns and let go from the stage in The next bay east of Merganser Bay.
export const wishes=[
 'that he comes home before the ice','more of this, please','a dog','that the roof holds','that she knew','one more summer','to be brave about it','for you, whoever is reading it','a boat of my own, and a bay to keep it in','nothing. I came down to say thank you'
]
// People who are very glad to see you.
export const strays=[
 ['“Out of wind, out of oars, out of <i>biscuit</i>. You are the best-looking boat I have ever seen in my life.”'],
 ['“Do not laugh. It was the plug. It is always the plug.”'],
 ['“There is a rock there,” they say, pointing. “It is not on the chart. I have now put it on the chart.” They have. With the boat.'],
 ['“I have been sitting on this for nine hours, and I have named every one of my toes. Ask me anything.”'],
 ['“It went round and round without me! I fell out, and it just kept going round! I was so <i>angry</i>, and then I was so <i>impressed</i>.”']
]
// What bobs about out there, how close it has to come, and how often.
export const adrift={
 bottle:{near:32,odds:5,name:'A bottle, with something in it'},crate:{near:32,odds:3,name:'Cargo, adrift'},stray:{near:30,odds:2.4,name:'Somebody sitting on a boat that is upside down'},lantern:{near:12,odds:5,night:true,name:'A paper lantern, still lit'}
}

// Select one reachable bottle. A skiff's bow is well ahead of its oarsman.
export function bottleAt(list,q){
 if(!list?.length||!q||q.aboard||q.deck||q.ride||q.gang||Math.abs(q.y)>2.1||q.depth>1.25)return
 let near=q.row?4.6:2.65,found
 for(const o of list){
  if(o.k!=='bottle')continue
  const d=Math.hypot(o.x-q.x,o.z-q.z)
  if(d<near){found=o;near=d}
 }
 return found
}

// The hand has to reach the lid. Standing on the pier directly above it
// or looking through a bank does not count. Shallow boxes can be waded to.
const boxes=Object.entries(charts).filter(([,h])=>h.cache||h.bed!=null||h.grave)
const fireReady=(w,q)=>!q.swim&&(nearWarmFire(w.province,q)||w.province.fields?.some(f=>f.spell==='ember'&&f.until>w.time&&Math.hypot(f.x-q.x,f.y-q.y,f.z-q.z)<3.6))
const iceBox=(h,chart)=>h.bed!=null&&(h.frost||h.ice)&&bearingIce(chart,h.x,h.z)
export const missingPins=(w,h)=>h.pins?.filter(k=>!w.province.sites.found['hoard.'+k])||[]
export function reachChest(w,p,q,chart){
 if(!q||p.hp<=0||q.aboard||q.deck||q.row||q.ride||!Number.isFinite(q.x+q.y+q.z))return
 for(const [id,h] of boxes){
  if(h.frost&&p.tales?.includes('frozen.'+id)&&!w.province.sites.found['hoard.'+id]&&fireReady(w,q))return {id,label:'Thaw the lock · '+h.name}
  const dx=h.x-q.x,dz=h.z-q.z
  if(h.frost&&p.tales?.includes('frozen.'+id))continue
  if(dx*dx+dz*dz>4||w.province.sites.found['hoard.'+id]||!p.maps.includes(id)||!readable(h,p,w))continue
  const bed=chart.height(h.x,h.z),wet=h.bed!=null
  if(wet&&(!chart.water(h.x,h.z)||Math.abs(bed-h.bed)>.3))continue
  if(iceBox(h,chart)&&Math.abs(q.y)<.6&&!q.swim)return {id,label:'Hook the box through the ice'}
  if(h.bed< -2&&(!q.swim||!(q.depth>.44&&q.depth<=10)||Math.abs(q.y+.59+q.depth)>.2))continue
  const y=q.y+1,dy=bed+.42-y,d=Math.hypot(dx,dy,dz)
  if(d<=2&&!chart.ray({x:q.x,y,z:q.z},{x:dx,y:dy,z:dz},d))return {id,label:h.grave?'Read the burial board':h.frost?'Lift the frozen box':'Open · '+h.name}
 }
}
