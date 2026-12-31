import {room,block,from} from './plan.js'
// A fishing camp on Round Bay: lodge, cabins, a boathouse on cribs and
// something that keeps eating the furniture.
const {PI}=Math
export const lodge={x:0,z:-36,w:14,d:9,y:.32,top:3,doors:[{side:'f',at:-1.4,w:1.5}]}
export const cabins=[{x:-23,z:-31,a:.18,dye:0x7b3b2c},{x:-34.5,z:-26,a:.34,dye:0x2f5d6b},{x:24,z:-31,a:-.18,dye:0x4d6b3a},{x:35.5,z:-26,a:-.34,dye:0xa57a2f}].map(o=>({...o,w:5.6,d:4.6,y:.25,top:2.4}))
export const boathouse={x:-25,z:9,w:10,d:15,y:-.45,top:4,a:0,slip:4.6}
export const shed={x:26,z:-46,a:.5,w:3.2,d:2.6,y:0}
export const den={x:-47,z:-57},fry={x:16,z:-13}
export const dockTop=-.65
const L=room(lodge),B=boathouse,side=(B.w-B.slip)/2
const porch={x:0,z:lodge.z+lodge.d/2+1.5,w:14,d:3,y:.32}
const yes=[{say:'I will keep it in mind.',leave:true}]
export const camp={
 id:'camp',name:'The Camp',kind:'Fishing lodge',big:true,view:1500,far:'Smoke from a stone chimney',tall:18,
 line:'Cabins, cold water, hot fish. Everybody who comes here once has an opinion about how it used to be.',
 rumour:'Up the West Arm there is a round bay with a camp on it. Good beds. Better fish. Ask them what happened to the wagon seat.',
 talk:'The camp on Round Bay',
 x:-34004,z:-1452,y:1.65,yaw:PI/2,r:92,
 shape:[{x:0,z:-32,w:96,d:42,y:1.55,fall:15,mode:'raise'},{x:0,z:-32,w:88,d:36,y:1.62,fall:9},{x:-25,z:15,w:11,d:14,y:-2.8,fall:6.5,mode:'cut'},{x:-2,z:26,w:16,d:36,y:-2.4,fall:8,mode:'cut'},L.cut],
 clear:[{x:0,z:-24,w:78,d:34,lawn:true},{x:0,z:-33.5,w:17,d:16},...cabins.map(c=>({x:c.x,z:c.z,r:4.6})),{x:fry.x,z:fry.z,r:8.6},{x:-2,z:-16,w:2.6,d:24,path:true},{x:7,z:-20,w:16,d:2.2,path:true},{x:-14,z:-24,w:26,d:1.8,path:true},{x:15,z:-24.5,w:26,d:1.6,path:true},{x:-24,z:-12,w:1.8,d:24,path:true},
  {x:-2,z:2,w:9,d:11},{x:-25,z:1,w:13,d:9},{x:shed.x,z:shed.z,r:4},{x:31,z:-15,r:3},{x:9.5,z:-3.6,r:2.6},{x:den.x,z:den.z,r:6},{x:-41,z:-46,w:3,d:26,path:true}],
 beacon:[{x:0,z:-31,y:4,colour:0xffa850,size:7,flame:true},{x:fry.x,z:fry.z,y:1.5,colour:0xff8a38,size:8,flame:true}],
 rooms:[{x:lodge.x,z:lodge.z,w:lodge.w-.3,d:lodge.d-.3,y0:0,y1:4.6},{x:B.x,z:B.z,w:B.w-.4,d:B.d-1,y0:-1.4,y1:4.6}],
 floors:[L.floor,porch,{x:-1.4,z:porch.z+2.1,w:3,d:1.3,y:.32,to:0},
  ...cabins.map(c=>({x:c.x,z:c.z,a:c.a,w:c.w,d:c.d+3.6,y:c.y})),
  // The dock, its head, and the walks either side of the slip.
  {x:-2,z:17,w:2.8,d:44,y:dockTop},{x:-2,z:-6.2,w:2.8,d:3,y:0,to:dockTop},{x:-2,z:39.5,w:17,d:3.4,y:dockTop},
  ...[-1,1].map(f=>({x:B.x+f*(B.slip+side)/2,z:B.z,w:side,d:B.d,y:B.y})),{x:B.x,z:B.z-B.d/2+2,w:B.w,d:4,y:B.y},{x:B.x,z:B.z-B.d/2-2.6,w:3.6,d:5.4,y:.02,to:B.y}
 ],
 solids:[...L.solids,
  ...cabins.flatMap(c=>[block(c,0,0,c.w,c.d,2.6),...[-1,1].map(f=>block(c,f*(c.w/2-.1),c.d/2+1.6,.2,.2,2.4))]),
  ...[-1,-.33,.33,1].map(f=>({x:f*6.9,z:porch.z+1.4,r:.12,y:0,top:2.6})),
  // Inside: the hearth, the long tables and the bar.
  {x:5.9,z:-36,w:1.6,d:2.8,y:0,top:3},{x:-4.2,z:-38.6,w:4.6,d:.8,y:0,top:1.4},{x:1.2,z:-34.2,w:3.4,d:.95,y:0,top:1.1},{x:1.2,z:-37.4,w:3.4,d:.95,y:0,top:1.1},
  ...[-1,1].map(f=>({x:B.x+f*B.w/2,z:B.z,w:.25,d:B.d,y:B.y-2,top:B.y+4})),...[-1,1].map(f=>({x:B.x+f*3.4,z:B.z-B.d/2,w:3.2,d:.25,y:B.y-2,top:B.y+4})),
  {x:B.x-3.6,z:B.z+2,w:1.1,d:4.5,y:B.y,top:B.y+1},
  {x:shed.x,z:shed.z,a:shed.a,w:shed.w,d:shed.d,y:0,top:2.4},
  {x:fry.x,z:fry.z,r:.85,y:0,top:1},{x:fry.x-5,z:fry.z-.4,w:1.1,d:4.6,y:0,top:1},{x:fry.x+4.4,z:fry.z+.5,w:1.1,d:4.6,y:0,top:1},
  {x:31,z:-15.5,w:1.7,d:3.4,a:.4,y:0,top:1.6},{x:den.x,z:den.z-3.4,w:7,d:4,y:-1,top:4}
 ],
 marks:[
  {id:'host',x:-3.2,z:-29.4,y:.32,reach:3,label:'Talk to Odile',talk:{name:'Odile, who keeps the camp',nodes:{
   settled:{opens:true,need:{open:'settled'},text:'“You have not seen a thing chewed in days. I have been sleeping. Do you know what that is worth?”<br><br>She pushes a plate at you without asking whether you are hungry.',choices:[{say:'Eat.',heal:40,to:'more'},{say:'Do you play cards?',card:'odile',once:true,to:'cards'},{say:'What is there to see around here?',to:'around'}]},
   first:{text:'“Boots off or boots on, I stopped caring in the spring. You are looking for a bed, a boat or a story. Beds are full. Boats leak. So.”',choices:[{say:'A story, then. What happened to the wagon seat?',to:'seat'},{say:'What is there to see around here?',to:'around'},{say:'Anything hot to eat?',to:'eat'}]},
   seat:{text:'“You saw that.” She takes a while over it. “Bear. A problem bear, that is the polite name. It had the lids off the stores, it had the cushions off the porch, and Tuesday it sat down beside a perfectly good wagon and ate the seat. Left the wagon.”<br><br>“He comes down behind the ice shed. If you want to be useful, find where he goes and talk him out of it. I do not want him hurt. I want him <i>elsewhere</i>.”',choices:[{say:'I will find him.',flag:'bear',to:'pan'},{say:'That is between you and the bear.',leave:true}]},
   pan:{text:'“Take the pan. He hates the pan.” It is a very dented pan. “Or be nice to him. I tried being nice. It cost me a wagon seat.”',choices:[{say:'Take the pan.',keep:'pan',once:true,leave:true}]},
   around:{text:'“West of here there is a black rock standing in the Arm with water all round it. We tell guests nobody lives there. We have been told to tell guests nobody lives there.”<br><br>“And if you go home through the Narrows, go after dark.”',choices:[{say:'Who told you to tell us that?',heard:['ferrymen','haven'],to:'who'},{say:'I will go and look.',heard:['ferrymen','haven'],leave:true}]},
   cards:{text:'“I <i>am</i> cards,” says Odile. She goes and gets one from behind the clock. It has gold round the edge, and a very good likeness of her on it, and of the pan.<br><br>“A guest painted that, one winter. He was meant to be fishing.” She holds it a bit further away. “I look like I am about to hit somebody.” She is pleased with it. “Go on. I know what I look like.”',end:true},
   who:{text:'“Nobody,” says Odile. “Nobody lives there.”'},
   eat:{text:'“Whatever came out of the bay this morning, in butter. It is always that. Nobody has complained and lived.”',choices:[{say:'Sit down and eat it.',heal:45,to:'more'}]},
   more:{text:'It is very good. You are given more before you can say so.',end:true}
  }}},
  {id:'shipwright',x:-28.7,z:10.4,y:B.y,reach:3,label:'Talk to Ansel',talk:{name:'Ansel, who mends boats',nodes:{
   first:{text:'He does not look up. “Eighty years old. Cedar on oak, every nail copper. Somebody left her upside down behind a barn with a tree growing through her. I have had her three winters. She will be in the water by the ice.”<br><br>“People say that is a lot of work for a boat. I tell them it is not for a boat. It is for <i>this</i> boat.”',choices:[{say:'What happened to the one out there on the bottom?',to:'plug'},{say:'What is this place standing on?',to:'cribs'},{say:'Can I help?',to:'help'},{say:'Why is that boat going round in circles?',to:'circle'}]},
   plug:{text:'“Launched her without the plug.” He sands for a while. “He was a guest. He has launched boats all his life. He told us so while she went down.”'},
   cribs:{text:'“Cribs. You build a box of logs on the ice in March, fill it with rock, and when the ice goes the box goes, straight down, right where you wanted it. That is the idea. It goes where the <i>lake</i> wanted it. Then you build the boathouse to match.”'},
   circle:{text:'“Fell out of her at breakfast. Tiller is lashed, wind is steady.” He considers it. “We tried to catch her. You would be surprised how fast she is. She will stop when the wind does.”<br><br>From the window you can see her go round again.'},
   help:{text:'“Hold that. No. The other end.” An hour goes by. He gives you a small round tin. “Copper nails. My own. For your ship, or your boot, or a bad day.”',choices:[{say:'Thank him.',once:true,give:{wood:6,ore:4},marks:4,leave:true}]}
  }}},
  {id:'cook',x:fry.x+.2,z:fry.z-1.9,y:0,reach:3,label:'Talk to Fenwick',talk:{name:'Fenwick, at the fish fry',nodes:{
   first:{text:'“Stand upwind. Upwind! There. Now you are a guest and not a fish.” The pan is the size of a cart wheel. “Pickerel, pike, perch if the children caught it. Flour, salt, and do not ask me the rest.”',choices:[{say:'What is the rest?',to:'rest'},{say:'I will take a plate.',heal:35,to:'plate'},{say:'I have some food for the pan.',cost:{food:3},once:true,marks:8,to:'gave'}]},
   rest:{text:'“I said do not ask me.” He leans in. “It is lemon. Where do I get a lemon, up here? <i>That</i> is the part I will not tell you.”'},
   plate:{text:'You burn your fingers. Everyone burns their fingers. Someone starts to sing, badly, and someone else tells them the words.'},
   gave:{text:'“Look at that. A guest who brings something. Write that one’s name on the wall.” Later you look, and he has.'}
  }}},
  {id:'guide',x:-6.4,z:38.9,y:dockTop,reach:3,label:'Talk to Wenna',talk:{name:'Wenna, who guides',nodes:{
   night:{opens:true,need:{night:true},text:'“Hear that? No hammer, no axe, no nothing. This is the part they should charge for.”<br><br>Out on the water a loon laughs at the pair of you.',choices:[{say:'Do people really hear music on the lake?',heard:['music'],to:'music'},{say:'Sit a while.',heal:20,leave:true}]},
   first:{text:'“Three days with that lot.” She nods up at the cabins. “They brought nine rods each and one hat between them. They want muskie. Everybody wants muskie. I take them where the pickerel are, and by noon they have forgotten the word.”',choices:[{say:'Where are the pickerel?',to:'spot'},{say:'What is that rock you talk to?',to:'rock'},{say:'Ever get lost out there?',to:'fog'}]},
   spot:{text:'“Where the bottom falls away, at first light or last. A minnow, not a worm. And if someone in another boat asks you, you caught them <i>over there</i>.” She points at nothing.'},
   rock:{text:'“Bow stone. My skiff rides light, so I carry a rock up front. You would be amazed what a difference one good rock makes. You would be amazed what you end up saying to it.”<br><br>“There is a lighthouse keeper out at Gull Rock who takes it further than I do.”',choices:[{say:'Further how?',heard:['gullrock'],to:'further'}]},
   further:{text:'“His have <i>names</i>.”'},
   fog:{text:'“Once. It came down the lake like a wall. White, flat, straight up and down, and we watched it eat the islands one at a time. Then it was us.” She shrugs. “You stop. You ring something. You wait. The ones who row are the ones we go looking for.”'},
   music:{text:'“One week a year. There is a stage up in Keith’s Bay, right on the water, and half the people listening never leave their boats. They just put down an anchor and lie there.” She smiles. “I have never once bought a seat.”'}
  }}},
  {id:'wall',x:-6.2,z:-34.4,y:.32,reach:2.4,label:'Look at the wall of fish',read:['The wall','Forty years of fish, painted on cedar shingles by whoever caught them. Every one is life size, and every one is exactly as long as the shingle.<br><br>Under a pike as long as a person: <i>“SHE WAS BIGGER.”</i><br><br>Under an empty shingle: <i>“YOU SHOULD HAVE BEEN THERE.”</i>']},
  {id:'seat',x:31,z:-13.4,y:0,reach:2.8,label:'Look at the wagon seat',read:['What is left of the seat','There is a bite out of it. Not a torn place, not a chewed place. One bite, clean, about the size of a dinner plate, with the horsehair standing up all round the edge.<br><br>Beside the wagon there is a flattened patch of grass where something heavy sat down to enjoy it.']},
  {id:'sign1',x:27.6,z:-43.4,y:0,reach:2.6,label:'Study the claw marks',read:['The ice shed','Four grooves in the planks, higher than you can reach. The hasp has been taken off neatly and set to one side.<br><br>The prints go along behind the cabins, heading <b>west, past the last cabin and up into the trees</b>.']},
  {id:'sign2',x:-40.5,z:-42,y:0,reach:3,label:'Look at the prints',read:['Prints in the moss','Broad as a plate, toes turned in. Horsehair, here and there. He was not hurrying.<br><br>They go on up between the trees to <b>a heap of rock with a dark place under it</b>.']},
  {id:'bear',x:den.x+1.2,z:den.z+2.6,y:0,reach:4.2,label:'Face the bear',when:s=>!s.open['camp.settled'],talk:{name:'The problem bear',nodes:{
   known:{opens:true,need:{flag:'bear',shut:'settled'},text:'He is much larger than the bite suggested. He is sitting down. There is horsehair on his chin. He looks at you the way a guest looks at someone who has come about the bill.',choices:[
    {say:'Beat the pan and shout.',need:{keep:'pan'},open:['settled'],flag:'bearoff',take:'pan',tells:'$ saw off the problem bear',sound:'pan',marks:14,to:'off'},
    {say:'Put down some food and walk away slowly.',cost:{food:4},open:['settled','tame'],flag:'bearfriend',keep:'horsehair',tells:'$ came to terms with the problem bear',marks:14,to:'friend'},
    {say:'Back away.',leave:true}]},
   first:{text:'There is a bear in there. He is sitting up and he has seen you. He does not seem to think this is his problem.',end:true,leave:'Leave him to it'},
   off:{text:'The noise is unbelievable. The bear gets up with enormous dignity, gives you a look you will remember in the night, and goes over the hill. You can hear him going for some time.',end:true},
   friend:{text:'He eats all of it, including the bag. Then he follows you back at a polite distance, lies down behind the smokehouse, and goes to sleep.<br><br>Nothing at the camp is ever chewed again. Nobody can explain it, and nobody goes behind the smokehouse.',end:true}
  }}}
 ]
}
