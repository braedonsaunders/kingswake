// Small things along the shore that nobody put on the chart. Each is a
// landmark like any other, only the size of a tree or a bench. The ground for
// them was found by tools/curios.mjs; +Z looks at the water.
import spots from './curioSpots.js'
const {PI}=Math
const place=(id,o)=>{
 const [x,z,y,yaw,shore]=spots[id]
 return {id,x,z,y,yaw,shore,small:true,build:'curio',what:id.replace(/\d+$/,''),kind:'An odd thing',r:15,view:330,clear:[{x:0,z:0,r:3.6,lawn:true},{x:0,z:.6,r:.9}],...typeof o==='function'?o(shore):o}
}
const on=(...nodes)=>Object.fromEntries(nodes)

// --- a rope, a branch and a lake
const swing=(id,name,line,said)=>place(id,d=>({
 name,line,far:'A rope, hanging from a tree',r:d+16,clear:[{x:0,z:0,r:4,lawn:true},{x:0,z:.5,r:1},{x:0,z:d*.5+3,w:7,d:d+6,lawn:true}],
 solids:[{x:-2.3,z:-.6,r:.36,top:5}],
 marks:[{id:'rope',x:0,z:.4,reach:2.3,label:'Take hold of the rope',fling:{x:0,z:d+9.5},said}]
}))
// --- a tree that has been fishing for years
const lures=(id,name,line)=>place(id,{
 name,line,far:'Something shining in a dead tree',solids:[{x:-.9,z:0,r:.34,top:4}],
 marks:[{id:'lure',x:.4,z:1,reach:2.7,label:'Work one loose',lures:true}]
})
export const lureTree={max:9,every:900,found:[
 ['A red-and-white spoon','Everybody has lost one of these. Everybody.',2],
 ['A frog with no legs','It had legs when it was thrown.',2],
 ['A very large hook','Somebody was being optimistic.',2],
 ['A silver minnow','There are teeth marks along one side, and they are not small.',3],
 ['Nine feet of good line','And a knot in it that somebody’s mother would be ashamed of.',2],
 ['A wooden perch','It is painted better than most perch.',3],
 ['A brass spinner','It still goes round. It seems pleased.',3],
 ['A gold ring on a bent pin','Well, it would have been worth a try.',9],
 ['A bobber','Red on top. White underneath. It has seen things.',2]
]}
// --- somewhere to sit
const bench=(id,name,line,words)=>place(id,d=>({
 clear:[{x:0,z:0,r:3.2,lawn:true},{x:0,z:.3,r:.8},{x:0,z:d*.5+3,w:13,d:d+8,lawn:true}],r:d+12,
 name,line,far:'A bench, facing the water',view:260,solids:[{x:0,z:-.05,w:1.9,d:.5,top:.55}],
 marks:[{id:'seat',x:0,z:.5,reach:2.1,label:'Sit down for a bit',sit:words}]
}))
// --- blueberries
const berries=(id,name,line)=>place(id,{
 name,line,far:'A patch of low blue bushes',clear:[{x:0,z:0,r:5.6,lawn:true}],
 marks:[{id:'patch',x:0,z:.6,reach:3.4,label:'Eat and pick blueberries',berries:true}]
})
// --- logs that turn
const birl=(id,name,line)=>place(id,d=>({
 name,line,far:'A log, tied to a short dock',r:d+16,clear:[{x:0,z:0,r:3,lawn:true},{x:-1.7,z:d*.7,w:2.4,d:d+6,path:true}],
 floors:[{x:-1.7,z:d*.5+2.4,w:1.5,d:d+7,y:.62-spots[id][2]},{x:.35,z:d+4.2,w:.9,d:3.4,y:.17-spots[id][2]}],
 log:{x:.35,z:d+4.2,L:4.4},
 marks:[{id:'log',x:-1.3,z:d+4.2,y:.62-spots[id][2],reach:2,label:'Step onto the log',birl:true},
  {id:'board',x:-2.35,z:d-.5,y:.62-spots[id][2],reach:1.7,label:'Read the slate',board:true}]
}))

export const curios=[
 swing('swing1','The Town Swing','The rope has been replaced four times. The branch has not been looked at.',['The rope remembers you leaving. It does not remember you arriving.','That was further than last time. It was not, but it felt it.','You kept your eyes open. Good.']),
 swing('swing2','The Long One','Somebody has cut a notch in the tree for everyone who let go too late. There are a lot of notches.',['You let go. That is the main thing.','There is a proper way to do that. That was not it.','The lake was colder than it looked, and it looked cold.']),
 swing('swing3','The Quiet Swing','Nobody has worn the grass away here. Whoever swings on it must come by water.',['It is still going, back and forth, without you.','Something under the water got out of the way.','Nobody saw. It was very good, though.']),
 swing('swing4','The Elmwatch Swing','There is a sign on the tree. It says NOT AFTER LUNCH.',['You did not land on anything. That is a good landing.','A loon has seen the whole thing.','You would like to do that again.']),

 place('privy1',{name:'A Small House in the Woods',line:'It has a moon cut in the door. It also, going by the boots, has somebody in it.',far:'A very small house',solids:[{x:0,z:0,w:1.5,d:1.6,top:2.4}],sounds:[{key:'flies',v:.16,r:9}],
  marks:[{id:'door',x:0,z:1.5,reach:2,label:'Knock',talk:{name:'Somebody, inside',title:'Behind a door with a moon in it',nodes:on(
   ['first',{opens:true,need:{not:'privy1'},text:'“Occupied.”',choices:[{say:'Wait a moment, and knock again',to:'still',sound:'knock'}]}],
   ['still',{text:'“<i>Still</i> occupied.”',choices:[{say:'Ask if they are all right',to:'right'},{say:'Knock once more. Quite gently',to:'gently',sound:'knock'}]}],
   ['gently',{text:'“I can tell that that was gentle,” says the door, “and I want you to know that it does not help.”',choices:[{say:'Ask if they are all right',to:'right'}]}],
   ['right',{text:'There is a long silence. It has a certain weight to it. “…Is there anything out there,” says the door, very quietly, “like a <i>leaf?</i>”',choices:[{say:'Push a handful of moss under the door',to:'moss',flag:'privy1',give:{gold:12},sound:'cloth'},{say:'Tell them about the poison ivy',to:'ivy'}]}],
   ['ivy',{text:'“Yes,” says the door. “Thank you. I <i>know</i> about the ivy.”',choices:[{say:'Push a handful of moss under the door',to:'moss',flag:'privy1',give:{gold:12},sound:'cloth'}]}],
   ['moss',{text:'A pause. Then twelve crowns come out from under the door, one at a time, with great dignity. “We need never,” says the door, “speak of this.”',leave:'Walk away, whistling'}],
   ['after',{opens:true,need:{flag:'privy1'},text:'“Occupied,” says the door. Then, in a different voice: “…Oh. It’s <i>you.</i>”',leave:'Walk away, whistling'}])}}]}),
 place('privy2',{name:'The Other Small House',line:'Somebody has nailed the door shut from the outside, and then put a chair against it.',far:'A very small house',solids:[{x:0,z:0,w:1.5,d:1.6,top:2.4},{x:.3,z:1.2,r:.3,top:.9}],
  marks:[{id:'door',x:0,z:1.6,reach:2.1,label:'Listen at the door',talk:{name:'Whoever it is',title:'Behind a door that has been nailed shut',nodes:on(
   ['first',{opens:true,need:{not:'privy2'},text:'You knock. Something in there breathes out, for a very long time. The whole house gets slightly bigger, and then slightly smaller.',choices:[{say:'“Hello?”',to:'hello',sound:'huff'},{say:'Leave it alone',to:'wise',flag:'privy2'}]}],
   ['hello',{text:'It says something. It does not say it in words. A chewed boot is pushed out under the door, as a sort of present.',choices:[{say:'Say thank you, and put the chair back',to:'wise',flag:'privy2',give:{gold:3},sound:'huff'},{say:'Move the chair',to:'no',sound:'creak'}]}],
   ['no',{text:'On the back of the chair, in chalk, in a shaky hand: <b>NO.</b> And underneath, in a different hand: <b>HE WAS VERY POLITE UNTIL I TRIED TO GET IN AS WELL.</b>',choices:[{say:'Put the chair back',to:'wise',flag:'privy2',give:{gold:3}}]}],
   ['wise',{text:'You put it back exactly as it was. Something in there settles down again. It sounds, if anything, comfortable.',leave:'Go quietly'}],
   ['after',{opens:true,need:{flag:'privy2'},text:'It is asleep. The door bulges, and goes flat, and bulges.',leave:'Go quietly'}])}}]}),
 place('privy3',{name:'The Tall Small House',line:'It is the best-kept building for a mile. It has curtains.',far:'A very small house',solids:[{x:0,z:0,w:1.5,d:1.6,top:2.4}],
  marks:[{id:'door',x:0,z:1.5,reach:2,label:'Try the door',talk:{name:'The guest book',title:'On a string, on a nail',nodes:on(
   ['first',{opens:true,text:'It is empty, and very clean, and there is a book on a string. <i>Please say where you are from.</i>',choices:[{say:'Read what the others have put',to:'read',sound:'page'},{say:'Sign it',to:'sign',once:true,flag:'privy3',give:{gold:1},sound:'page'}]}],
   ['read',{text:'<i>“West Reach. Lovely view.”<br>“Cairnmarket. There is no view. It has no window.”<br>“West Reach again. You have to leave the door open.”<br>“Bellsound. Came for the view. Stayed for reasons of my own.”<br>“DO NOT LEAVE THE DOOR OPEN. — The bench across the way.”</i>',choices:[{say:'Sign it',to:'sign',once:true,flag:'privy3',give:{gold:1},sound:'page'}]}],
   ['sign',{text:'You put your name, and where you are from, and then you find that you have written <i>Lovely view.</i> There is a crown on the shelf with a note under it: <i>For whoever fills the lamp.</i> You fill the lamp.',leave:'Close the door properly'}])}}]}),

 lures('lures1','The Tree That Fishes','It leans out over the best water on the point, and it has caught more than anybody.'),
 lures('lures2','Everybody’s Tackle Box','You can hear it before you see it. It tinkles.'),
 lures('lures3','The Glittering Alder','From the water it looks like treasure. It is nearly the opposite.'),

 ...[['sauna1','The Hot House','Four walls, a stove, and a path to the water with only one direction worn into it.'],['sauna2','The Other Hot House','There is a rule painted over the door. It says NO TALKING ABOUT FISH.']].map(([id,name,line])=>place(id,d=>({
  name,line,far:'Smoke from a very small cabin',r:d+15,clear:[{x:0,z:0,w:4.6,d:5.4},{x:0,z:0,r:6,lawn:true},{x:0,z:d*.6+2,w:1.5,d:d,path:true},{x:0,z:d*.5+3,w:8,d:d+4,lawn:true}],
  floors:[{x:0,z:0,w:3,d:3.2,y:.14},{x:0,z:2.3,w:3.4,d:1.6,y:.1}],
  solids:[{x:-1.6,z:0,w:.3,d:3.5,top:2.4},{x:1.6,z:0,w:.3,d:3.5,top:2.4},{x:0,z:-1.7,w:3.4,d:.3,top:2.4},{x:-1.08,z:1.7,w:1.1,d:.3,top:2.4},{x:1.08,z:1.7,w:1.1,d:.3,top:2.4},{x:-.95,z:-.95,r:.42,top:1.2}],
  rooms:[{x:0,z:0,w:3.1,d:3.3,y0:-.5,y1:2.5}],
  marks:[{id:'stones',x:-.5,z:-.35,y:.14,reach:1.6,label:'Ladle water on the stones',sweat:true}]
 }))),

 bench('bench1','The Muskrat Bench','It belongs to a man who hates the view, and comes here every day to say so.',['FOR EVERYBODY WHO SAID IT WAS TOO WINDY HERE. YOU WERE RIGHT.','It is hard to remember what you were in a hurry about.']),
 bench('bench2','The Bench at the End','Somebody has worn two hollows in it. They are quite close together.',['Two sets of initials. The second one took more care.','The light comes across the whole length of the lake to get here.']),
 bench('bench3','The Waiting Bench','People sit here to wait for the boats. One boat, mostly.',['Every plank has a date on it. The last plank is blank.','You could stay until a sail comes round the point. There is always one more.']),
 bench('bench4','The Argument','Two people built this. You can tell which end was whose.',['NORTH END: MINE. SOUTH END: HIS. MIDDLE: NOBODY’S.','The two ends are not the same height. It is still a good bench.']),
 bench('bench5','The Lunch Bench','There is a ring worn in the wood exactly the size of a mug.',['EAT YOUR LUNCH. IT WILL STILL BE THERE.','Nothing at all happens for a while. It is very well done.']),
 bench('bench6','The Pilots’ Bench','Old pilots sat here and marked the young ones out of ten. The scores are still on the arm.',['4. 6. 5. 2. 2. SANK. 7.','Nobody has ever been given a ten. Somebody has written “once” and crossed it out.']),

 berries('berries1','The Blue Patch','There is a path to it. The path is too wide for a person.'),
 berries('berries2','Bellsound’s Secret','Every soul in Bellsound knows where this is, and will tell you that it is somewhere else.'),
 berries('berries3','The Good Patch','Two villages once fought a small war over it. With spoons.'),
 berries('berries4','Second Breakfast','Nobody planted them. Nobody waters them. Nobody has ever got home with a full pail.'),

 place('post1',{name:'The Letter Box',line:'It is a mile from anywhere, and the flag is up.',far:'A box on a post, with a red flag',solids:[{x:0,z:0,r:.12,top:1.4}],
  marks:[{id:'box',x:0,z:.7,reach:2,label:'Open the letter box',talk:{name:'The letter box',title:'To whoever is passing',nodes:on(
   ['one',{opens:true,need:{not:'post1'},text:'One letter. <i>“To whoever finds this. I bet my sister that nobody would open a letter box in the middle of nowhere. You have cost me four crowns. I am leaving them here because if I see her face I will scream.”</i>',choices:[{say:'Take the four crowns',to:'took',flag:'post1',give:{gold:4},sound:'coin'}]}],
   ['took',{text:'You put the flag down. It goes back up.',leave:'Walk on'}],
   ['two',{opens:true,need:{flag:'post1',not:'post1b'},text:'Another letter. A different hand. <i>“I knew you would. I said: people always look. — The sister. P.S. She is telling everyone you are a bear.”</i>',choices:[{say:'Write back that you are not a bear',to:'wrote',flag:'post1b',sound:'page'},{say:'Write back that you are a bear',to:'bear',flag:'post1b',sound:'page'}]}],
   ['wrote',{text:'You write it out twice, because the first one does not look very convincing.',leave:'Walk on'}],
   ['bear',{text:'You do it in big letters, with your left hand, and you eat the corner.',leave:'Walk on'}],
   ['three',{opens:true,need:{flag:['post1','post1b']},text:'It is full of blueberries. There is a note on top. It says <i>“JUST IN CASE.”</i>',choices:[{say:'Have some',to:'ate',heal:20,once:true,sound:'munch'}]}],
   ['ate',{text:'They are very good. You feel seen.',leave:'Walk on'}])}}]}),
 place('post2',{name:'The Bottle Post',line:'Everything that washes up without a name ends up on this shelf, in case somebody comes.',far:'A shelf, on the shore, full of bottles',solids:[{x:0,z:0,w:1.9,d:.5,top:1.7}],
  marks:[{id:'box',x:0,z:.8,reach:2,label:'Look along the shelf',talk:{name:'The shelf',title:'Lost, and not yet found',nodes:on(
   ['one',{opens:true,text:'Eleven bottles, one shoe, a set of teeth, and a card: <i>“If it is yours, take it. If it is not yours, you know that it is not yours.”</i>',choices:[{say:'Read one of the bottles',to:'read',sound:'glass-open'},{say:'Look at the teeth',to:'teeth'}]}],
   ['read',{text:'<i>“Help. I am on an island. It is quite a nice island. There is a tree and a frog. On reflection I do not need help. Please disregard. — P.S. If you have any jam.”</i>',choices:[{say:'Leave some money for jam',to:'jam',cost:{gold:2},once:true,flag:'post2',maps:'umbrella',sound:'coin'},{say:'Look at the teeth',to:'teeth'}]}],
   ['jam',{text:'You put two crowns in the bottle. There is something else down in the neck of it, rolled up very tight: a drawing of a beach, with a cross on it, and in the corner a small, careful picture of a frog.',leave:'Put the cork back'}],
   ['teeth',{text:'They are good teeth. They look as though they were about to say something.',choices:[{say:'Read one of the bottles',to:'read',sound:'glass-open'}]}])}}]}),
 place('post3',{name:'The Complaints Box',line:'It is bolted to a rock. Somebody has thought about this.',far:'A box, bolted to a rock',solids:[{x:0,z:-.2,r:.6,top:1.3}],
  marks:[{id:'box',x:0,z:.8,reach:2,label:'Read the complaints',talk:{name:'The complaints box',title:'All complaints about the lake',nodes:on(
   ['one',{opens:true,text:'<i>“It was wet.”<br>“There is too much of it.”<br>“It was in a different place this morning.”<br>“The big wave. You know the one.”<br>“No complaints. I just like the box.”</i>',choices:[{say:'Complain about the flies',to:'flies',once:true,flag:'post3',sound:'page'},{say:'Say something nice',to:'nice',once:true,flag:'post3',sound:'page'}]}],
   ['flies',{text:'You are halfway through writing it when one lands on the paper. You look at each other. You finish the sentence.',leave:'Close the box'}],
   ['nice',{text:'You write: <i>It was very still this morning, and there was nobody on it, and I did not want to go home.</i> It is not really a complaint. You put it in anyway.',leave:'Close the box'}])}}]}),

 place('tent1',{name:'Do Not Wake',line:'There is a tent, and two very large boots, and they are still attached.',far:'A tent, and a noise',solids:[{x:0,z:-.6,w:2,d:2.6,top:1.8}],sounds:[{key:'snore',v:.8,r:22}],clear:[{x:0,z:0,r:4.6,lawn:true},{x:0,z:-.6,w:2.6,d:3.4},{x:1.9,z:1.6,r:1}],
  marks:[{id:'boots',x:.2,z:1.3,reach:2.3,label:'Nudge a boot',talk:{name:'Whoever is in the tent',title:'A note is pinned to the flap',nodes:on(
   ['first',{opens:true,need:{not:'fish1'},text:'The note says: <b>DO NOT WAKE. HE WILL TELL YOU ABOUT THE FISH.</b>',choices:[{say:'Wake him',to:'one',flag:'fish1'},{say:'Leave him be',to:'be'}]}],
   ['be',{text:'He rolls over. “<i>…this long…</i>” he says, to nobody.',leave:'Creep away'}],
   ['one',{text:'“HM? What? Oh. You want to hear about the <i>fish.</i> Well.” He holds his hands about a foot apart. “It was just there, off the point. It was <i>that</i> long.”',leave:'Say well done'}],
   ['second',{opens:true,need:{flag:'fish1',not:'fish2'},text:'“You’re back! I never told you the <i>half</i> of it.” His hands are now three feet apart. “It towed me. It towed the <i>boat.</i> I saw West Reach go by.”',choices:[{say:'“Last time it was a foot.”',to:'foot',flag:'fish2'},{say:'“Goodness.”',to:'good',flag:'fish2'}]}],
   ['foot',{text:'“That was the <i>eye,</i>” he says.',leave:'You had better go'}],
   ['good',{text:'“I <i>know,</i>” he says. He is asleep again before you have stood up.',leave:'You had better go'}],
   ['third',{opens:true,need:{flag:['fish1','fish2'],not:'fish3'},text:'He has got out of the tent to do it properly. He puts a stone down. Then he walks along the shore, and keeps walking, and gets quite small, and puts down another stone. He comes back out of breath. “<i>That,</i>” he says, “long.”',choices:[{say:'“What did you do with it?”',to:'let',flag:'fish3',give:{gold:15},heal:10}]}],
   ['let',{text:'“Let it go,” he says. He looks out at the water for a while. “You have to let it go. Otherwise people would know how big it was.” He gives you fifteen crowns, for listening. He says that nobody ever stays for the third one.',leave:'Say good night'}],
   ['after',{opens:true,need:{flag:'fish3'},text:'“<i>…both hands…</i>” he says, in his sleep.',leave:'Creep away'}])}}]}),
 place('tent2',{name:'The Late Riser',line:'The fire is out, the coffee is cold, and the sun has been up for hours.',far:'A tent, and a noise',solids:[{x:0,z:-.6,w:2,d:2.6,top:1.8}],sounds:[{key:'snore',v:.6,r:18}],clear:[{x:0,z:0,r:4.6,lawn:true},{x:0,z:-.6,w:2.6,d:3.4},{x:1.9,z:1.6,r:1}],
  marks:[{id:'boots',x:.2,z:1.3,reach:2.3,label:'Look into the tent',talk:{name:'The late riser',title:'Under three blankets and a dog',nodes:on(
   ['first',{opens:true,need:{not:'riser'},text:'“Is it morning?” says the heap of blankets.',choices:[{say:'“It is the afternoon.”',to:'after'},{say:'“Yes.”',to:'yes'}]}],
   ['after',{text:'“Then I have missed it,” it says, with enormous relief.',choices:[{say:'“Missed what?”',to:'what'}]}],
   ['yes',{text:'“Then come back,” it says, “when it isn’t.”',choices:[{say:'“What are you missing?”',to:'what'}]}],
   ['what',{text:'“They wanted me to row. A race. Round the islands. I said I would. I say I will do all <i>sorts</i> of things.” A hand comes out, feels about, and finds a purse. “You go. Here. Be somebody else for me.”',choices:[{say:'Take the purse, and tell them something',to:'done',flag:'riser',give:{gold:10},sound:'coin'}]}],
   ['done',{text:'“Tell them I had a leg,” it says. “It is not a lie. I have two.”',leave:'Let the blankets be'}],
   ['later',{opens:true,need:{flag:'riser'},text:'“Did I win?” says the heap of blankets.',leave:'Say that it was very close'}])}}]}),

 ...[['hitrock1','The Rock Everybody Hits','It is just under the water at the wrong time of year, and there is a list.'],['hitrock2','The Other Rock','They put up a sign so that people would see it. People look at the sign.']].map(([id,name,line])=>place(id,d=>({
  name,line,far:'A board on a rock, with a great deal of writing on it',r:d+14,clear:[{x:0,z:0,r:3,lawn:true},{x:0,z:d*.5+3,w:9,d:d+4,lawn:true}],solids:[{x:0,z:.2,r:.9,top:2}],
  marks:[{id:'list',x:0,z:1.5,reach:2.7,label:'Read the names',roll:true}]
 }))),
 place('treeboat1',{name:'High Water',line:'There is a boat in this tree. It is not a small tree.',far:'A boat, in a tree',tall:7,solids:[{x:0,z:0,r:.5,top:6}],
  marks:[{id:'boat',x:0,z:1.6,reach:2.8,label:'Read the name on the boat',read:['The name on the boat','She is called <b>ONLY A FOOT OR SO</b>.<br><br>There is a mark cut in the trunk, a long way up, with a year beside it, and next to it somebody has written: <i>Tied her up in the evening. Came down in the morning. There was no down.</i>']}]}),
 place('treeboat2',{name:'The Spring They Talk About',line:'The rope is still tied to the dock. The dock is over there. The boat is up here.',far:'A boat, in a tree',tall:7,solids:[{x:0,z:0,r:.5,top:6}],
  marks:[{id:'boat',x:0,z:1.6,reach:2.8,label:'Read the note on the trunk',read:['Nailed to the trunk','<b>FOR SALE.</b> One boat. Dry. Good view. Buyer to collect.<br><br><i>And below it, in a different hand:</i> Does it leak?<br><br><i>And below that:</i> It has not come up.']}]}),
 place('boots1',{name:'The Fence of Boots',line:'One boot on every post. No two of them match. Somebody has been very patient.',far:'A long fence with something on every post',clear:[{x:0,z:0,w:16,d:5,lawn:true},{x:0,z:.4,w:15,d:1.2}],solids:[{x:0,z:0,w:14.4,d:.24,top:1.1}],
  marks:[{id:'boots',x:0,z:.9,reach:7,label:'Look along the fence',talk:{name:'The fence',title:'Forty-one boots, and no feet',nodes:on(
   ['one',{opens:true,need:{not:'boots'},text:'There is a card on the end post. <i>“The lake takes one. It is always one. If you find the other, hang it here, and somebody will come.”</i> Under it is a tally: forty-one boots hung up, and three pairs made.',choices:[{say:'Hang up the odd boot you have been carrying',to:'hung',flag:'boots',give:{gold:5},sound:'cloth'},{say:'Look for your own',to:'own'}]}],
   ['own',{text:'You find yourself checking. You are wearing both of yours. You check again.',choices:[{say:'Hang up the odd boot you have been carrying',to:'hung',flag:'boots',give:{gold:5},sound:'cloth'}]}],
   ['hung',{text:'It was in the mud by the landing, and you have had it for miles, and you did not know why. It is a left. Four posts along there is a right. You move them next to each other. Somebody has left five crowns in the toe.',leave:'Go on, with two feet'}],
   ['after',{opens:true,need:{flag:'boots'},text:'Forty boots. Four pairs made. Somebody has been.',leave:'Go on, with two feet'}])}}]}),

 ...[['bell1','Do Not Ring','There is a bell, and a sign on the bell, and the sign has never once worked.'],['bell2','The Loon Bell','The sign says PLEASE DO NOT. It does not say what happens.'],['bell3','The Answering Bell','The sign says ONLY IF YOU MEAN IT.']].map(([id,name,line])=>place(id,{
  name,line,far:'A bell in a frame, with a sign on it',view:420,solids:[{x:-1.05,z:0,r:.16,top:2.6},{x:1.05,z:0,r:.16,top:2.6}],
  marks:[{id:'bell',x:0,z:.8,reach:2.1,label:'Ring it anyway',ring:true}]
 })),
 place('chess1',{name:'The Game',line:'Two stools, one stump, and a game somebody has walked away from. It is your move.',far:'Two stools at a stump',solids:[{x:0,z:0,r:.42,top:.8}],
  marks:[{id:'board',x:0,z:.8,reach:2,label:'Look at the board',chess:true}]}),
 ...[
  ['sign1','The Honest Signpost',[['ELMWATCH','YOU HAVE JUST BEEN',.3],['HOME','FURTHER THAN IT LOOKS',2.6],['TREES','ALL OF THIS',4.4],['A GOOD PLACE TO FALL IN','HERE',5.9]],'It is right about everything. It is not always kind about it.'],
  ['sign2','The Signpost at the Spit',[['ASHEN SPIT','WHY',.9],['FLIES','YES',2.8],['ANYWHERE ELSE','PLEASE',4.7]],'Somebody put this up on their way out.'],
  ['sign3','Which Way',[['BRINECOURT','THIS WAY',1],['BRINECOURT','ALSO THIS WAY',3.9],['NOT BRINECOURT','UP',2.4]],'Two brothers were each paid to put up a sign, and there was only the one post.'],
  ['sign4','The Small Signpost',[['VEILWATER','15 MINUTES',.5],['VEILWATER IN FOG','A WEEK',.62],['SEA MONSTER','MOSTLY WEDNESDAYS',5.2],['LUNCH','NOT YET',3.3]],'It has been corrected, more than once, by somebody with a brush.']
 ].map(([id,name,boards,line])=>place(id,{name,line,boards,far:'A signpost, pointing at everything',solids:[{x:0,z:0,r:.14,top:3}],
  marks:[{id:'post',x:0,z:.7,reach:2.3,label:'Read the signpost',read:['The signpost',boards.map(([a,b])=>`<b>${a}</b><br><i>${b}</i>`).join('<br><br>')]}]})),
 birl('birl1','The Cache Bay Log','A log, a dock, and a slate with names on it. There is always a log. There is always a slate.'),
 birl('birl2','The Weir Log','You stand on it. That is all. That has been all for a hundred years.')
]
export const curioRanks=[{n:5,title:'Easily Distracted',gold:15},{n:15,title:'Always Takes the Long Way',gold:40},{n:30,title:'Finder of Odd Things',gold:90},{n:curios.length,title:'Keeper of Odd Things',gold:250}]

// The game on the stump. You have white. It is an old trap, and whoever is
// playing black has seen it before, and would like to see it again.
const start='rnbqkbnrpppppppp'+'.'.repeat(32)+'PPPPPPPPRNBQKBNR'
export const chessGame=[
 ['e2e4','You push a pawn out. It is a good, plain sort of move.','e7e5','A pawn has come to meet yours. There is an apple on the other stool.'],
 ['g1f3','The knight comes out over the pawns.','d7d6','A small, careful move. The stump has been swept.'],
 ['f1c4','The bishop goes to where it can see everything.','c8g4','Your knight is pinned to your queen. There is a note, weighted down with a pine cone. It says: “Hm.”'],
 ['b1c3','The other knight. All your people are out now.','g7g6','Hardly a move at all. Beside the board somebody has drawn a very good frog.'],
 ['f3e5','You move the knight that could not be moved. It leaves your queen standing there with nobody in front of her.','g4d1','They have taken your queen. The note says: “Are you SURE?”'],
 ['c4f7','Check. The bishop walks in through the front door.','e8e7','The king has stepped out. There is only one place he could go. The note says: “Oh.” And then: “OH.”'],
 ['c3d5','The second knight. You look at it for a while before you let go. There is nowhere left for him to stand.',null,'']
]
export function chessBoard(n){
 const b=[...start],sq=s=>s.charCodeAt(0)-97+(8-s[1])*8
 const moves=chessGame.flatMap(g=>[g[0],g[2]]).filter(Boolean).slice(0,n)
 for(const m of moves){b[sq(m.slice(2))]=b[sq(m)];b[sq(m)]='.'}
 return b.join('')
}
