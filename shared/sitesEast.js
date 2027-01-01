import {houseDog} from './residents.js'
const {PI,sin,cos}=Math
const spot=(a,r,y)=>({x:r*sin(a),z:r*cos(a),y})

// --- Gull Rock. A light on a box of logs, in the middle of everything.
export const tower={foot:4.6,neck:2.75,floor:3.5,gallery:24.6}
export const gullrock={
 id:'gullrock',people:'krell',name:'Gull Rock Light',kind:'Lighthouse',big:true,view:3200,far:'A light turning on Gull Rock',tall:32,
 line:'One man, one lamp, four hundred gulls. The gulls are not all on speaking terms.',
 rumour:'The keeper out on Gull Rock gives names to stones. Do not laugh. Take one with you and see how you like sailing without it afterwards.',
 talk:'The light on Gull Rock',
 x:20383,z:2420,y:0,yaw:PI,r:34,
 shape:[{x:0,z:0,r:15,fall:12,y:1.9,mode:'raise'},{x:0,z:17,w:9,d:10,y:-3,fall:4,mode:'cut'}],
 clear:[{x:0,z:0,r:30}],
 beacon:[{y:tower.gallery+2.7,colour:0xffd9a0,sweep:.33,size:15,reach:3000},{y:5.6,x:0,z:4.9,colour:0xffa54a,size:5,flame:true}],
 rooms:[{x:0,z:0,w:7,d:7,y0:3,y1:7.2}],
 floors:[{x:0,z:0,w:17,d:15,y:3.2},{x:0,z:0,r:4.1,y:tower.floor},{x:0,z:9,w:3,d:4.4,y:3.2,to:1.1},{x:0,z:17,w:3,d:13,y:1.1},{x:0,z:0,r:4.5,hole:2.5,y:tower.gallery}],
 solids:[{ring:4.32,t:.44,y:0,top:8,gaps:[[0,.16]]},{ring:3.6,t:1.7,y:8,top:24.2},{x:0,z:0,r:2.45,y:24,top:32},{ring:4.42,t:.12,y:24.6,top:25.7},
  {x:-2.6,z:-1.9,w:1,d:2.1,y:3,top:4.4},{x:2.7,z:-1.4,r:.62,y:3,top:5},{x:-6.4,z:-4.4,w:3,d:3.4,y:3,top:5.6},{x:6.4,z:-3.6,w:1.7,d:4.6,y:3,top:4.2}],
 marks:[
  {id:'keeper',x:.6,z:-.6,y:tower.floor,reach:2.8,label:'Talk to Tobit',talk:{name:'Tobit, who keeps the light',nodes:{
   crewed:{opens:true,need:{flag:'bowstone'},text:'“How is it going, with the — no, let me guess. You have started saying good morning to it.” He nods as if it is a cough he has heard before. “That is how it starts. Then it is good <i>night</i>.”',choices:[{say:'I would like to change stones.',to:'pick'},{say:'It is going well.',leave:true}]},
   first:{text:'“Mind Prudence.” You have nearly stepped on a rock. It has a cloth under it. “She is not offended. She looks like that.”<br><br>There are rocks on the shelf, on the sill, on the second chair. Each has been washed. Each has, quite clearly, a <i>place</i>.',choices:[{say:'You name the rocks.',to:'names'},{say:'Is it lonely out here?',to:'lonely'},{say:'Was there ever a bigger light than this?',to:'other'}]},
   names:{text:'“A boat wants weight in the bow. Everybody knows that. So you pick up a rock. And you look at that rock every day, and it has been through every bit of weather you have, and it has never once complained about the food.” He shrugs. “You tell me what to call that, if not crew.”',choices:[{say:'Could I have one?',to:'pick'},{say:'I see.',leave:true}]},
   lonely:{text:'“Four hundred gulls,” says Tobit. “I would pay for lonely.”'},
   other:{text:'“Big Manitou. Before my time and before his. It was supposed to turn all night, and one night it did not. I have this one because of that one.” He wipes something that is already clean. “If it ever came back I would be out of a job. I would row over and shake the hand of whoever did it.”',choices:[{say:'How would a person light it?',heard:['nightglass'],to:'how'}]},
   how:{text:'“Three beasts, my grandfather said. And they each want to look at something. That is all he would say. He had been in that tower a long while by himself.”'},
   pick:{text:'“They choose, really. But go on.”<br><br><b>Wilson.</b> Round. Calm. Good in a blow. Has a way of making you explain yourself.<br><b>Prudence.</b> Flat. Expects the worst, and is <i>usually right about shallow water</i>.<br><b>Big Dominic.</b> He is just very heavy. You will feel it in the bow, and so will anyone you run into.',choices:[
    {say:'Wilson.',mascot:'wilson',card:'wilson',flag:'bowstone',to:'wilson'},{say:'Prudence.',mascot:'prudence',card:'wilson',flag:'bowstone',to:'prudence'},{say:'Big Dominic.',mascot:'dominic',card:'wilson',flag:'bowstone',to:'dominic'},{say:'None of them.',leave:true}]},
   wilson:{text:'He carries Wilson down himself and sets him in your bow, a little to the left, and stands back. “There. He likes to see where he is going.” Then, not to you: “You look after them.”',end:true},
   prudence:{text:'“She will not say much. Watch her when the water goes green.” He pats her twice. “She said you would come, you know. She said it would be raining.” It is not raining. “Well,” says Tobit.',end:true},
   dominic:{text:'It takes both of you. The bow goes down a hand. “He has been wanting to travel,” says Tobit, when he can talk.',end:true}
  }}},
  {id:'shelf',x:-1.7,z:-1.9,y:tower.floor,reach:1.7,label:'Look at the shelf',read:['The shelf','Every rock has a card.<br><br><b>Harold.</b> <i>Found at Stormy Point. Bites.</i><br><b>The Twins.</b> <i>Not related.</i><br><b>Old Susan.</b> <i>Survived the winter of the big ice. Would rather not discuss it.</i><br><b>Unnamed.</b> <i>Will not say.</i><br><b>Gerald.</b> <i>Is actually a potato. He does not know. DO NOT TELL HIM.</i>']},
  {id:'up',x:1.6,z:1.9,y:tower.floor,reach:1.6,label:'Climb to the gallery',sound:'wood',go:{...spot(PI*.75,3.5,tower.gallery),yaw:-PI*.25}},
  {id:'down',...spot(PI*.75,3.0,tower.gallery),reach:1.7,label:'Climb down',sound:'wood',go:{x:1.2,z:1.2,y:tower.floor}},
  {id:'log',...spot(PI*1.5,3.2,tower.gallery),reach:1.7,label:'Read the slate by the glass',read:['The slate','WIND SW. LAKE FLAT.<br>WIND SW. LAKE FLAT.<br>WIND W. LAKE FLAT.<br>WIND NW, 20 MINUTES. LAKE <b>NOT</b> FLAT.<br>WIND SW. LAKE FLAT.<br><br>Below, smaller: <i>It goes from glass to six feet in a quarter of an hour. I have timed it. People do not believe me until about the twelfth minute.</i>']}
 ]
}

// --- Duchesnay Falls, down the hill in three white steps.
export const steps=[{lip:-38,y:17.2,to:12,pool:-29.5},{lip:-23.4,y:12,to:7.2,pool:-16.8},{lip:-9.6,y:7.2,to:2,pool:0}]
export const brook=[[2,8],[6,20],[20,38],[42,62],[60,92],[66,122],[62,152],[56,186],[44,222],[36,262],[31,290]]
export const duchesnay={
 id:'duchesnay',people:'elf',name:'Duchesnay Falls',kind:'Waterfall',view:1300,far:'White water coming down through the trees',tall:20,
 line:'Three steps, and behind the last of them, a dry place to stand.',
 rumour:'Follow the creek up from the shore, past Main Channel. It comes down in three steps. Go behind the bottom one. Everybody tells you to look at the front.',
 talk:'Three falls in the woods',
 x:31150,z:-9872,y:0,yaw:0,r:62,
 shape:[{x:0,z:-56,w:44,d:34,y:17.2,fall:14,mode:'raise'},{x:0,z:-22,w:36,d:22,y:9,fall:12,mode:'raise'},
  {x:0,z:-29.4,w:21,d:14.6,y:12,fall:2.4},{x:1,z:-16,w:24,d:13,y:7.2,fall:2.2},{x:0,z:3,w:25,d:24,y:2.1,fall:4.4},{x:0,z:-58,w:3.4,d:40,y:16.5,fall:1.8,mode:'cut'},
  {x:0,z:-29.4,r:3,fall:3.2,y:11.1,mode:'cut'},{x:.6,z:-16.8,r:3.2,fall:3,y:6.2,mode:'cut'},{x:0,z:.8,r:5.6,fall:4.4,y:.5,mode:'cut'},
  ...brook.slice(0,-1).flatMap(([x,z],i)=>{const [u,v]=brook[i+1],L=Math.hypot(u-x,v-z),n=Math.ceil(L/3.4);return Array.from({length:n},(_,k)=>{const t=k/n;return {x:x+(u-x)*t+1.6*sin((i+t)*4.1),z:z+(v-z)*t,r:1.7,fall:2.6,y:1.2-(i+t)*.13,mode:'cut'}})})],
 clear:[{x:0,z:-56,w:9,d:36},{x:0,z:-24,w:22,d:30},{x:0,z:3,w:26,d:26},...brook.map(([x,z])=>({x,z,r:4.4})),...brook.slice(1).map(([x,z],i)=>({x:(x+brook[i][0])/2,z:(z+brook[i][1])/2,r:4.4}))],
 floors:[{x:0,z:-6.9,w:15,d:5.4,y:2.35},{x:0,z:-9.5,w:21,d:8,y:7.02},{x:-8.6,z:-3.4,w:5,d:3,a:.6,y:2.3}],
 solids:[{x:-9.5,z:-9,w:2.4,d:5,y:0,top:7},{x:9.5,z:-9,w:2.4,d:5,y:0,top:7},{x:0,z:-11,w:17,d:1.5,y:0,top:7}],
 sounds:[{key:'falls',x:0,z:-4,y:3,r:120,v:1},{key:'falls',x:0,z:-22,y:9,r:90,v:.7},{key:'brook',x:20,z:40,y:2,r:34,v:.7}],
 marks:[
  {id:'painter',x:11.4,z:9.6,y:2.1,reach:3.4,label:'Talk to Juniper',talk:{name:'Juniper, who is painting it',nodes:{
   first:{text:'“Do not stand in the — thank you.” There are thirty-one canvases against the tree. They are all of the waterfall. They are all good, and they are all turned to the wall.<br><br>“It is the white,” says Juniper. “It is not white. Look at it. It is every colour there is, going past very fast.”',choices:[{say:'They look good to me.',to:'good'},{say:'What is behind it?',to:'behind'},{say:'Why not paint something that holds still?',to:'still'}]},
   good:{text:'“That is a kind thing to say to a person who has been bitten by every blackfly in the district.”',choices:[{say:'Take one, then?',once:true,keep:'canvas',to:'take'}]},
   take:{text:'“Number nine. It is the least wrong.” You have a painting.',end:true},
   behind:{text:'“Behind it?” A long pause. “I have been here eleven weeks,” says Juniper, slowly putting down the brush.'},
   still:{text:'“I did rocks for two years. They were not holding still either. They were just being <i>polite</i> about it.”'}
  }}},
  {id:'cave',x:3.4,z:-8.1,y:2.35,reach:2.4,label:'Open the chest behind the water',once:true,empty:'Wet shelves and an old candle',prize:'what was hidden behind Duchesnay Falls',give:{gold:18},marks:10,maps:['stormy']},
  {id:'names',x:-3.6,z:-8.2,y:2.35,reach:2.2,label:'Read the names in the rock',read:['Behind the falls','Names, cut or scratched or burned, back into the dark as far as the light goes. Some are two hundred years old. Some are fresh.<br><br>Nearly all of them are in pairs.<br><br>In one corner, very small, and alone: <i>I just like it here.</i>']}
 ]
}

// --- Wasi Falls, straight into the lake, with something warm at the top.
export const basins=[{x:-17,z:-21,r:4.2,y:11.9},{x:-23.5,z:-14.6,r:3.4,y:11.2},{x:-18.6,z:-8.4,r:2.9,y:10.6}]
export const wasi={
 beasts:houseDog('hamlet',[],-16,-22),
 id:'wasi',people:'dwarf',name:'Wasi Falls',kind:'Waterfall and hot spring',view:2400,far:'A white ribbon falling into the lake',tall:14,
 line:'Cold water going one way and warm water going the other. Stay in the warm one.',
 rumour:'By Callander the river just walks off the edge of the land. There is a warm pool at the top. It comes up from the old volcano, and it smells like eggs, and you will not care.',
 talk:'A river that falls into the lake',
 x:41402,z:4543,y:0,yaw:PI+.44,r:56,
 shape:[{x:-4,z:-17,w:44,d:26,y:11.1,fall:15},{x:0,z:27.5,w:21,d:53,y:-4.8,fall:4.6,mode:'cut'},{x:0,z:-24,w:4,d:46,y:10.2,fall:2.4,mode:'cut'},
  ...basins.map(o=>({x:o.x,z:o.z,r:o.r+1.2,fall:1.6,y:o.y+.1})),...basins.map(o=>({x:o.x,z:o.z,r:o.r*.5,fall:o.r*.55,y:o.y-1.1,mode:'cut'})),{x:23,z:-1,w:3,d:30,y:.9,fall:4,mode:'cut'}],
 clear:[{x:0,z:-20,w:9,d:46},{x:-20,z:-14,r:10},{x:-17,z:-16,r:15,lawn:true},{x:0,z:12,w:21,d:34},{x:-10,z:-14,w:14,d:3,path:true},{x:12,z:-14,w:16,d:3,path:true}],
 floors:[{x:0,z:-14,w:2.4,d:7,a:PI/2,y:11.9}],solids:[],
 beacon:[{x:-20,z:-14,y:13,colour:0xffa04a,size:7,flame:true}],
 sounds:[{key:'falls',x:0,z:4,y:3,r:190,v:1.15},{key:'spring',x:-19,z:-15,y:11,r:18,v:.7}],
 marks:[
  {id:'keeper',x:-12.6,z:-17.4,y:11.1,reach:3.2,label:'Talk to Petra',talk:{name:'Petra, who minds the pools',nodes:{
   first:{text:'“Boots off, weapons on the peg, no diving, no soup.” She sees you looking. “Somebody tried to make soup.”',choices:[{say:'I would like to soak.',heal:100,sound:'plunge',to:'soak'},{say:'Why is it warm?',to:'warm'},{say:'Why does it smell?',to:'smell'}]},
   soak:{text:'You get in. Every bruise you own files a complaint and then withdraws it. Out past the edge there is only the lake, all of it, going gold and then blue. Someone hands you a cup of something. Nobody says anything for an hour.',end:true},
   warm:{text:'“You are sitting in a volcano.” She lets you have that for a moment. “A dead one. That whole bay, the round one. It blew before there were <i>fish</i>. This is the last bit of it that has not heard.”'},
   smell:{text:'“You stop noticing in ten minutes,” says Petra. “Then you go home, and they notice.”'}
  }}},
  {id:'edge',x:4.6,z:-5.4,y:11.1,reach:2.6,label:'Look over the edge',read:['The edge','It leaves all at once. There is a place, one hand wide, where the river is still a river and has already gone.<br><br>If you jump from here you will live. <b>People do it every summer</b>, and every summer somebody loses their trousers.']},
  {id:'leap',x:4.6,z:-4.2,y:11.1,reach:2,label:'Jump',sound:'plunge',go:{x:4,z:15,y:-.6}}
 ]
}

// --- The Three Sisters, out in the open water, who sing.
export const stones=[{id:'eldest',name:'the eldest',x:-12,z:-3,h:16,r:3.3,start:2,right:0},{id:'middle',name:'the middle one',x:1.5,z:-11,h:12.6,r:2.7,start:0,right:2},{id:'youngest',name:'the youngest',x:12,z:1,h:9.8,r:2.4,start:1,right:3}]
export const sisters={
 id:'sisters',people:'elf',name:'The Three Sisters',kind:'Singing stones',big:true,view:2400,far:'Three stones standing in open water',tall:18,
 line:'Nobody put them there. Everybody is quite clear about that.',
 rumour:'The Three Sisters hum when the wind is right. My aunt says they used to do a proper chord, until the middle one took offence.',
 talk:'Rocks that sing',
 x:35792,z:-1338,y:0,yaw:0,r:40,
 shape:[{x:0,z:-3,r:15,fall:12,y:1.1,mode:'raise'},{x:0,z:16,w:7,d:14,y:-3,fall:5,mode:'cut'}],
 clear:[{x:0,z:-3,r:26}],
 floors:[{x:0,z:14,w:2.6,d:14,y:.95},{x:0,z:0,r:4.4,y:1.35}],
 solids:stones.map(q=>({x:q.x,z:q.z,r:q.r*.86,y:0,top:q.h})),
 beacon:stones.map(q=>({x:q.x,z:q.z,y:q.h*.62,colour:0x9fd8ff,size:9,gate:'chord'})),
 sounds:stones.map((q,i)=>({key:'hum'+i,x:q.x,z:q.z,y:4,r:70,v:.8,gate:'chord'})),
 marks:[
  {id:'verse',x:0,z:2.6,y:1.35,reach:2.4,label:'Read the flat stone',read:['The flat stone','<i>The eldest speaks lowest, as is her right.<br>The youngest speaks highest, and would do it all night.<br>The middle is nearer the youngest than not:<br>so say it to them, and see what you have got.</i><br><br>Strike a stone and she will change her note. Each has four.']},
  ...stones.map((q,i)=>{const d=Math.hypot(q.x,q.z);return {id:q.id,x:q.x*(1-(q.r+.9)/d),z:q.z*(1-(q.r+.9)/d),y:1.2,reach:2.7,label:'Strike '+q.name,steps:4,start:q.start,sound:'note'}})
 ],
 solved:{gate:'chord',test:read=>stones.every(q=>read(q.id)===q.right),keep:'chord',marks:20,give:{gold:20},text:'The Three Sisters are singing · You can hear them from Callander'}
}
