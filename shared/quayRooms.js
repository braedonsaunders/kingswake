// Beside every gate, across from the inn, stands a second big building with its
// doors open. The inn is where people talk. This is where the town makes the
// thing it is proud of. Six trades, eighteen rooms, and something to do in each.
const {PI,min}=Math
const doorway=2.71
export const DAY=2400
// How each of the six is done, in the words of whoever keeps the room.
export const howTo={
 lake:'“Look at it. That is all. Whatever you look at, it will tell you what it is. If you want to go there, put a pin in your chart. The brass pins, you have found. The <i>bone</i> ones, you have not. And if you have been somewhere since I saw you last, there is a crown in it for each. Somebody has to do the walking.”',
 boats:'“You push the plane. You stop at the chalk line. Not before the chalk line. Not after the chalk line. Three good ones make a plank, and twelve planks make a boat. There are two crowns in every plank, and a drink in the last one.”',
 scales:'“That goes on the left. These go on the right, until it hangs level. One, three, nine and twenty-seven. If you have put on too much, you can put one in on the <i>other</i> side, with the thing itself. People never think of that. They go home.”',
 glass:'“You gather some on the pipe. You blow. You fill that ring, and then you <i>stop.</i> That is the difficult part. Everybody can blow. What we are short of, on this lake, is people who can stop.”',
 finds:'“Things. In a row. Pick one up. I’ll tell you what the three people told me, and you tell me who was lying. There are ten.”'
}
const list=[
 {id:'west',kind:'lake',name:'The Lake Room',keeper:'Wilhelmina Fox',title:'Keeper of the model',as:'goodwife',dye:0x35566b,
  hello:'“Do not lean on the lake,” says Wilhelmina Fox. Then she looks up. “Oh, you’ve got a <i>boat.</i> Come here. Come and look at where you are.”',
  again:'“It has not moved,” says Wilhelmina Fox. “I check every morning. Eighty kilometres of it, and not one has moved.”',
  house:'“My father began it with a bread knife and a pine door,” says Wilhelmina Fox. “He did the whole West Arm from memory. When they surveyed it, they were out by a field. <i>They</i> were. He was very good about it.”'},
 {id:'crown',kind:'lake',name:'The Chart Hall',keeper:'Lucius Bittern',title:'Hydrographer',as:'elder',dye:0x5a2f3c,
  hello:'“You may look,” says Lucius Bittern. “You may point. You may not say, ‘It looks smaller.’ Everybody says that it looks smaller.”',
  again:'“Ah. The one who <i>goes</i> to places,” says Lucius Bittern, with real envy, and puts down his ruler.',
  house:'“There were four models. One for each lord, and in each of them his own town was a little bigger.” Lucius Bittern sighs. “This one was made by a woman with a stick and no opinions. The other three are holding doors open.”'},
 {id:'oak',kind:'boats',name:'The Coppice Boatworks',keeper:'Gil Fairlead',title:'Boatbuilder',as:'smith',dye:0x57703f,
  hello:'“Hold this,” says Gil Fairlead, and you are holding it. “Good. Now you work here. There’s the plane.”',
  again:'“You came back,” says Gil Fairlead. “They don’t, mostly. It’s the splinters.”',
  house:'“Two trees and a wet spring. That is a boat,” says Gil Fairlead. “All I do is take away the parts that aren’t.”'},
 {id:'elm',kind:'boats',name:'Honorine’s Shed',keeper:'Honorine',title:'Boatbuilder',as:'crone',dye:0x6a4a7a,
  hello:'“My boats do not leak,” says Honorine. “They <i>drink</i> a little. The first day only. Like my brother.” She holds out a plane, handle first.',
  again:'“You have the hands for it,” says Honorine. “Not the shoes. But the hands.”',
  house:'“Every boat gets one plank from a tree that fell by itself,” says Honorine. “So she knows it can happen to anybody.”'},
 {id:'pine',kind:'boats',name:'The Long Shed',keeper:'Anders Holm',title:'Boatbuilder',as:'docker',dye:0x345a7c,
  hello:'“Good. A person,” says Anders Holm. He has clearly been talking to the boat. “She wants planking. I have told her, one at a time.”',
  again:'“She asked about you,” says Anders Holm. He pats the keel, and does not explain.',
  house:'“It is called the Long Shed because of the boat it was built around,” says Anders Holm. “A very fine boat. Then we saw the door.” He looks at the door. “Now, we measure.”'},
 {id:'veil',kind:'scales',name:'The Weigh House',keeper:'Mercy Halfpenny',title:'Weigher',as:'maid',dye:0x5c7c86,
  hello:'“In this fog you can’t trust your eyes,” says Mercy Halfpenny. “So we weigh things. Put your hand on that. Go on. It won’t lie to you.”',
  again:'“Back for another go,” says Mercy Halfpenny. “I’ve kept one behind the door that will annoy you.”',
  house:'“A man once sold his own hat here, twice, in the same fog,” says Mercy Halfpenny. “After that, they built the scales.”'},
 {id:'thorn',kind:'scales',name:'The Tithe Scales',keeper:'Corbin Grudge',title:'Weigher',as:'guard',dye:0x4c4452,
  hello:'“One tenth of everything went over that beam, once,” says Corbin Grudge. “Hay. Hens. A bishop, by mistake.” He looks at you as though he is dividing you by ten.',
  again:'“You are two pounds up on last time,” says Corbin Grudge. He has not even looked round.',
  house:'“They say a scale can’t hold a grudge.” He pats the beam. “<i>I</i> named it.”'},
 {id:'salt',kind:'scales',name:'The Salt Scales',keeper:'Dinah Crust',title:'Weigher',as:'goodwife',dye:0xa86a3c,
  hello:'“Don’t lick anything,” says Dinah Crust. “That is the first rule. You would be surprised how long the queue is for the second rule.”',
  again:'“Hands,” says Dinah Crust. You show her. “Fine. Off you go, then.”',
  house:'“Salt drinks the air, so on a wet day it weighs more. On a dry day, less,” says Dinah Crust. “Guess which days my uncle sold it.”'},
 {id:'ash',kind:'scales',name:'The Honest Beam',keeper:'Quincy Ashpole',title:'Weigher',as:'clerk',dye:0x6d5a45,
  hello:'“Four weights, and I can tell you anything up to forty pounds,” says Quincy Ashpole. He waits. “People are usually more pleased than that.”',
  again:'“Oh, good, somebody who <i>understands,”</i> says Quincy Ashpole, and polishes the nine for you.',
  house:'“After the fire there was nothing left in the street but this beam. It was still level,” says Quincy Ashpole. “I’d like that on my own sign, one day. ‘Still level.’”'},
 {id:'cairn',kind:'scales',name:'The Ore Scales',keeper:'Brunna Halfstone',title:'Weigher',as:'merchant',dye:0x3a3f55,
  hello:'“A stone tells you what it is when you lift it,” says Brunna Halfstone. “A seller tells you something else. That is what the beam is for.”',
  again:'“You put the nine on first,” says Brunna Halfstone. “I like a person who starts with the nine.”',
  house:'“My grandmother hung this beam,” says Brunna Halfstone. “It has never been wrong. It has been <i>unpopular.”</i>'},
 {id:'saint',kind:'glass',name:'The Window Loft',keeper:'Sister Colombe',title:'Glassblower',as:'abbess',dye:0x3d4a63,
  hello:'“Every pane up there was a breath before it was a saint,” says Sister Colombe. “Breathe out slowly. We are short of saints.”',
  again:'“I have kept the piece you made,” says Sister Colombe. “It is in a window. I won’t say which. It is the crooked one.”',
  house:'“There is one bubble in every pane,” says Sister Colombe. “We leave it in, for humility.” She thinks. “We did not leave in the first four hundred on purpose.”'},
 {id:'rook',kind:'boats',name:'The Old Slip',keeper:'Emil Ternsey',title:'Boatbuilder',as:'lord',dye:0x5b2a2e,
  hello:'“I build what floats,” says Emil Ternsey. “It has been a great relief to everybody.”',
  again:'“She asked after you,” says Emil Ternsey, and pats the hull. “In her own way. She creaked.”',
  house:'“A rich man ordered a ship with a stone bath in it,” says Emil Ternsey. “We told him about the weight. He told us about his grandfather. She is out there still, straight down.”'},
 {id:'lamp',kind:'glass',name:'The Lamp Works',keeper:'Solveig',title:'Glassblower',as:'maid',dye:0x2f6b6a,
  hello:'“You breathe out,” says Solveig. “That is the whole trade. The rest is not breathing <i>in.</i>”',
  again:'“Still have your eyebrows,” says Solveig. “Good. We go again.”',
  house:'“All the lamps on this shore were a breath, once,” says Solveig. “My mother’s, most of them. She is still up there, being a lighthouse.”'},
 {id:'kiln',kind:'glass',name:'The Glass Kiln',keeper:'Ondine Sable',title:'Glassblower',as:'goodwife',dye:0x9a4a30,
  hello:'“It’s sand,” says Ondine Sable. “That is what nobody can get over. It’s only sand, that has been made to feel <i>strongly</i> about something.”',
  again:'“Watch the floor,” says Ondine Sable. “The last one is still on it. In places.”',
  house:'“The potters are next door,” says Ondine Sable. “They think they have a kiln.” She opens the furnace door, and the whole street goes orange. She shuts it again. “That is all I ever say to them.”'},
 {id:'white',kind:'glass',name:'The Lens Shop',keeper:'Aurel Brandt',title:'Glassblower',as:'elder',dye:0x4a5560,
  hello:'“I make things that make far things near,” says Aurel Brandt, looking at you from a great distance, through the wrong end of one. “You are very small. Come and blow this.”',
  again:'“Larger today,” says Aurel Brandt, turning it round. “No, I had it the right way. You <i>are</i> larger.”',
  house:'“There was a lens in the tower that could light a pipe across Callander Bay. Nobody on the far shore wanted their pipe lit,” says Aurel Brandt. “They wrote letters.”'},
 {id:'bell',kind:'glass',name:'Blue Glass',keeper:'Pearl Tinker',title:'Glassblower',as:'deckhand',dye:0x3a5f9a,
  hello:'“Cobalt,” says Pearl Tinker. “One spoonful in a hundredweight, and it’s blue for ever. Two spoonfuls, and it’s <i>black</i> for ever, and that was my Tuesday.”',
  again:'“You blow, I’ll worry,” says Pearl Tinker. “That’s how it works in here.”',
  house:'“Bells and glass are the same thing,” says Pearl Tinker. “You find out if they are any good by hitting them. We each send the other one our mistakes.”'},
 {id:'tarn',kind:'finds',name:'The House of Found Things',keeper:'Augusta Oddy',title:'Keeper',as:'crone',dye:0x5f6b3a,
  hello:'“Everything in here was lost by somebody,” says Augusta Oddy. “I only want to know what it <i>is.</i> I have three stories for each of them, and two are always lies. I wrote them down and dropped the paper.”',
  again:'“Nobody has been in for any of it,” says Augusta Oddy, very pleased.',
  house:'“People ask if it is worth anything,” says Augusta Oddy. “I say, it’s worth asking.”'},
 {id:'powder',kind:'lake',name:'Harbour Office',keeper:'Bess Sound',title:'Harbour clerk',as:'clerk',dye:0x40605b,
  hello:'“Show me the cove you came by.” Bess Sound hands you a pin. “Mind the sleeves. We lost a whole island to a cuff.”',
  again:'“You can always tell a pilot. Comes straight in here and tries to move a rock.”',
  house:'“My brother made the little houses. I took his off after the fire. Yesterday he brought me a new one, with a blue door.”'},
 {id:'drift',kind:'finds',name:'Whatever Washed Up',keeper:'Wendell Trace',title:'Beachcomber, retired to one beach',as:'sailor',dye:0x4d6f7a,
  hello:'“Mind the fish,” says Wendell Trace. You look for the fish. It is above you, and it is all bones, and it is longer than the door. “She was here first,” he says.',
  again:'“The lake’s been up and down since you were in,” says Wendell Trace. “It keeps bringing me things. I think it likes me.”',
  house:'“I live upstairs. When the wind’s in the west, I hear things come ashore, and I lie there and I <i>guess,</i>” says Wendell Trace. “I’m never right. It’s the best part of the day.”'}
]
export const halls=Object.fromEntries(list.map(h=>[h.id,h]))
export const hallOf=id=>halls[id]||null

// Where everything stands. x runs along the quay, +z is the open door. Whoever
// draws the room and whoever keeps feet out of the furniture both read this.
export function plan(id,w,d){
 const h=halls[id]||halls.west,X=w/2-.36,Z=d/2-.35,wide=w>11,f=[...id].reduce((s,c)=>s+c.charCodeAt(0),0)%2?1:-1,solid=[],add=(x,z,w,d,o={})=>{const q={x,z,w,d,...o};solid.push(q);return q}
 const o={door:doorway,kind:h.kind,f,solid}
 if(h.kind==='lake'){
  o.table=add(0,-.45,4.64,2.06);o.chest=add(0,-Z+.27,min(8.4,w-3.2),.54)
  o.globe=add(f*(X-.95),1.55,.96,.96,{round:true});o.keeper={x:-f*3.05,z:-.95,a:f*PI/2-.2*f}
 }else if(h.kind==='boats'){
  o.boat=add(-f*(w>10.8?.55:.35),-.75,4.9,1.32);o.bench=add(f*(X-.42),-.55,.78,2.5);o.steam=add(-f*(X-.36),-.9,.6,3)
  o.keeper={x:-f*1.2,z:-2.15,a:0};if(wide)o.horse=add(-f*(X-1.5),1.95,1.5,.5)
 }else if(h.kind==='scales'){
  o.beam=add(0,-1.05,2.95,.62);o.bench=add(0,.2,1.9,.44);o.counter=add(f*(X-1.3),-Z+.34,2.4,.62);o.keeper={x:f*1.95,z:-.2,a:-f*.5}
  o.heap=add(-f*(X-.8),-Z+.75,1.5,1.4);if(wide)o.heap2=add(-f*(X-.62),1.35,1.1,1.3)
 }else if(h.kind==='glass'){
  o.furnace=add(0,-Z+.66,2.5,1.32);o.rest=add(0,-.62,.5,.2);o.marver=add(f*2.05,-.9,.95,.62);o.rack=add(-f*(X-.23),-.4,.46,2.6);o.keeper={x:-f*1.45,z:-1.1,a:-f*.5}
  if(wide)o.bins=add(f*(X-.6),-Z+.62,1.2,1.1)
 }else{
  o.table=add(0,-.35,3.7,.86);o.shelf=add(0,-Z+.2,w-1.4,.4);o.keeper={x:-f*.5,z:-1.62,a:0};o.trunk=add(f*(X-.62),1.7,1,.6)
 }
 if(['cairn','saint','rook'].includes(id)){
  o.bindery=add(2.77,Z-1.23,1.19,2.26)
  o.punches=add(-2.78,Z-.55,2.18,.91)
 }
 return o
}

// --- the model of the lake -------------------------------------------------
// The piece of the world on the table, in metres of the world and of the table.
export const relief={x0:-40600,x1:43400,z0:-18400,z1:16600,w:4.368,d:1.82,lift:6,nx:420,nz:175}
relief.k=relief.w/(relief.x1-relief.x0)
export const onTable=(x,z)=>[(x-(relief.x0+relief.x1)/2)*relief.k,(z-(relief.z0+relief.z1)/2)*relief.k]
export const offTable=(u,v)=>[u/relief.k+(relief.x0+relief.x1)/2,v/relief.k+(relief.z0+relief.z1)/2]
// A crown for every place that somebody has been and seen since they last said.
export const surveyor={each:1,most:30}

// --- the boat shop ---------------------------------------------------------
export const shop={planks:12,strokes:3,pay:2,launch:12,daily:4}
export const boatNames=['Second Thoughts','Mostly Dry','The Other One','Ask Honorine','Plank Thirteen','Unsinkable (Again)','Nearly Straight','Tuesday','Good Enough','Splinter','Slightly Haunted','Wet Paint','Her Idea','Small Mercy','The Widow’s Change','Not For Sale']
// How far along the plank the plane was stopped, where 1 is the bench stop.
export const stroke=t=>t>1?'stop':t>.84?'long':t>.6?'fair':'short'
export const strokeSaid={stop:['It hits the stop. Your elbow knows all about it','Too far. Something small and important goes under the bench'],long:['One curl, the whole length of the plank','It comes off in one ribbon. Nobody says anything. It is a good silence'],fair:['A decent curl. Go on a little further','Nearly the whole length'],short:['Dust, mostly','You have made a very short plank’s worth of shavings']}

// --- the scales ------------------------------------------------------------
// One, three, nine and twenty-seven, on either side of the beam, will weigh
// anything up to forty. Nobody believes it until they have done it.
export const weights=[1,3,9,27]
export const loads=[
 {name:'A pike',n:11,prop:'pike',s:1.5,said:'Eleven pounds of pike. He looks heavier. It is the expression.'},
 {name:'Somebody’s cat',n:8,prop:'cat',s:1,said:'Eight pounds of cat. The cat would like it known that it is mostly fur.'},
 {name:'A sack of oats',n:24,prop:'sack',s:.72,said:'Twenty-four pounds. The sack says twenty-five. The sack is always so sure.'},
 {name:'A cheese',n:14,prop:'cheese',s:1.6,said:'Fourteen pounds, and falling. Somebody has been at the back of it.'},
 {name:'A smoked ham',n:17,prop:'ham',s:.8,said:'Seventeen pounds of ham. Everybody in the room has gone quiet.'},
 {name:'A bell with no name on it',n:32,prop:'bell',s:1.15,said:'Thirty-two pounds. It hums, very slightly, when you say so.'},
 {name:'A goose, under protest',n:13,prop:'goose',s:.85,said:'Thirteen pounds of goose. Then twelve. Then the goose is on the beam. Thirteen, let’s say.'},
 {name:'A keg of nails',n:38,prop:'keg',s:.6,said:'Thirty-eight pounds. Two pounds short of a full keg. It is nearly always two pounds.'},
 {name:'One pumpkin',n:20,prop:'pumpkin',s:1.3,said:'Twenty pounds. It was going to be a much larger pumpkin, but then it was September.'},
 {name:'A box of letters',n:5,prop:'case',s:.6,said:'Five pounds of letters. You could swear that some of them weigh more than others.'},
 {name:'An owl. It came with the building',n:4,prop:'owl',s:1,said:'Four pounds. It turns its head all the way round to read the beam for itself.'},
 {name:'A good stone',n:29,prop:'boulder1',s:.17,said:'Twenty-nine pounds of stone. Nobody will say who wanted to know.'}
]
export const weighing={pay:2,daily:4}
export const words=['nothing','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty','twenty-one','twenty-two','twenty-three','twenty-four','twenty-five','twenty-six','twenty-seven','twenty-eight','twenty-nine','thirty','thirty-one','thirty-two','thirty-three','thirty-four','thirty-five','thirty-six','thirty-seven','thirty-eight','thirty-nine','forty']
// at: for each weight, -1 beside the load, 0 on the bench, 1 across from it.
export const tilt=(n,at)=>weights.reduce((s,w,i)=>s+w*(at[i]||0),0)-n

// --- glass -------------------------------------------------------------------
export const blowing={ring:.17,good:[.152,.168],fair:[.125,.1735],full:.19,time:5.2,pay:3,daily:5,most:24}
export const blown=r=>r>=blowing.full?'burst':r>=blowing.good[0]&&r<=blowing.good[1]?'good':r>=blowing.fair[0]&&r<=blowing.fair[1]?'fair':r<blowing.fair[0]?'small':'large'
export const colours=[['sea green',0x5fae96],['bottle green',0x3f7a4a],['smoke blue',0x5b8fb5],['amber',0xd08a34],['clear as rain',0xd9ece8],['plum',0x7a4a86],['ruby',0xb8283a]]
export const hue=n=>{const k=(Math.imul(n+7,2654435761)>>>0)%100;return k<26?0:k<46?1:k<64?2:k<78?3:k<90?4:k<97?5:6}

// --- found things ------------------------------------------------------------
// Two lies and a truth about each. The true ones are true.
export const riddles=[
 {id:'scute',name:'A bony plate with a ridge down it',tell:['A roof tile, from a very small and very serious house.','Armour, off a lake sturgeon. They wear rows of it.','The heel of a giant’s boot. The giant had one leg, so there is only one.'],yes:1,true:'A lake sturgeon wears five rows of these. At the gills they are wide enough to cover the palm of your hand.'},
 {id:'coral',name:'A pale stone, full of tiny wheels',tell:['It is the bottom of a sea. It was here before the lake, and before the trees, and before the fish.','A biscuit. An early one. They had not worked it out yet.','The buttons of a drowned regiment, gone to stone from embarrassment.'],yes:0,true:'About four hundred and fifty million years ago there was a warm, shallow sea here. A few ledges of its limestone are left on the shores of the islands, with its animals still in them.'},
 {id:'runner',name:'A curved steel plate, worn very bright',tell:['Half of a shield. The other half got away.','A skate, for a horse. The horse was willing. The ice was not.','The shoe of a boat that walked. It came off an oak runner.'],yes:2,true:'A boat on oak runners can be hauled from lake to lake with a windlass. The smith shoes the runners. Otherwise there is no oak left by the time she gets to water.'},
 {id:'pipe',name:'A broken stem of white clay',tell:['A whistle for calling geese. It works. That is why it is broken.','A piece of a pipe. The paddlers used to measure the whole country with them.','The bone of a very straight bird.'],yes:1,true:'The voyageurs stopped for a smoke about once an hour, and so they reckoned a journey in pipes. A long lake might be a lake of six pipes. Broken clay stems turn up at nearly every place they ever stopped.'},
 {id:'seal',name:'A lead button with no holes',tell:['The seal off a bale of cloth, from the other side of the ocean.','A coin from a country so poor that everybody had to share it.','A fishing weight for somebody who had given up on fish.'],yes:0,true:'Bales of trade cloth were closed with a lead seal, to show that nobody had been at them. They came up the Ottawa and across this lake by canoe. The seal was cut off, dropped, and stepped on for two hundred years.'},
 {id:'core',name:'A rod of rock, as smooth as a candle',tell:['A candle. It was a very cold church.','The middle of a millstone, kept by a miller who was sentimental about it.','A sample out of the deep rock, cut by a drill that was looking for something else.'],yes:2,true:'The miners on Iron Island bring up long rods of stone. Split one and you may find a purple vein running right through the white.'},
 {id:'stamp',name:'A hammer with a letter on its face, backwards',tell:['It signs logs. One blow in the end of each, and everybody downriver knows whose it is.','It is for knocking on the door of somebody whose name you have forgotten.','A schoolmaster’s. For spelling.'],yes:0,true:'Every lumber company had its own registered mark. It was struck into the ends of the logs with a stamp hammer. When the drives got mixed up on the lake, they were sorted out again by reading the ends.'},
 {id:'haws',name:'A handful of small hard seeds',tell:['Beads, from a necklace that a mouse was making.','Hawthorn. Somebody had them for lunch, a very long time ago, and spat.','Shot. For a very polite war.'],yes:1,true:'Hawthorns line the banks of the La Vase, at the bend where the canoes were carried round. A local historian believed that they had grown from the berries in the voyageurs’ pemmican.'},
 {id:'chain',name:'Two feet of chain, with a bar at the end',tell:['A lead, for a dog called Boiler.','The strongest bracelet on the lake.','It held two logs together, end to end, in a fence that floated round ten thousand others.'],yes:2,true:'Logs cross the lake inside a boom. The outer logs are chained end to end. Break one link and the whole forest goes swimming.'},
 {id:'float',name:'A cedar egg with a hole through it',tell:['It holds up the top of a net. There were miles of them.','Laid by a wooden hen. They are quite rare.','A doorknob, from before anybody had thought of doors.'],yes:0,true:'The cedar eggs keep the head of a net afloat. The stones on the lower line draw it down. Between them the mesh hangs like a wall.'}
]
export const riddling={pay:3,all:25}
export const riddle=id=>riddles.find(r=>r.id===id)
// What it says on the little flags.
export const flagged={
 west:'Oars, spoons, and a boat for a button. Everybody starts here. Some of them get no further.',
 oak:'The trees come right down to the pier, and look at the boats.',
 veil:'If you cannot see it, you have found it.',
 thorn:'Thorns outside, manners inside. Do not mix them up.',
 cairn:'Everything has a price here. They will tell you theirs first.',
 elm:'They hold court under a tree. The tree has never been overruled.',
 lamp:'Glass and green light. Come in on the green. The red is the rocks.',
 saint:'A great many bells, and nobody who can agree what time it is.',
 salt:'Salt, hens, and people who tell very long stories.',
 kiln:'The whole town is warm on one side.',
 rook:'High walls and good eyes. They have already seen you.',
 white:'Three hundred steps. The view is at the other end of them.',
 crown:'The capital. It has more windows than people, and all of them face the square.',
 bell:'You will hear it before you see it. So will everybody else.',
 pine:'The wind lives here. The town only rents.',
 tarn:'Still water, and decoys so good that the ducks have complained.',
 powder:'Look for two black chimneys and two low roofs out on the water. Bring your fire to the chimneys.',
 drift:'It was built out of whatever came ashore, and more keeps coming.',
 ash:'It burned once. They have been polite to fires ever since.'
}
