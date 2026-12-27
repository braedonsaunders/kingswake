// Keith's Bay, after supper. The stage floats, half the house is in boats.
const {PI,sin,cos}=Math
export const stage={x:0,z:32,r:9,y:.95}
export const seats=[]
for(const [row,n,r] of [[0,5,35],[1,6,40.5],[2,7,46]])for(let i=0;i<n;i++){const a=PI+(i-(n-1)/2)*.17;seats.push({x:stage.x+r*sin(a),z:stage.z+r*cos(a),a:a-PI,row})}
export const boats=[[-24,34,2.2,0],[-19,47,1.0,1],[-4,56,.2,2],[13,52,-.5,3],[24,40,-1.3,4],[29,24,-1.9,5],[-33,22,2.6,6],[3,69,.1,7],[-20,66,.6,8],[31,60,-.7,9]]
export const lights=140
export const music={
 id:'music',name:'The Midsummer Stage',kind:'Music on the water',big:true,view:1700,far:'Lanterns on the water, and music',tall:12,
 line:'One week a year, they said. That was some time ago, and nobody has gone home.',
 rumour:'You hear it before you see it. Put your anchor down in Keith’s Bay after sunset and lie back in the boat. You do not even need to go ashore.',
 talk:'Music in Keith’s Bay',
 x:-20640,z:-886,y:0,yaw:0,r:80,
 shape:[{x:0,z:-22,r:26,fall:16,y:2.6}],
 clear:[{x:0,z:-22,r:31,lawn:true},{x:0,z:-3,w:5,d:12},{x:-19,z:-16,r:5},{x:19,z:-16,r:5},{x:0,z:-20,r:8},...seats.map(s=>({x:s.x,z:s.z,r:1.4}))],
 beacon:[{x:0,z:36,y:9.5,colour:0xffb060,size:12,flame:true},{x:0,z:32,y:3,colour:0xff8f45,size:16,flame:true}],
 band:{x:0,y:2.4,z:34,r:150,v:1.15,night:['nipissing','lanterns'],day:null},
 floors:[{x:stage.x,z:stage.z,r:stage.r,y:stage.y},{x:0,z:11,w:2.6,d:26,y:stage.y},{x:0,z:-4,w:2.6,d:4.4,y:1.35,to:stage.y},
  {x:16,z:4,w:2.4,d:15,y:.6},{x:16,z:-5,w:2.4,d:4,y:1.3,to:.6}],
 solids:[{x:-19,z:-16.4,a:.5,w:4.6,d:2.4,y:0,top:4.4},{x:19,z:-16.4,a:-.5,w:4.6,d:2.4,y:0,top:4.4},...seats.map(s=>({x:s.x,z:s.z,a:s.a,w:3.6,d:.5,y:0,top:3.4})),{x:0,z:38.2,w:9,d:1,y:.9,top:3}],
 marks:[
  {id:'leader',x:-1.9,z:29.4,y:stage.y,reach:3,label:'Talk to Perrin Lark',talk:{name:'Perrin Lark, who leads the band',nodes:{
   day:{opens:true,need:{night:false},text:'“You are early. Or late. We sleep when it is bright and play when it is not, it is a very natural way to live.” He tightens a peg and listens to it, unhappy.',choices:[{say:'How long has this been going?',to:'long'},{say:'Can I play?',to:'play'},{say:'I will come back after sunset.',leave:true}]},
   first:{text:'“Keep it down, friend, we are between songs.” They are not between songs. They have simply slowed down enough to talk. “See the boats? Best seats on the lake. Sound goes out flat over the water and they get every note, and nobody has ever once paid me from a boat.”',choices:[{say:'How long has this been going?',to:'long'},{say:'Can I play?',to:'play'},{say:'What is that you are playing?',to:'song'}]},
   long:{text:'“It was three nights, the first year. Then a storm came up on the Saturday, the big day, as it always does, it is practically on the bill. So we said, well, we shall add a day. And then the next one was so good that nobody wanted to be the person who said it was the last.”'},
   play:{text:'He looks at your hands. People who play always look at your hands. “There is an old lute behind the drum. The bass string is honest and the others are learning. If you can make four people on that bank tap a foot you can keep it.”',choices:[{say:'Take the lute.',need:{lacks:'lute'},keep:'lute',once:true,marks:5,to:'lute'},{say:'Another night.',leave:true}]},
   lute:{text:'It is out of tune by exactly as much as it needs to be. <b>Press U anywhere to play it.</b> Somebody on the bank has already shouted for the one they like.'},
   song:{text:'“It has no name. We have had it two hundred years and every time somebody names it the next verse disagrees. Out on the ice they used to hum it to keep the picks in time. It is slow in the middle. You will know when.”'}
  }}},
  {id:'lantern',x:16,z:9.8,y:.6,reach:2.8,label:'Set a paper light on the water',count:lights,sound:'match',tell:'Your light goes out with the others'},
  {id:'brewer',x:-17.9,z:-13.6,y:2.6,reach:3,label:'Talk to Maud',talk:{name:'Maud, behind the barrels',nodes:{
   first:{text:'“Ale is a crown. Blackberry is a crown. The brown one is free, but you have to tell me what is in it.”',choices:[{say:'Ale.',cost:{gold:1},heal:20,to:'ale'},{say:'The brown one.',heal:8,to:'brown'},{say:'Is it always this busy?',to:'busy'}]},
   ale:{text:'Cold as the lake it was hanging in. The song turns over and starts again, and you find you know this part.'},
   brown:{text:'Bark. Definitely bark. Something that was once a plum. “That is what everyone says,” says Maud, writing it down.'},
   busy:{text:'“Sunday they sleep in the boats. You row out in the morning with bread and there are forty of them, all pointing the same way, not a head up. Like a field of something.”'}
  }}},
  {id:'dancer',x:3.6,z:-9.2,y:2.6,reach:3,label:'Talk to someone out of breath',talk:{name:'Someone out of breath',nodes:{
   night:{opens:true,need:{night:true},text:'“Do not — wait — do not stand there, you will be <i>danced</i> into.” They bend over, hands on knees, delighted. “I came for one song. I had a <i>horse</i>.”',choices:[{say:'When was this?',to:'when'},{say:'Heard any stories tonight?',to:'tale'}]},
   first:{text:'They are asleep on a bench with one boot on. The other boot is in the lake.',end:true},
   when:{text:'“What month is it?” You tell them. They think. “No. Different horse.”'},
   tale:{text:'“There is a man who sings on his own at the Three Sisters, on the far side. Only there is no man. It is the <i>rocks</i>. I heard it. I had not even had the brown one.”',choices:[{say:'Rocks that sing.',heard:['sisters'],leave:true}]}
  }}}
 ]
}
