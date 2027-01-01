import {houseDog} from './residents.js'
// Iron Island, and the brigade in Frank's Bay.
const {PI}=Math

// --- The Iron Island working, dug into the throat of a very old volcano.
// Six signs go round each ring. The one at the top is the one that counts.
export const signs={outer:['pine','loon','moon','fish','sun','bear'],middle:['bear','sun','pine','loon','moon','fish'],inner:['moon','fish','sun','pine','bear','loon']}
export const wheels=[['outer',-3.3,1,'sun'],['middle',0,3,'fish'],['inner',3.3,0,'bear']].map(([id,x,start,want])=>({id,x,start,right:signs[id].indexOf(want)}))
export const cave={x:0,z:-7,r:9.4,h:7.4,back:-16.6,door:3.5}
export const heart={x:0,z:-26,r:7.2,h:9}
export const mine={
 id:'mine',people:'dwarf',name:'The Iron Island Working',kind:'Old mine',big:true,view:1200,far:'A mine mouth in the side of Iron Island',tall:12,
 line:'Compasses do not work here. They have not for five hundred and seventy million years.',
 rumour:'Do not steer by compass past Iron Island. It turns round and round like a dog lying down. Somebody dug in there once to find out why.',
 talk:'The place where compasses go round',
 x:2099,z:-2335,y:0,yaw:-PI/4,r:52,
 shape:[{x:0,z:-14,r:22,fall:16,y:11.5,mode:'raise'},{x:0,z:27,w:20,d:18,y:3,fall:7},{x:cave.x,z:cave.z,r:cave.r-.4,fall:1,y:3},{x:0,z:9,w:3,d:22,y:3,fall:1},{x:0,z:-18,w:4,d:5,y:3,fall:.8},{x:heart.x,z:heart.z,r:heart.r-.4,fall:1,y:3}],
 clear:[{x:0,z:-14,r:20},{x:0,z:22,w:20,d:28},{x:0,z:7,w:7,d:12},{x:0,z:42,w:5,d:20,path:true}],
 beacon:[{x:1.9,z:20.6,y:5.4,colour:0xffb35a,size:5,flame:true},{x:-7,z:27,y:4,colour:0xff9a45,size:4,flame:true}],
 rooms:[{x:0,z:-7,w:18,d:18.6,y0:2,y1:11},{x:0,z:9.4,w:3.4,d:15,y0:2,y1:6.4},{x:0,z:-25,w:14,d:16,y0:2,y1:13}],
 floors:[],
 solids:[{x:-2.1,z:9.5,w:.8,d:17,y:2,top:9},{x:2.1,z:9.5,w:.8,d:17,y:2,top:9},{x:0,z:-17,w:6.4,d:1,y:2,top:11,gate:'heart'},{x:-3.6,z:-18.2,w:3,d:4,y:2,top:12},{x:3.6,z:-18.2,w:3,d:4,y:2,top:12},
  {ring:cave.r+.55,t:1.2,x:cave.x,z:cave.z,y:2,top:12,gaps:[[0,.2],[PI,.26]]},{ring:heart.r+.55,t:1.2,x:heart.x,z:heart.z,y:2,top:14,gaps:[[0,.3]]},
  ...wheels.map(w=>({x:w.x,z:-12.6,r:.5,y:2,top:4.4})),{x:-5.6,z:-3,w:1.6,d:2.6,a:.4,y:2,top:4.5},{x:heart.x,z:heart.z,r:1.5,y:2,top:4.3}],
 marks:[
  {id:'nettie',x:-5,z:26.6,y:3,reach:3.2,label:'Talk to Nettie',talk:{name:'Nettie, who has the claim',nodes:{
   rich:{opens:true,need:{open:'heart'},text:'“So it was <i>in</i> there,” says Nettie. “And it is not iron.” She sits down on the ore cart. “And it <i>looks</i> at you.” She has a drink, and offers you one, and has that too. “I am going to have to change the sign.”'},
   first:{text:'“Nine years,” says Nettie. “Iron Island. It is on the <i>map</i>. Iron. Island. Do you know what I have found?” She lets you guess. “Island.”',choices:[{say:'What is in the hill?',to:'hill'},{say:'My compass is going round.',to:'compass'},{say:'Why stay?',to:'stay'}]},
   hill:{text:'“A door.” She enjoys that. “Three rings in the back wall, one inside the other, with pictures. There is a wheel for each. The people who dug this went home and did not tell anybody what they had shut in. There is a rhyme about it on the wall, because of <i>course</i> there is.”',choices:[{say:'Have you tried it?',to:'tried'}]},
   tried:{text:'“I have tried every one there is. I wrote them down.” She shows you a notebook. It starts neatly. About a third of the way through it becomes a drawing of a horse.'},
   compass:{text:'“It does that.” She takes it from you, holds it level, and watches it go round, and gives it back. “It is not broken. It is only that everything else on this lake points at the north, and here it can tell that there is something <i>nearer</i>.”'},
   stay:{text:'“You ever pick a spot and dig?” She looks at the hill with an expression you have only seen on people looking at dogs. “After about four years it stops being about iron.”'}
  }}},
  {id:'rhyme',x:-7.2,z:-10.6,y:3,reach:2.6,label:'Read the wall',read:['Cut into the wall','<i>Set outermost what wakes us all.<br>Set next what never stood a day.<br>Then set the heart to one that sleeps<br>from when the leaves come down till May.<br><br>And if the needle hangs quite still,<br>stand back, and let it have its way.</i>']},
  ...wheels.map(w=>({id:w.id,x:w.x,z:-11.5,y:3,reach:1.7,label:'Turn the '+w.id+' ring',steps:6,start:w.start,sound:'stone'})),
  {id:'heart',x:0,z:-23.7,y:3,reach:2.8,label:'Put your hand on it',after:['heart'],once:true,empty:'It is warm. It knows you',prize:'the heart of Iron Island',give:{gold:20},keep:'lodestone',marks:20}
 ],
 solved:{gate:'heart',test:read=>wheels.every(w=>read(w.id)===w.right),marks:20,text:'Something very heavy has rolled aside under Iron Island'}
}

// --- The brigade, come down the French River and waiting for the wind.
export const brigade={
 beasts:houseDog('camp',[],5,7),
 id:'brigade',people:'human',name:'The Brigade in Frank’s Bay',kind:'Voyageur camp',big:true,view:1700,far:'Smoke, and singing, down in Frank’s Bay',tall:7,
 line:'Eleven hundred miles behind them. They would like you to know that they sang the entire way.',
 rumour:'If you hear singing on the water, it is the brigade. They lie up in Frank’s Bay until the wind is right. It has not been right for some time, and I think they are avoiding Mudgate.',
 talk:'Singing, over in Frank’s Bay',
 x:8285,z:5226,y:0,yaw:PI,r:64,
 shape:[{x:0,z:0,w:48,d:30,y:1.9,fall:11},{x:0,z:15,w:44,d:10,y:1.0,fall:7}],
 clear:[{x:0,z:0,w:48,d:30,lawn:true},{x:0,z:3,w:32,d:18},{x:0,z:18,w:48,d:18}],
 beacon:[{x:0,z:3,y:3.2,colour:0xff9a45,size:9,flame:true}],
 floors:[],solids:[{x:-13,z:8,w:3,d:11,a:.5,y:1,top:3.4},{x:14.4,z:6.4,w:3,d:11,a:-.4,y:1,top:3.4},{x:-9,z:-6,w:4,d:2.2,y:1,top:3.6},{x:9,z:-6.4,w:3.6,d:3.6,y:1,top:4}],
 band:{x:1.5,y:2.6,z:2,r:260,v:.62,tracks:['brigade'],night:['brigade'],day:['brigade']},
 marks:[
  {id:'guide',x:3.4,z:5.6,y:1.9,reach:3.2,label:'Talk to Marguerite',talk:{name:'Marguerite, who steers the first canoe',nodes:{
   sung:{opens:true,need:{open:'lavase.relieved'},text:'“They have gone home, at Mudgate? All of them?” She takes off her hat, and so do the eleven people who were not listening. Then somebody starts, very low, and it is not one of the funny ones.<br><br>“Now we can go up there,” says Marguerite, after. “It was hard, before. They used to <i>wave</i>.”'},
   first:{text:'“Sit, sit. You are standing on the biscuit.” She has forearms like the roots of something. “Eleven hundred miles. It takes eight people and a lot of verses.”',choices:[{say:'Where does the route go from here?',to:'route'},{say:'What is in the bag on that canoe?',to:'bag',need:{lacks:'letter',shut:'lavase.relieved'}},{say:'How do you carry those?',to:'carry'},{say:'Teach me the song.',to:'song',once:true,flag:'song'}]},
   route:{text:'“Down the French, and it <i>is</i> down, my friend. Then along the lake, if she lets us. Then Mudgate.” Everyone within earshot spits. “Three carries, seven miles, all of it mud. Then Trout Lake, and the Mattawa, and it is downhill to supper.”<br><br>“This is the middle. Everybody who ever went anywhere went past <i>here</i>.”'},
   carry:{text:'“Four people, upside down, at a run. And then you go back and you each take two bales, ninety pounds and ninety pounds, also at a run.” She thinks. “I had an uncle who took five. We tell that one when it is raining.”'},
   song:{text:'It has forty-one verses. There is a swallow in it, and a king, and a hat. By the ninth you have understood that you are supposed to paddle on the <i>third</i> word, and by the twentieth your arms are doing it by themselves.<br><br>“There,” says Marguerite. “Now you are never going to be able to stop.”',end:true},
   bag:{text:'She stops smiling. “That is not ours. We found her turned over in the reeds by the point, with that still tied in.” A letter bag, black with age. “One letter. It is for the captain at Mudgate. And nobody will take it, because you do not carry a dead man’s letter to dead men.”<br><br>“They have been waiting for it, though,” says someone by the fire. “You can hear them, waiting.”',choices:[{say:'I will take it.',keep:'letter',once:true,marks:5,sound:'page',to:'take'},{say:'Better you than me.',leave:true}]},
   take:{text:'She puts it into your hand and closes your fingers over it with both of hers.<br><br>“Go at night. Say good evening to the sentry. He is a nice boy.”',heard:['lavase'],end:true}
  }}},
  {id:'stew',x:-1.6,z:3.6,y:1.9,reach:2.4,label:'Help yourself to pea soup',talk:{name:'The pot',nodes:{first:{text:'Peas, and pork, and more peas. The spoon stands up by itself. A person with no front teeth watches you, to see if you are going to be polite about it.',choices:[{say:'(Eat it.)',heal:45,to:'ate'},{say:'(Later.)',leave:true}]},ate:{text:'It is the best thing that has ever happened to you.<br><br>“Day <i>forty</i>,” says the person, and shakes their head. “Look at that. Every time.”',end:true}}}},
  {id:'tally',x:-9,z:-4.2,y:1.9,reach:2.6,label:'Read the bales',read:['Ninety pounds each','Every bale is marked with a number, a weight and whose it is. KETTLES. BLANKETS. BLUE BEADS. LETTERS (GOOD). LETTERS (BAD).<br><br>One says <b>HATS</b>, and under it, in another hand: <i>it is only one hat. it is a very big hat.</i>']}
 ]
}
