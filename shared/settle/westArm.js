import {taken} from './shantyFolk.js'
import {fishingMark} from '../shanty.js'
import {mooring,relief} from '../corkLine.js'
// The West Arm, where the story starts.
import {FERRY_DECK_Y,FERRY_ID,FERRY_ORIGIN_X,FERRY_ORIGIN_Z} from '../westArmFerry.js'

const westArmFerry={
 id:FERRY_ID,size:'cluster',kind:'Rope ferry',on:'shore',
 name:'Ropers’ Landing',x:FERRY_ORIGIN_X,z:FERRY_ORIGIN_Z,yaw:0,r:48,view:420,detail:225,
 text:'Three families live here. One grows the hemp, one lays the rope and one walks round and round to get you over the water.',
 open:[{x0:110,z0:0,x1:124,z1:0,r:4}],
 sight:[[-12,0,14],[-18,6,12],[6,0,12],[18,0,12],[-7,-9,10],[-11,10,10],[-2,-20,10]],
 buildings:[
  {id:'toll-office',type:'house',x:-7,z:-9,a:.12,name:'The tally house',seed:91,open:true},
  {id:'tea-shed',type:'cookhouse',x:-11,z:10,a:2.65,name:'The Long Kettle',seed:92,open:true},
  {id:'freight-store',type:'store',x:-15.5,z:-1,a:1.57,name:'Line and salt',seed:93,open:true},
  {id:'boathouse',type:'boathouse',x:-2,z:-20,a:1.57,name:'The rope shed',seed:94,open:true},
  {id:'ferry-cabin',type:'cabin',x:-17.5,z:-14,a:.85,name:'The spinners’ house',seed:95,open:true},
  {id:'privy',type:'privy',x:-22,z:6.5,a:1.2,seed:96}
 ],
 props:[
  {id:'yard-bench',type:'bench',x:-3.2,z:4.8,a:-.6},
  {id:'tea-table',type:'table',x:-5.5,z:8.2,a:.18},
  {id:'tea-fire',type:'fire',x:-4,z:11.6,a:0},
  {id:'freight-cart',type:'cart',x:-9.5,z:-1.5,a:.15},
  {id:'yard-woodpile',type:'woodpile',x:-14,z:-10.2,a:.25},
  {id:'walk',type:'ropewalk',x:-.8,z:10.7,a:1.51,w:10},
  {id:'reel',type:'spindle',x:-2.3,z:6.3,a:.1},
  {id:'landing-canoe',type:'canoe',x:2.2,z:-12.8,a:1.35},
  {id:'landing-hemp',type:'hemp',x:-3,z:13.7,a:.1},
  {id:'tow',type:'hemp',x:-2.7,z:14.5,a:1.4},
  {id:'loom',type:'loom',x:-7.3,z:13.8,a:1.55},
  {id:'tar',type:'pitchpot',x:1,z:-7,a:0},
  {id:'tea-lantern',type:'lantern',x:-5.8,z:5.8,a:0}
 ],
 paths:[
  [-22,0,11,0,2.4],[-15.5,-1,-7,-1,1.8],[-7,-6,-4,0,1.6],
  [-11,8,-3,1,1.8],[-14,-12,-7,-8,1.4],[-7,-12,-2,-17,1.4],[-2,3,-2,16,1.7]
 ],
 beasts:[{kind:'dog',x:-2.4,z:3.6,n:1},{kind:'hen',x:-13.5,z:13.2,n:4}],
 finds:[
  {id:'toll-jar',x:-4.22,z:-8.36,y:.79,model:'jar',label:'Look in the tally jar',text:'Four crowns under a handful of hazel sticks. Each stick has been split in two down the middle.',give:{gold:4,oil:1}},
  {id:'winch-grease',x:10.8,z:-2.71,level:FERRY_DECK_Y,model:'stockpot',cover:0xc57642,label:'Lift the rag by the post',text:'A pot of grease and two oak pegs. Someone has carved a little face on each.',give:{grease:1,peg:2}},
  {id:'tea-basket',x:-5.47,z:8.35,y:.8,on:'tea-table',model:'basket',cover:0xe4d8b2,label:'Lift the cloth on the basket',text:'Two hot cakes and a flask of spruce beer. The cakes have left a pair of damp moons on the cloth.',give:{bannock:2,sprucebeer:1}}
 ],
 people:[
  {id:'tarn',name:'Tarn',sex:'m',age:61,craft:'keeper of the ferry',home:'freight-store',
   day:[[6,'toll-office','cuts the tallies'],[9,'freight-store','tends the counter'],[14,[6,1],'counts the crossings'],[19,'toll-office','puts the tallies away']],
   trade:{sells:{food:3,oil:3,grease:2,cloth:3,peg:2,fish:3},buys:{furs:6,wood:4,fish:4}},
   lines:{
    hello:['Wait till the boards lie flat. You’d be surprised how many don’t.','I know your face. Your mother used to pay in fish. Once she made me choose the fish before she’d caught it.'],
    again:['Which bank did you want this time?','You can see the far end of the rope from here. That’s as far as I’ll vouch for.'],
    rain:['Wet hemp shrinks. Hear it creak?'],evening:['I leave a light for the far bank. It gets very far at night.'],
    about:['My two lads walk the bars. At supper they sit on opposite sides of the table out of habit.']
   }},
  {id:'fen',name:'Fen',sex:'f',age:47,craft:'cook',home:'tea-shed',
   day:[[6,'tea-shed','stirs the kettle'],[10,'tea-table','sets out the cakes'],[15,'tea-fire','bakes cakes'],[19,'tea-shed','washes bowls']],
   trade:{sells:{bannock:2,sprucebeer:3,peasoup:3,oatcakes:2},buys:{berries:5,maple:5}},
   lines:{
    hello:['There’s a heel of bread left. I was keeping it for a dog but he’s gone across.','You’ve come from Shanty Bay. Sit down a bit. I’ll tell the others to leave you be.'],
    again:['Hold the bowl in both hands. There’s a crack under the rim.','If you’re waiting for someone, you can wait here.'],
    evening:['My girl’s still at her loom. Bring her in when you go.'],rain:['Scoot up. There’s room for another under here.'],
    about:['Two nights back the dogs all faced west and howled. Then the old rope parted. It lay in the water like a dead eel.']
   }},
  {id:'oss',name:'Oss',sex:'m',age:41,craft:'roper',home:'ferry-cabin',
   day:[[6,'boathouse','sorts the line'],[9,'walk','twists the strands'],[14,'tar','stirs the pitch'],[18,'ferry-cabin','mends a sling']],
   lines:{
    hello:['Hold that end, will you? No, that’s my sleeve.','Three strands. Each one wants to come undone. Lay them together the other way and they’ll hold a ship.'],
    again:['You can let go now.','I’ve got hemp down my back again.'],
    rain:['Let it get wet once and dry once. Then tell me how long it is.'],
    about:['That great rope in the water was my wedding gift to Tarn. He gave me a lifetime of free crossings. I live on this side and so does everyone I know.']
   }},
  {id:'til',name:'Til',sex:'f',age:21,craft:'weaver',home:'tea-shed',
   day:[[6,'landing-hemp','combs the hemp'],[10,'loom','weaves a belt'],[16,'reel','spins thread'],[19,'tea-shed','helps her mother']],
   lines:{
    hello:['The soft bit goes next to your skin. The rest of it holds the lake together.','Have you seen a little grey dog? He goes over in the morning and forgets where he lives.'],
    again:['There’s a knot I can tie with one hand. Here, give me yours.','I’ll be in soon. Did she send you?'],
    about:['A boy on the far bank used to whistle when he wanted bringing over. Sometimes I whistle it back, to see if he’s there.']
   }}
 ],
 jobs:[
  {id:'west-arm-ferry.tallow-sheaves',giver:'oss',title:'The Singing Post',kind:'build',
   offer:'That squeak is the roller on the landing. It’s been singing the same note since dawn. Bring me a pot of grease and take a little oil down to the post, will you?',
   ask:'Quiet the roller for Oss',
   steps:[
    {do:'bring',good:'grease',n:1,to:'west-arm-ferry.oss',
     text:'Oss wipes a thumb along the rim. “That’ll do. Now the peg on the side of the roller. Go easy with the oil.”',log:'Brought grease to Oss.'},
    {do:'mend',good:{oil:1},at:'west-arm-ferry',x:11.6,z:-2.8,label:'Oil the peg',
     text:'The roller turns once more and falls quiet. From well back up the bank you hear Oss finish the tune.',log:'Oiled the roller at Ropers’ Landing.'}
   ],
   reward:{gold:24,bannock:2,sprucebeer:2},after:'You can hear the water under the boards again.'}
 ]
}

// The village the player comes from, two nights after the raid. Annis keeps one fire
// going. Everybody else was taken east through the cut.
const shantyBay={
 id:'shanty-bay',size:'village',kind:'Fishing village',on:'shore',
 name:'Shanty Bay',x:-36548,z:8036,yaw:2.08,r:62,view:640,detail:240,ruin:true,fixed:true,
 household:{size:'curio',why:'Only Annis and Pip are left.'},
 sight:[[-6,34,19],[-15,32,17],[3,31,12],[-30,8,11],[20,19,12]],
 bare:[[-8,28,10]],
 open:[{x:-6,z:28,r:22},{x:6,z:4,r:26},{x:24,z:16,r:20}],
 text:'Eleven houses, one well and a landing stage. There’s a pair of boots outside every door.',
 buildings:[
  {id:'home',type:'house',x:-4,z:-10,a:0,name:'Your house',seed:11,open:true,ruin:.25},
  {id:'annis',type:'cabin',x:23,z:-9,a:-.3,name:'Annis Holt’s cabin',seed:12,open:true,ruin:.15},
  {id:'longhouse',type:'inn',x:-14,z:7,a:.23,w:13,d:9,h:4.5,ridge:4,name:'The moot hall',seed:13,ruin:.57},
  {id:'marlow',type:'house',x:12,z:-24,a:.1,name:'The Marlows’ house',seed:14,ruin:.7},
  {id:'smithy',type:'smithy',x:27,z:10,a:-.5,name:'The forge',seed:15,ruin:.95},
  {id:'netshed',type:'netshed',x:18,z:24,a:.1,name:'The net shed',seed:16,open:true,ruin:.2},
  {id:'boathouse',type:'boathouse',x:-34,z:22,a:0,name:'The boathouse',seed:17,ruin:.9},
  {id:'smokehouse',type:'netshed',x:36,z:6,a:-.8,name:'The smokehouse',seed:18,open:true,ruin:.1},
  {id:'barn',type:'barn',x:-40,z:-7,a:.9,name:'The winter barn',seed:19,ruin:1},
  {id:'rush',type:'cabin',x:4,z:12,door:1.68,a:-.44,seed:20,ruin:.13},
  {id:'gull',type:'house',x:-26,z:16,a:.53,seed:21,ruin:.22},
  {id:'alder',type:'cabin',x:15,z:9,a:-.8,seed:22,ruin:.48},
  {id:'potter',type:'cabin',x:-28,z:3,a:.75,seed:23,ruin:.16},
  {id:'twins',type:'house',x:-17,z:-11,a:.22,seed:24,ruin:.36},
  {id:'north',type:'cabin',x:-9,z:-24,a:.45,seed:25,ruin:.74},
  {id:'birch',type:'cabin',x:7,z:-11,a:-.18,seed:26,ruin:.11},
  {id:'pine',type:'house',x:-34,z:10,a:-.39,seed:27,ruin:.65}
 ],
 props:[
  {id:'landing',type:'jetty',x:3,z:31,to:[5,52]},
  {id:'fire',type:'fire',x:12,z:-3,a:0},
  {id:'well',type:'well',x:-6,z:1,a:0},
  {id:'torn-net',type:'nets',x:-13,z:22,a:.78},
  {id:'float',type:'fishrack',x:2,z:20,a:-.84},
  {id:'shore-net',type:'nets',x:-10.1,z:24.6,a:.64},
  {id:'shore-rack',type:'fishrack',x:-.6,z:22.5,a:-.75},
  {id:'nets',type:'nets',x:27,z:28,a:.2},
  {id:'rack',type:'fishrack',x:33,z:20,a:.4},
  {id:'cart',type:'cart',x:-15,z:-3,a:3},
  {id:'woodpile',type:'woodpile',x:28,z:-12,a:-.3},
  {id:'garden',type:'garden',x:-2,z:-22,a:0},
  {id:'bench',type:'bench',x:15,z:-5,a:-2.2},
  {id:'stones',type:'stones',x:-42,z:14,a:0}
 ],
 paths:[[-4,30,-3,-5,1.5],[0,-4,22,-5,1.2],[0,-4,-25,-7,1.3],[18,20,2,26,1],[22,-5,36,3,1],[-25,-7,-42,-4,1.1],[-5,19,-21,22,1],[-3,1,12,-3,1.1]],
 beasts:[{kind:'dog',x:14,z:-2,n:1},{kind:'hen',x:30,z:-4,n:3}],
 people:[
  {id:'annis',name:'Annis Holt',sex:'f',age:73,craft:'midwife and net-mender',
   looks:'white hair pinned up hard, soot to the elbows, a man’s coat over her nightgown',temper:'dry',
   day:[[6,'fire','keeps the fire'],[21,'annis','sits awake']],home:'annis',
   lines:{
    hello:['You’ve ash in your hair. Leave it. It’s everywhere.','I brought half of them into the world. I know how many there should be.','Mind the well rope. It’s the only one they left us.'],
    again:['Still here. Where would I go?','I talk to the hens. They were never good listeners.'],
    evening:['They came at this hour. I don’t light the lamp before I’ve listened.'],
    rain:['Good. It’ll put out the barn.'],
    winter:['I’ve wintered here on less. Not alone, though.'],
    known:['You eat first. Then you tell me.'],
    trouble:['Put that away. I’ve seen enough of them this week.'],
    about:['Shanty Bay had a wall of rock at its back door since my grandmother’s day. Nobody came in and nobody much went out. We thought that was the lake being unkind to us.']
   }},
  {id:'pip',name:'Pip Marlow',sex:'m',age:10,craft:'the smith’s boy',
   looks:'soot in both ears, a wool mitten on one hand only',temper:'watchful',
   day:[[6,'smokehouse','keeps out of sight'],[12,'landing','looks at the water'],[18,'smokehouse','keeps out of sight']],home:'smokehouse',
   lines:{
    hello:['I can see the whole bay from in here. I didn’t come out. I want you to know I thought about it.','Wren says I can hold my breath longer than anybody.'],
    again:['I counted the boats. I can show you with stones.'],
    evening:['You’re staying tonight? You don’t have to talk.'],
    rain:['It drips on the trout. It drips on me as well.'],
    winter:['If it freezes we could walk. They’d have to stop for the ice. Wouldn’t they?'],
    known:['Did you find any? The red wool?'],
    trouble:['Not here! Annis is asleep!'],
    about:['There’s eleven houses. Ours is the one with the anvil. It was.']
   }},
  ...taken
 ],
 finds:[
  {id:'axe',x:18,z:22,y:.9,label:'Look under the nets',text:'Under the herring net you find two days’ smoked trout and a roll of linen. A neat red stitch holds the bundle shut.',give:{food:4,dressing:2}},
  {id:'doll',x:12,z:-22,y:.6,label:'Lift the floorboard at the Marlows’',text:'Three pennies, a fish hook and a wooden duck. Wren’s hoard. You put the duck back.',give:{gold:3}}
 ],
 jobs:[
  {id:'shanty.line',main:1,giver:'wren',title:'A Bend in the Willow',kind:'build',
   offer:'“Will you fish with me? Pip says the perch have all gone to live under his bed.”',
   ask:'What shall we use for a rod?',
   steps:[
    {do:'ask',who:'shanty-bay.wren',personal:true,
     text:'Wren holds up a hook no bigger than a fingernail. “I got that out of Pip’s ear. He wants a share of everything it catches.” She unwinds a length of red wool from her mitten. “Find a willow switch by the well. I’ll show you how to tell when they bite.”',
     log:'Wren has a hook. There are willow switches beside the well.'},
    {do:'find',at:'shanty-bay',x:-5,z:2,r:3,personal:true,label:'Bend a switch from the well basket',give:{wood:1},
     text:'One cracks before the ends meet. The next bends into a hoop and springs straight again. A good tip, thin as a quill.',
     log:'A springy switch. Back to the rack to tie on the line.'},
    {do:'mend',at:'shanty-bay',x:2,z:21,r:3,good:{wood:1},personal:true,label:'Tie the hook and wind the rod',
     text:'Three turns round the tip. The hook hangs a hand below the float. Wren ties a red thread to the line just where it touches the water.',
     log:'I made a willow rod. Wren marked the line with wool from her mitten.'}
   ],reward:{},after:'“When the red goes under, pull. Tell Marrow you’ll need a boat. Tell him I said a dry one.”',next:'shanty.canoe'},
  {id:'shanty.canoe',main:1,giver:'marrow',title:'The Dry Half',kind:'build',
   offer:'“What does Wren want with my best barrel?”',ask:'A boat, actually.',
   steps:[
    {do:'ask',who:'shanty-bay.marrow',personal:true,
     text:'“A dry one, did she say? I’ve raised six children in a house that leaks and now she wants a dry boat.” Marrow lays out a roll of bark. “Ask Betsy Tally for two pairs of cedar ribs. Mind you tell her the length of your legs.”',
     log:'Betsy Tally bends the cedar for Marrow. I need two pairs of ribs.'},
    {do:'ask',who:'shanty-bay.betsy',personal:true,
     text:'Betsy hooks a length of string round your heel and draws it up to your knee. “There. If you want room for both legs, tell Tom you need two short ribs with one nick, two long with two. And ask him how he knows which end goes first.”',
     log:'Betsy measured me with string. Tom Tally has the ribs. Ask which end goes first.'},
    {do:'ask',who:'shanty-bay.tom',personal:true,
     text:'“Whichever end gets to the water first.” Tom looks over at his sister. “Did she laugh?” He knocks twice on a hollow log. An answering knock comes before he can lift his hand.',
     log:'Two short ribs with one nick. Two long with two. Pick them out by the boathouse.'},
    {do:'find',at:'shanty-bay',x:-24,z:26,r:4,personal:true,label:'Sort the cedar ribs by the nicks',give:{wood:4},
     text:'The short pair nest inside the long ones. On the underside of each, where only the fish will see it, somebody has cut a little smiling face.',
     log:'Two pairs of ribs. Marrow has the bark at the net shed.'},
    {do:'mend',at:'shanty-bay',x:16,z:27,r:4,good:{wood:4},personal:true,label:'Set the ribs and lash the gunwales',
     text:'The ribs go in sideways. Turned upright, they stretch the bark taut as a drum. Marrow kneels on one end while you lace up the other.',
     log:'The hull holds its shape. Seal the seams on the beach.'},
    {do:'find',at:'shanty-bay',x:3,z:31,r:4,personal:true,label:'Press pitch into the seams and launch',
     text:'You thumb warm pitch into the last fold and push off. The canoe rides high. After a moment Marrow takes his hat out of the bottom and puts it back on his head.',
     log:'My first canoe is afloat. A dry one.'}
   ],reward:{},after:'“Take her out to the perch ground. Leave the pier behind you and let her come to rest before you cast.”',next:'shanty.watch'},
  {id:'shanty.watch',main:1,giver:'wren',title:'The Perch Ground',kind:'mystery',
   offer:'“Pip gets the first perch. I get the second.”',ask:'And the third?',
   steps:[
    {do:'find',...fishingMark,r:45,afloat:true,personal:true,label:'Paddle to the perch ground and cast the line',
     text:'The wool lifts and falls. Then all the gulls leave the roofs at once.',
     log:'I was fishing off Shanty Bay when the sky went dark.'}
   ],reward:{},after:'Smoke over Shanty Bay. Get back to the landing.',next:'shanty.morning'},
  {id:'shanty.morning',main:1,giver:'annis',title:'The Morning After',kind:'mystery',
   offer:'Annis does not get up. “The light came through first. Black as the inside of the stove. Then the lake broke its back. Where the wall had been since my grandmother’s day there was water. Their boats were in the bay before the dust was down. They took twenty-three of us. Me they left. Not worth the rope, I heard one say.”',
   ask:'I will look around.',
   steps:[
    {do:'find',at:'shanty-bay',x:-4,z:-5.4,r:4,label:'Look at the door of your house',
     text:'The door has been lifted off its pins and leaned against the wall, almost carefully. Somebody has drawn a ring on the post in chalk, with a dot inside it. You look up the lane. Every house has a door. Only yours has a ring.',
     log:'Somebody marked my door with a chalk ring. No other house has one.'},
    {do:'ask',who:'shanty-bay.pip',
     text:'“I was in with the fish. I saw through the slats.” He talks to the floor. “They had a bit of grey stone on a string. They pricked everybody’s thumb and held it to the stone. Mostly it didn’t do anything. Then it was Wren’s turn and it lit up. They wrapped her in a blanket and carried her down to a boat like she was made of glass.” He pulls at his one mitten. “There was one in a grey hood. His breath didn’t show. Everybody else’s did. He asked where you were. He asked by name.”',
     log:'Pip saw it. They tested everybody’s blood on a grey stone. It lit up for his sister Wren. They were looking for me too.'},
    {do:'mend',at:'shanty-bay',x:12,z:-3,r:5,good:{wood:4},label:'Build up the fire for Annis and Pip',
     text:'You stack it square, the way your father did. Annis watches you do it. “That’ll see us through to Thursday,” she says. “Your canoe’s still there. They thought it was driftwood.”',
     log:'Annis and Pip have firewood for a few days. My canoe is at the landing.'},
    {do:'ask',who:'shanty-bay.annis',personal:true,give:{ore:1,wood:1},
     text:'“Twenty-three.” Annis unfolds her apron. In it lies a strip of iron, still hot. “They broke the Cut with black light. Took the whole street away in chains. I found this in the ashes of the forge. Pip’s father was beating out a blade. Finish it. Then go and find them.”',
     log:'Annis counted twenty-three taken. The smith left one blade unfinished.'},
    {do:'mend',at:'shanty-bay',x:25,z:14,r:4,good:{ore:1,wood:1},personal:true,label:'Hammer out the blade and fit a grip',
     text:'The last heat in the coals is enough. A dozen blows bring the edge down fine. You quench it in the rain barrel and drive the tang through a handle of ash.',
     log:'I finished the smith’s cutlass. The way to the Cut lies open.'}
   ],
   reward:{food:6,dressing:1},after:'“Twenty-three,” says Annis. “I’ll know if you bring me twenty-two.”',next:'shanty.cut'},
  {id:'shanty.cut',main:1,giver:'annis',title:'Through the Rock',kind:'bandits',
   offer:'“They went out the way they came in. There’ll be something left lying about. There always is, with people in a hurry.”',
   ask:'I am going to the cut.',
   steps:[
    {do:'clear',at:'big-cut',x:-4,z:6,who:'Scavengers',n:3,grade:1,r:44,
     text:'',log:'Three scavengers were picking over the camp at the Big Cut. They are not any more.'},
    {do:'find',at:'big-cut',x:26,z:16.4,r:3.5,label:'Look at the drilled boulder',
     text:'Somebody drilled it first. The holes go in by the dozen, neat as a comb and slanting to the left. But no powder did the rest. Black glass runs down from the lip of each hole, like candle wax. All on the lake side. You can see where the light struck. It is still warm.',
     log:'The Big Cut was drilled by somebody who knew how. Then something melted the rock. That was not powder. For thousands of years the Cut bound our Will. Now it is open.'},
    {do:'ask',who:'big-cut.dorn',
     text:'“Left-handed, aye. That’s my drilling.” The dwarf holds up the hand with the iron on it. “Forty of us they hired at Hammer Point. Good money for a harbour, they said. When we saw the houses on the other side I put down my tools, so they put me on this. I never fired a charge. None of us did. The fellow in grey sighted along the row. Up went his flag. Something up in the cloud answered. Took the teeth off my saw. Look. Still got the saw.” He points with it. “See those net stages across the water? Ask Sella what came out of that cloud.”',
     log:'Dorn Flint drilled the cut for wages. The man in grey gave a signal. Something in the cloud fired. Dorn pointed east to Corkwater. Check the thorn bush first. Then take the canoe east to the long pier and ask for Sella.'},
    {do:'find',at:'big-cut',x:-5,z:15.5,r:5,label:'Look at the thorn bush by the water',
     text:'A strand of red wool, tied in a bow. Not caught. Tied. Wren has one red mitten, and she has started to unpick it. The two loose ends point to the net stages at Corkwater.',
     log:'Wren is leaving red wool behind for me to follow. Take the canoe east to Corkwater’s long pier.',winterLog:'Wren is leaving red wool behind for me to follow. Paddle east along the dark water to Corkwater’s long pier.'}
   ],
   reward:{gold:12,ore:4},after:'Dorn is rubbing his wrist when you go. “If you meet my brothers at Hammer Point,” he says, “tell them not to take the next job.”',next:'corkwater.line'},
  {id:'still.witness',main:1,giver:'west.court',title:'The Line That Isn’t There',kind:'mystery',
   offer:'“I saw them,” says Kit Gannet, before you have said a word. “I’ve been waiting for somebody to come and ask.”',
   ask:'Tell me what you saw.',
   steps:[
    {do:'ask',who:'west.court',
     text:'“Third hour of the night. Something took the stars away. One end of the sky to the other. A boat came in under it for water. I hailed her. A voice said, go back to sleep. So I did. I want you to understand that. I lay down in this chair, and I slept till noon, and I have not slept for eleven years.” Kit tears a page out of the logbook for you. The line for that night is in a stranger’s hand. One word. Nothing.',
     log:'Kit Gannet saw a boat come in for water under the iron ship. A voice told Kit to sleep, and Kit slept.'},
    {do:'ask',who:'west.local',
     text:'“They dragged a water hose through my brother’s nets. Look what somebody tied to the mesh.” Nell has kept the piece. There’s a little bow of red wool in it. “He says they turned north of the islands, for Sylhaven. The other end’s on the mooring. Take the skiff out. If he’s left his knife in it again, it’s mine.”',
     log:'Wren tied a red bow. The iron ship turned towards Sylhaven. Search the water boat’s mooring.'},
    {do:'find',afloat:true,...mooring,r:6,label:'Lift the cut net from the mooring',
     text:'There is a knife in it. On the blade, scratched through the rust, a number. A little lead ticket on the net has the same number. LEW HART. LUNGEHOLD. LOT 23.',
     log:'Lew Hart was selling their loot in Lungehold. Take the west waters north to him.'}
   ],
   reward:{food:4},after:'You tuck the lead ticket inside Kit’s logbook page. At last there’s something on it.',next:'drift.things'},
  {id:'still.boat',main:1,boat:1,giver:'west.market',title:'A Boat for a Button',kind:'wager',
   offer:'“Lot forty-one. One sloop, one sound sail and ten lengths of timber. The patch is sound too. I put it on. Left on my beach by somebody who went out to look at a light. No bids. I have been standing here since breakfast.”',
   ask:'I will give you a button for it.',
   steps:[
    {do:'choose',who:'west.market',label:'Bid on Osric Grey’s boat',
     text:'“Lot forty-one,” says Osric Grey, to nobody. “One sloop, one sound sail and ten lengths of timber. The patch is sound too. I put it on. Left on my beach by somebody who went to look at a light on the water. No bids so far.” Osric sees you. “What have you got?”',
     options:[
      {say:'A button. They took the rest.'},
      {say:'What is wrong with the boat?',then:[
       {do:'ask',who:'west.market',text:'“Nothing at all. That is what worries people.” Osric looks at your hands, and at the soot on them. “What have you got? A button? I am bid one button.”'}]}
     ]}
   ],
   reward:{wood:10,food:4},after:'“Going once.” Osric looks up and down the pier. “Going twice. Sold, to the one with the wet boots. She’s called Daybreak. If she pulls to the left, so do I. You will like her.”',next:'oak.stone'},
  {id:'still.colours',giver:'west.local',title:'The Borrowed Fir',kind:'mystery',requires:['still.boat'],
   offer:'“The relief boat borrowed my big soup pot. People keep giving me money for it. I’d sooner have the pot.”',
   ask:'What became of the boat?',
   steps:[
    {do:'ask',who:'west.local',
     text:'“I saw her roll. The mast went first, then the fir on the flag. Go out past the mooring and listen. That lid has never fitted. My brother made it.”',
     log:'Row past the mooring to the relief wreck. Listen for Nell’s loose lid.',winterLog:'Follow dark open water past the mooring to the relief wreck. Listen for Nell’s loose lid.'},
    {do:'find',afloat:true,...relief,r:6,label:'Free the pot from the gunwale',
     text:'The next wave lifts the lid. Inside, wrapped in the elven flag, is a little spoon. The handle has been bent round to fit a hand much smaller than yours.',
     log:'Take the pot and the folded fir back to Nell Hake.'},
    {do:'ask',who:'west.local',
     text:'“That’s mine. That’s my pot.” Nell has both hands round the spoon. “You take the fir. Hoist it on the sloop before they see you. Keep it up until you’re well past the lamps.”',
     log:'At the Sloop’s helm open Orders with Tab or the wheel. Choose Elven fir. Sail between the lamps at Warren Bay.',winterLog:'At the Sloop’s helm open Orders with Tab or the wheel. Choose Elven fir. Follow dark water through the lamps at Warren Bay.'}
   ],
   reward:{food:2},after:'Nell puts the spoon in her apron. You hear it knock against the knife.'},
  {id:'still.smoke',giver:'west.market',title:'Smoke on an Empty Shore',kind:'build',
   offer:'“The last owner had a notion. Find a shore with good black earth and nobody on it. Light a fire, and see who comes. Half this lake is sitting in other people’s kitchens since the raids, waiting to see some smoke. The notion was sound. The owner bought a second hat instead.”',
   ask:'I will light it.',
   steps:[{do:'settle',text:'',log:'I have lit a fire of my own. Somebody will see the smoke.'}],
   reward:{gold:12,wood:10},after:'Somebody saw the smoke. Whoever had that boat before you never found out that they would.'}
 ]
}
// What is left of the raiders' camp, on the shore at the lake end of the cut. The
// cut is the real one: nothing here may shape its ground.
const bigCut={
 id:'big-cut',size:'camp',kind:'Raiders’ camp',on:'shore',
 name:'The Big Cut',x:-35400,z:4946,yaw:3.14159,r:34,view:620,detail:410,wild:true,
 bare:[[0,0,17],[14,10,9],[26,18,7]],
 household:{size:'post',why:'The raiders left Dorn behind.'},
 text:'Until three nights ago this was the end of the lake.',
 buildings:[
  {id:'tent',type:'bigtent',x:1,z:-2,a:.2,name:'The raiders’ tent',seed:31,open:true},
  {id:'store',type:'leanto',x:12,z:-7,a:-.3,name:'Drill store',seed:32,open:true}
 ],
 props:[
  {id:'fire',type:'fire',x:5,z:7,a:0},
  {id:'crates',type:'crates',x:9,z:1,a:.4},
  {id:'barrels',type:'barrels',x:-14,z:1,a:.1},
  {id:'post',type:'hitch',x:12,z:5,a:0},
  {id:'sledge',type:'sledge',x:-16,z:-6,a:1.2},
  {id:'stones',type:'stones',x:26,z:15.6,a:0,custom:'drill-face'}
 ],
 paths:[[2,3,5,16,1.6],[6,8,25,18,1.3]],
 beasts:[],
 people:[
  {id:'dorn',name:'Dorn Flint',sex:'m',age:58,people:'dwarf',craft:'driller, lately unemployed',
   looks:'grey in the beard, rock dust in everything else, an iron cuff on the left wrist',temper:'blunt',
   day:[[6,'post','works at his chain'],[21,'store','sleeps badly']],home:'store',
   lines:{
    hello:['Best bit of drilling I ever did. I wish it was somewhere else.','If you hear a drum on the water, get under something.'],
    again:['I’ll go home when I’ve worked out what to say.'],
    evening:['You can feel it in the rock after dark. It hasn’t finished cooling.'],
    rain:['Listen to it hiss.'],
    winter:['Ice won’t hold here. The stone’s too warm.'],
    known:['Any word of them?'],
    trouble:['I’ve a hammer and nothing to lose, friend.'],
    about:['Hammer Point, born and bred. Flint and Sons. I’m one of the sons.']
   }}
 ],
 finds:[
  {id:'chest',x:-1,z:-4,y:.5,label:'Open the pay chest',text:'Wages for forty drillers, in forty little bags. Nobody came back for them. You find two that were dropped.',give:{gold:14}}
 ],
 jobs:[]
}

export default [shantyBay,bigCut,westArmFerry]
