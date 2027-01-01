// Places out along the lake that are mostly a story and a view.
const {PI,sin}=Math

// --- Mudgate. A fort in the mud at the west end of the portage, still held.
export const fort={w:36,d:30,gate:3.4}
const wall=(x,z,w,d)=>({x,z,w,d,y:0,top:4.6})
export const lavase={
 id:'lavase',people:'orc',name:'Fort Mudgate',kind:'Ruined fort',big:true,view:1500,far:'Broken palings standing in the mud',tall:9,
 line:'It has been abandoned for a hundred and sixty years. It is also fully manned.',
 rumour:'There is a fort in the mud at Mudgate, where the portage comes down. Nobody told them to stop. Go at night, if you want to see what I mean.',
 talk:'A fort that nobody told to stop',
 x:37668,z:-302,y:0,yaw:-PI/2,r:52,
 shape:[{x:0,z:0,w:44,d:40,fall:16,y:2.1,mode:'raise'}],
 clear:[{x:0,z:0,w:37,d:31,lawn:true},{x:0,z:2,w:9,d:24},{x:0,z:28,w:7,d:28},{x:0,z:16,w:20,d:6},{x:-7.4,z:4.6,r:4.4},{x:-9.4,z:-6,w:12,d:12},{x:6,z:7,r:2.4},{x:-1,z:-6.6,r:4},{x:8,z:-.6,w:12,d:6}],
 beacon:[{x:-7.4,z:4.6,y:3.3,colour:0x7fc4ff,size:5,flame:true,night:true},{x:9.6,z:-6.6,y:8.2,colour:0x8fd0ff,size:4,night:true}],
 floors:[{x:0,z:26,w:2.4,d:22,y:2.0,to:1.0},{x:0,z:39,w:2.6,d:8,y:1.0},{x:9.6,z:-6.6,w:7.4,d:7.4,y:2.2},{x:9.6,z:-6.6,w:7.8,d:7.8,y:5.5}],
 solids:[wall(0,-15,36,.5),wall(-18,-4,.5,22),wall(18,1,.5,28),wall(-10.4,15,15,.5),wall(8,15,12.4,.5),
  {x:9.6,z:-10.2,w:7.4,d:.4,y:2,top:8.4},{x:13.2,z:-6.6,w:.4,d:7.4,y:2,top:8.4},{x:5.95,z:-8.1,w:.4,d:4.2,y:2,top:8.4},{x:11.2,z:-3,w:4,d:.4,y:2,top:5.4},
  {x:0,z:-.2,r:.18,y:0,top:11},{x:6,z:7,r:1.1,y:0,top:3.2},{x:-9.4,z:-9.2,w:2.6,d:1.7,y:2,top:8},{x:-1,z:-7,w:2.2,d:1.1,y:2,top:3}],
 sounds:[{key:'night-wind',x:0,z:0,y:4,r:40,v:.4}],
 marks:[
  {id:'orders',x:3.2,z:13.6,y:2.1,reach:2.3,label:'Read the board',read:['Standing orders','1. The gate is to be held.<br>2. The flag is to be flown.<br>3. <b>The post is not to be abandoned until relieved in writing.</b><br><br>Below, in chalk that the rain has somehow never taken: a tally in fives. It starts at the top left and goes all the way round the back.']},
  {id:'well',x:6,z:5.5,y:2.1,reach:1.9,label:'Look down the well',read:['The well','Mud. Somebody named this place with great care.<br><br>A bucket hangs above it on a new rope. You are fairly sure that it was wet.']},
  {id:'sentry',x:1.5,z:16.6,y:2.1,reach:3.2,label:'Answer the sentry',when:(s,n)=>n&&!s.open['lavase.relieved'],talk:{name:'A sentry, whom you can see through',nodes:{
   first:{text:'“HALT.” The musket is pointed at you. So is the hedge behind it, because it is the same direction and nothing is in the way.<br><br>“Who comes there?”',choices:[{say:'A friend.',to:'friend'},{say:'Nobody.',to:'nobody'},{say:'Do you know what year it is?',to:'year'}]},
   friend:{text:'“Advance, friend, and be counted.” He counts you. “That is one. It has been a slow night.”',choices:[{say:'Who is in command here?',to:'who'},{say:'Do you know what year it is?',to:'year'}]},
   nobody:{text:'“We had a Nobody through at four bells as well.” He makes a mark on a slate. “Busy night for it.”',choices:[{say:'Who is in command here?',to:'who'}]},
   who:{text:'“Captain Amery, at the table. He is waiting for the dispatch.” He drops his voice. “If you have not got the dispatch, do not say <i>dispatch</i>.”',end:true},
   year:{text:'He thinks about it. You watch the thought go all the way through him.<br><br>“Late in it,” says the sentry.'}
  }}},
  {id:'captain',x:-1,z:-4.8,y:2.1,reach:3,label:'Speak with the captain',when:(s,n)=>n&&!s.open['lavase.relieved'],talk:{name:'Captain Amery, of the garrison',nodes:{
   bearer:{opens:true,need:{keep:'letter'},text:'He is on his feet before you have said anything. He is looking at your coat, at the pocket with the letter in it.<br><br>“That is our seal,” says the captain.',choices:[{say:'It was in a canoe, at Frank’s Bay. It is late. I am sorry.',to:'read'},{say:'Not yet.',leave:true}]},
   first:{text:'He has a table, a map, and one candle that burns blue. He does not look up.<br><br>“Has the dispatch come?”',choices:[{say:'What dispatch?',to:'what'},{say:'You could just go.',to:'go'},{say:'No. Not yet.',to:'no'}]},
   no:{text:'“Then we hold,” says the captain, and moves a pin on the map a very little to the left, and then back.'},
   what:{text:'“Our orders. The courier went by canoe from Frank’s Bay. A good man. Wonderful legs. Terrible balance.” For the first time he looks at you. “He would not have been lost. He would only have been <i>late</i>.”',choices:[{say:'I will look for it.',heard:['brigade'],to:'look'}]},
   go:{text:'“The post is not to be abandoned until relieved in writing.” He says it the way that you would say your own name. Then, quieter: “They would go if I told them to. That is the trouble with them. They would go, and then who would they be?”',choices:[{say:'Where is the letter?',to:'what'}]},
   look:{text:'“If you find it,” says the captain, “do not read it first. No. Do. Read it first. And if it is bad, come at noon.”',end:true},
   read:{text:'<i>To the Officer Commanding at Mudgate.<br>Sir: it is over, and has been for some time. You have held longer than anybody asked. Bring your people home. Tell them it was well done.</i><br><br>He reads it. He reads it again. He folds it along the old folds, and then he does not seem to know where to put it.',choices:[{say:'Would you like me to tell them?',to:'tell'},{say:'(Say nothing.)',to:'tell'}]},
   tell:{text:'“No,” says Captain Amery. “Thank you. I should like to.”<br><br>He walks out to the flag. He has to try twice.<br><br>“<b>The garrison will fall out.</b>”',choices:[{say:'(Take off your hat.)',need:{keep:'letter'},open:'relieved',keep:'button',card:'amery',take:'letter',flag:'relieved',give:{gold:30},marks:30,sound:'bell',tells:'$ delivered a letter to Mudgate, a hundred and sixty years late',to:'done'}]},
   done:{text:'It is very quiet. Somewhere someone laughs, and someone tells them to hush, and then nobody tells anybody to hush.<br><br>There is a brass button on the table where his hand was. It is warm.',end:true}
  }}},
  {id:'cards',x:-6.6,z:6.2,y:2.1,reach:2.6,label:'Watch the card game',when:(s,n)=>n,talk:{name:'Two privates, and a game of cards',nodes:{
   after:{opens:true,need:{open:'relieved'},text:'They are still here. Everybody else has gone, and these two are still here.<br><br>“Well,” says one, “it is <i>his turn</i>.”',choices:[{say:'You can go home now.',to:'home'},{say:'Who is winning?',to:'win'}]},
   first:{text:'“Fours,” says one. “You had fours last time,” says the other. “I have <i>had</i> fours,” says the first, “since the king was a boy.”<br><br>There are eleven cards between them. The rest blew away.',choices:[{say:'Who is winning?',to:'win'},{say:'Do you ever sleep?',to:'sleep'}]},
   win:{text:'“He is,” they both say, pointing at each other, disgusted.'},
   sleep:{text:'“We tried it. It is just lying down with your eyes shut.” He plays a four. “<i>You</i> make it look nice.”'},
   home:{text:'“We talked about it. And it turns out that it is mostly this.” He moves over so that there is room for you by the fire, which gives no heat at all. “You want in? We are going to need somebody with cards.”'}
  }}}
 ]
}

// --- The great sturgeon on Sandy Island.
export const spine=x=>({y:3.4+3.3*Math.exp(-(((x-3)/12.5)**2))-1.5*Math.max(0,(-x-9)/12)**1.3-.9*Math.max(0,(x-9)/6),z:-3+1.6*sin(x*.09+.4)})
export const sturgeon={
 id:'sturgeon',people:'gral',name:'The Sandy Island Sturgeon',kind:'Bones on a beach',big:true,view:1900,far:'Something enormous lying on the beach',tall:9,
 line:'The biggest one ever weighed went two hundred and ninety pounds. This is not that one. This is what ate that one.',
 rumour:'On the south side of Sandy Island there is a fish. You will not need directions. You will see it from the boat, and you will go home and not be believed.',
 talk:'A fish as long as a church',
 x:1349,z:1064,y:-.62,yaw:0,r:40,
 shape:[{x:0,z:-4,w:54,d:20,fall:8,y:1.5}],
 clear:[{x:0,z:0,w:58,d:28},{x:0,z:16,w:58,d:16}],
 beacon:[{x:7.4,z:6.6,y:2.3,colour:0xff9a45,size:5,flame:true}],
 floors:[],solids:[{x:13.2,z:-1.6,w:7,d:.9,a:.05,y:1,top:4},{x:13.6,z:-5.4,w:7,d:.9,a:-.05,y:1,top:4},{x:10.6,z:7.8,w:1.7,d:4.6,a:1.2,y:1,top:2.6}],
 marks:[
  {id:'rollo',x:6.2,z:4.9,y:1.5,reach:3.4,label:'Talk to the fisherman',talk:{name:'Rollo, who had one on once',nodes:{
   told:{opens:true,need:{keep:'scute'},text:'“I have been telling them about you,” says Rollo. “In town. I said, there is somebody who <i>believed me</i>. They said, did you get their name?” He shuts his eyes. “I did not get your <i>name</i>.”'},
   first:{text:'He is sitting on a boat that is upside down, looking at a fish that is thirty metres long. He looks like someone who has lost an argument.<br><br>“Mine was bigger,” says Rollo.',choices:[{say:'I believe you.',to:'believe'},{say:'Bigger than that?',to:'bigger'},{say:'What happened to this one?',to:'this'}]},
   bigger:{text:'“I had it on for two days. It towed me from Callander to the Goose Islands and back. It stopped at one point and <i>waited</i> for me.” He holds his hands apart, looks at them, looks at the skeleton, and puts them back in his lap. “There is no way to show anybody.”',choices:[{say:'I believe you.',to:'believe'},{say:'What did you do?',to:'cut'}]},
   this:{text:'“Old age. They go on for a hundred and fifty years, the ordinary ones. This one was here before there was a here.” He thinks. “It came up on the beach by itself. Lay down like a dog. I think it had just finished.”',choices:[{say:'And yours?',to:'bigger'}]},
   cut:{text:'“I cut the line.” He says it as if you had asked something much worse. “It turned round and had a look at me. And I thought, well, one of us ought to.”',choices:[{say:'I believe you.',to:'believe'}]},
   believe:{text:'He looks at you for a long time, to see what kind of joke it is.<br><br>“You do,” says Rollo. “You actually — oh. Well. Here.” It is a plate of bone, the size of your hand, with a star of ridges in it. “That came off <i>mine</i>.”',choices:[{say:'Thank you.',keep:'scute',card:'sturgeon',once:true,marks:10,to:'bye'}]},
   bye:{text:'“Put it in your pocket when you fish. I do not know that it does anything. But they are vain, and I think they come up to look.”',end:true}
  }}},
  {id:'inside',x:0,z:-3,y:1.5,reach:2.6,label:'Look up at the ribs',read:['Inside the fish','It is like standing in a boat that somebody has built upside down and forgotten to plank. The wind goes through in one long low note.<br><br>On the fourth rib along, at the height of a person’s eyes, somebody has cut a row of marks with dates beside them, the way you would to measure a child. They stop at about eleven years old. The last one says <i>TALLER THAN THE TAIL!</i>']},
  {id:'mouth',x:19.4,z:-.4,y:1.5,reach:2.8,label:'Reach into the jaw',once:true,empty:'Sand, and a very surprised crab',prize:'what the great sturgeon swallowed',give:{gold:22},marks:8,maps:['fisher']}
 ]
}

// --- That little island, and what everybody says is on it.
export const gold={
 id:'gold',people:'dwarf',name:'That Little Island',kind:'End of the rainbow',secret:false,view:7000,far:'A rainbow, with one foot on an island',tall:9,
 line:'Everyone who lives here has said it once: there is probably a pot of gold on that little island.',
 rumour:'There is a pot of gold on that little island. I say it every time there is a rainbow, and I have never once gone and looked. Has anybody ever gone and looked?',
 talk:'A pot of gold on that little island',
 x:13192,z:-5664,y:0,yaw:-PI/2,r:30,
 shape:[{x:0,z:0,r:9,fall:8,y:8.6}],
 clear:[{x:0,z:0,r:12,lawn:true},{x:0,z:0,r:5.4}],
 floors:[],solids:[{x:0,z:-1.6,r:1.9,y:7,top:14}],
 marks:[
  {id:'pot',x:0,z:.9,y:8.6,reach:2.7,label:'Look inside the hollow tree',once:true,empty:'The pot is empty. The note is still there, and you read it again',prize:'the pot of gold on that little island. There actually was one',give:{gold:77},keep:'note',marks:25},
  {id:'view',x:5.6,z:4.4,y:8.6,reach:2.6,label:'Sit on the stone',read:['The end of the rainbow','From inside it is only a kind of brightness. The grass has seven colours in it, and so have your hands.<br><br>You can see all of the shore from here, both sides, and every dock on it. You think of all the people looking this way right now, saying <i>there is probably a pot of gold on that little island</i>, and going in to make supper.']}
 ]
}

// --- The Goose Islands. A supply boat burned here, one November.
export const fraser={
 id:'fraser',people:'gral',name:'The November Light',kind:'Memorial',view:1500,far:'A small lamp on a point of rock',tall:7,
 line:'She was carrying the winter for six camps. Some of them got ashore.',
 rumour:'There is a lamp out on the Goose Islands. If you pass at night and it is dark, stop and light it. That is all. Somebody always does.',
 talk:'The lamp on the Goose Islands',
 x:13690,z:-1800,y:0,yaw:0,r:86,
 shape:[{x:0,z:0,r:7,fall:9,y:2.6,mode:'raise'},{x:4,z:56,w:44,d:26,y:-9.2,fall:26,mode:'cut'}],
 clear:[{x:0,z:0,r:12},{x:0,z:18,w:22,d:16}],
 beacon:[{x:0,z:0,y:6.6,colour:0xffc06a,size:9,gate:'lit'}],
 floors:[{x:0,z:0,r:2.6,y:3.05}],solids:[{x:0,z:-.2,r:.75,y:2,top:7}],
 marks:[
  {id:'lamp',x:0,z:1.5,y:3.05,reach:2.6,label:'Light the lamp',when:s=>!s.open['fraser.lit'],talk:{name:'The lamp',nodes:{first:{text:'A cairn of round stones, with an iron lamp on top. It has been filled. Someone has left matches, in a jar, with the lid on tight.<br><br>Cut into the stone: <b>FOR THOSE THE LAKE KEPT.</b> And under it, <i>7 November</i>, and no names, because nobody was ever sure that they had them all.',choices:[{say:'(Light it.)',open:'lit',sound:'match',marks:15,flag:'lamplit',tells:'$ lit the lamp on the Goose Islands',to:'lit'},{say:'(Stand here for a while.)',leave:true}]},lit:{text:'It takes at once. It is not a very big light. You would be surprised how far out you can see it.',end:true}}}},
  {id:'stone',x:0,z:1.5,y:3.05,reach:2.6,label:'Read the stone',when:s=>!!s.open['fraser.lit'],read:['For those the lake kept','<i>7 November.</i><br><br>She was a day out, with flour and oats and pork and forty blankets, and she was close enough to these islands that people heard it. They put boats out. It was late in the year, and the water was what it is late in the year.<br><br>The camps got through the winter. Everybody on this shore sent something. Nobody has ever added up how much, because nobody wanted it back.']},
  {id:'stove',deep:true,x:3,z:52,y:-9,reach:4.4,label:'Look at the galley stove',read:['On the bottom','A stove, a kettle, a row of plates that have stayed exactly in a row. The fish have the rest of it now, and they are taking good care of it.<br><br>There is a brass bell. You could lift it, if you tried.<br><br><b>You leave it where it is.</b>']}
 ]
}

// --- Cache Bay, where the lights are.
export const trail=[[0,-6],[-4,-20],[5,-33],[13,-45],[4,-58],[-9,-67],[-14,-82],[-3,-94]]
const walk=trail.slice(0,-1).map(([x,z],i)=>{const [u,v]=trail[i+1],L=Math.hypot(u-x,v-z);return {x:(x+u)/2,z:(z+v)/2,w:1.7,d:L+1.4,a:Math.atan2(u-x,v-z),y:1.55}})
export const wisps={
 id:'wisps',people:'vesk',name:'The Cache Bay Lights',kind:'Marsh lights',view:1300,far:'A small blue light, moving, where there is no path',tall:6,
 line:'The first sign says not to follow them. The second sign is in better handwriting.',
 rumour:'There are lights in the marsh in Cache Bay, on any clear night. Never follow them. I followed them. Best night of my life.',
 talk:'Lights that want to be followed',
 x:-7851,z:-13586,y:0,yaw:0,r:112,
 shape:[{x:0,z:-46,w:64,d:110,y:.7,fall:22},...trail.map(([x,z],i)=>({x:x+(i%2?9:-9),z:z-3,r:5,fall:4,y:-.7,mode:'cut'})),{x:-3,z:-98,r:9,fall:6,y:1.5}],
 clear:[...walk.map(o=>({x:o.x,z:o.z,r:o.d/2+.4})),...trail.map(([x,z],i)=>({x:x+(i%2?9:-9),z:z-3,r:6.4})),{x:-3,z:-98,r:9},{x:0,z:8,w:8,d:22}],
 beacon:[{x:0,z:-4,y:3.2,colour:0x7fd8ff,size:5,night:true}],
 floors:[...walk,...trail.map(([x,z])=>({x,z,r:1.6,y:1.55})),{x:0,z:5,w:2.2,d:20,y:1.0}],
 solids:[{x:-3,z:-101.6,r:2.3,y:0,top:5}],
 sounds:[{key:'frogs',x:0,z:-30,y:1,r:90,v:.6}],
 marks:[
  {id:'sign',x:1.8,z:-2,y:1.4,reach:2.6,label:'Read the signs',read:['Two signs, on one post','<b>DO NOT FOLLOW THE LIGHTS.</b><br><i>By order.</i><br><br>And, nailed a little below it:<br><br><i>follow the lights</i>']},
  {id:'stump',x:-3,z:-98.4,y:1.5,reach:2.8,label:'Feel inside the hollow stump',when:(s,n)=>!n&&!s.found['wisps.cache'],read:['A hollow stump','It is a very ordinary stump. You feel all the way round it. There is a place at the back where there ought to be something.<br><br>Perhaps it only keeps night hours.']},
  {id:'cache',x:-3,z:-98.4,y:1.5,reach:2.8,label:'Open the cache',when:(s,n)=>n,once:true,empty:'The light goes round you once, and out over the marsh, and comes back',prize:'the cache the bay is named for',give:{gold:26},keep:'wisp',marks:15,maps:['ferris']}
 ]
}
