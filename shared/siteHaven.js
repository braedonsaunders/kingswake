import {room} from './plan.js'
// A city inside a rock. From the water Black Rock is a ring of cliffs with
// trees on it. The people who live there have worked hard at that.
const {PI,sin,cos,atan2}=Math
const at=(a,r)=>({x:r*sin(a),z:r*cos(a)})
export const levels=[3,9,15]
// Houses stand round the bowl and look in at the water.
export const houses=[-1,1].flatMap(f=>[.62,.86,1.1,1.34,1.58].map((a,i)=>({...at(f*a,52),a:f*a+PI,w:8.4+(i%2),d:9,h:[8.5,11.5,9.6,12.6,10.4][(i+(f>0?0:2))%5],y:levels[0],seed:i*2+(f>0?1:0)})))
export const upper=[-1,1].flatMap(f=>[{x:f*24,z:-29,a:f*-.32,w:11,d:9,h:10.5,y:levels[1],seed:20+f},{x:f*38,z:-22,a:f*-.8,w:8.6,d:8.6,h:12.5,y:levels[1],seed:24+f}])
export const turrets=[...[-1,1].flatMap(f=>[{...at(f*.74,57),r:2.9,h:23,y:3},{...at(f*1.22,58),r:3.5,h:32,y:3},{...at(f*1.5,58),r:2.5,h:21,y:3},{x:f*31.5,z:-32,r:3,h:27,y:9},{x:f*14,z:-46,r:3.3,h:33,y:15}]),{x:-9.6,z:57.6,r:2.6,h:13,y:3},{x:-.4,z:57.6,r:2.6,h:13,y:3}]
export const hall={x:0,z:-50.5,w:18,d:21,y:15.3,top:9,t:.8,doors:[{side:'f',at:0,w:3.6}]}
export const fountain={x:0,z:20,r:7.4}
// Trees in tubs, stalls, gardens and the two long pools.
export const trees=[...[.36,.86,1.36,1.86,2.36].flatMap(a=>[-1,1].map(f=>({...at(f*a,34),y:3}))),...[9,19,29,50].flatMap(x=>[-1,1].map(f=>({x:f*x,z:-14.6,y:9}))),...[-1,1].map(f=>({x:f*8,z:-40.4,y:15}))]
export const stalls=[-1,1].flatMap(f=>[.5,.98,1.46].map((a,i)=>({...at(f*a,42.4),a:f*a+PI,i:i*2+(f>0?1:0)})))
export const gardens=[-1,1].flatMap(f=>[.62,1.12,1.62,2.12].map((a,i)=>({...at(f*a,25.5),z:25.5*cos(a)+4,a:f*a,i:i*2+(f>0?1:0)})))
export const basins=[-1,1].map(f=>({x:-3+f*8.6,z:44,w:5,d:15}))
const H=room(hall)
export const haven={
 id:'haven',name:'Haven',kind:'Hidden city',big:true,secret:false,view:900,far:'Black cliffs, and one bright point above them',tall:68,
 line:'Nobody lives here. They have been saying so for three hundred years, and they have become very good at it.',
 rumour:'There is nothing at Black Rock. I have been asked to mention that.',
 talk:'Nothing at all at Black Rock',
 x:-38572,z:-852,y:0,yaw:PI/2,r:112,
 shape:[{x:0,z:0,r:62,fall:9,y:3},{x:0,z:-40,w:122,d:56,y:9,fall:1},{x:0,z:-55,w:80,d:34,y:15,fall:1},
  {x:0,z:0,ring:77,t:22,in:4.6,out:15,y:32,rough:2.6,ledge:true},{x:-5,z:78,w:7,d:36,y:3,fall:2.2},{x:3,z:93,w:22,d:7.4,y:2.6,fall:2.2},{x:10,z:112,w:7.6,d:42,y:1.6,fall:3},{x:10,z:137,w:16,d:18,y:-3,fall:7,mode:'cut'},
  {x:fountain.x,z:fountain.z,r:5.4,fall:1.6,y:2,mode:'cut'},H.cut],
 clear:[{x:0,z:0,r:66},{x:-5,z:78,w:9,d:36},{x:3,z:93,w:24,d:9},{x:10,z:112,w:10,d:42},{x:10,z:128,w:16,d:14}],
 beacon:[{x:0,z:-54,y:68.4,colour:0xffe6b0,size:9},{...at(-1.22,58),y:26,colour:0xffc070,size:5,gate:'gate'}],
 rooms:[{x:hall.x,z:hall.z,w:hall.w-1,d:hall.d-1,y0:14.6,y1:27}],
 floors:[H.floor,{x:0,z:-40,w:9,d:3,y:15.3},{x:0,z:-5.8,w:9,d:12.5,a:PI,y:3,to:9.05},{x:0,z:-32.6,w:8,d:11,a:PI,y:9,to:15.3},{x:0,z:0,r:61,y:3.02},{x:0,z:-19,w:121,d:14,y:9.02},{x:-5,z:78,w:7.6,d:38,y:3.02},
  {x:10,z:127,w:3.4,d:17,y:.9}],
 // Nobody comes over the top of the cliffs either.
 solids:[{ring:68.6,t:1.4,y:-4,top:80,gaps:[[atan2(-5,68.4),.075]]},...H.solids,...[...houses,...upper].map(h=>({x:h.x,z:h.z,a:h.a,w:h.w,d:h.d,y:h.y-1,top:h.y+h.h})),...turrets.map(t=>({x:t.x,z:t.z,r:t.r,y:t.y-1,top:t.y+t.h})),
  // The terrace edges, either side of each stair.
  ...[-1,1].map(f=>({x:f*32.6,z:-11.9,w:56,d:.7,y:2,top:9.9})),...[-1,1].map(f=>({x:f*22,z:-38,w:36,d:.7,y:8,top:16.2})),
  ...[-1,1].map(f=>({x:f*4.6,z:-5.8,w:.4,d:12,y:2,top:10})),
  {x:fountain.x,z:fountain.z,ring:7.2,t:.5,y:2,top:3.8},{x:fountain.x,z:fountain.z,r:1.6,y:2,top:9},
  {x:-5,z:61,w:6.6,d:1,y:2,top:12,gate:'gate'},{x:-9.4,z:61,w:2.6,d:2,y:2,top:14},{x:-.6,z:61,w:2.6,d:2,y:2,top:14},
  ...[-1,1].flatMap(f=>[-43.5,-49,-54.5].map(z=>({x:f*5.4,z,r:.62,y:15,top:24}))),{x:0,z:-58.9,w:4.6,d:2,y:15,top:17.4},
  ...trees.map(t=>({x:t.x,z:t.z,r:1.45,y:t.y-1,top:t.y+.8})),...stalls.map(t=>({x:t.x,z:t.z,a:t.a,w:4,d:2.2,y:2,top:6})),...gardens.map(t=>({x:t.x,z:t.z,a:t.a,w:8.4,d:4.4,y:2,top:3.44})),...basins.map(t=>({x:t.x,z:t.z,w:t.w,d:t.d,y:2,top:3.5}))],
 marks:[
  {id:'warden',x:-2.4,z:63.6,y:3,reach:3.4,label:'Speak to the wall',when:s=>!s.open['haven.gate'],talk:{name:'A voice from behind the stone',nodes:{
   first:{text:'You are standing in front of a cliff. There is a crack in the cliff, and there is an eye in the crack.<br><br>“There is nobody here,” says the eye.',choices:[{say:'I can see you.',to:'see'},{say:'Odile sent me.',to:'odile'},{say:'Then who is talking?',to:'who'},{say:'Nobody sent me.',to:'nobody'}]},
   see:{text:'“No you cannot,” says the eye, and shuts.<br><br>It opens again after a while to check.'},
   odile:{text:'“Never heard of her.” A pause. “How is her back?”',choices:[{say:'Better, I think.',to:'back'},{say:'Who is asking?',to:'who'}]},
   back:{text:'“Good. That is good.” A longer pause. “I mean who.”'},
   who:{text:'There is some whispering. “Nobody,” says the eye, with great satisfaction.',choices:[{say:'What a coincidence.',to:'nobody'},{say:'I will come back.',leave:true}]},
   nobody:{text:'The whispering stops.<br><br>“Say that again,” says the eye.',choices:[{say:'Nobody sent me. I have told nobody. And I am looking for nobody.',open:'gate',flag:'nobody',sound:'gate',tells:'$ opened a door in Black Rock',marks:25,to:'open'}]},
   open:{text:'“...That is actually the password,” says the eye. “Nobody has ever got it.”<br><br>And the cliff opens.',end:true,leave:'Go in'}
  }}},
  {id:'steward',x:0,z:-53.4,y:15.3,reach:3.6,label:'Speak with the Steward',talk:{name:'Ysolde, Steward of Haven',nodes:{
   sworn:{opens:true,need:{keep:'star'},text:'“You kept it. I can tell. The ones who talk come back with friends.” She moves over on the step so that there is room for you. “Sit. It is only a chair, you know. The step is better.”',choices:[{say:'What do you do here, all day?',to:'day'},{say:'I should go.',leave:true}]},
   first:{text:'She is sitting on the step below the throne, mending a net.<br><br>“They came here from the west the year the forts fell. Eleven boats and a goat. They meant to stay one winter. And then it was quiet, and it stayed quiet, and each year it was harder to be the one who said we should go out and tell somebody.”',choices:[{say:'Why hide?',to:'why'},{say:'I will not tell anyone.',to:'swear'},{say:'A city like this should be known.',to:'known'}]},
   why:{text:'“Have you seen what happens to places with walls? People come and knock on them.” She bites off a thread. “Nobody has ever burned down a <i>rock</i>.”',choices:[{say:'I will not tell anyone.',to:'swear'},{say:'A city like this should be known.',to:'known'}]},
   known:{text:'“By whom? Tell me the name of the person, and what they would do when they got here.”<br><br>You think about it for longer than you expected.',choices:[{say:'...I will not tell anyone.',to:'swear'},{say:'I will think about it.',leave:true}]},
   swear:{text:'“No. Do not swear. Swearing is how you know someone is about to break it. Just tell me what is at Black Rock.”',choices:[{say:'Nothing.',keep:'star',once:true,give:{gold:30},marks:20,to:'star'},{say:'A city.',to:'why'}]},
   star:{text:'She laughs, once, and unpins something from her own collar and puts it on yours. It is warm, and the corners of the hall are suddenly not as dark.<br><br>“For going home at night,” says the Steward. “Nobody gave it to you.”',end:true},
   day:{text:'“We grow things. We argue about roofs. On clear nights everyone goes up on the wall and looks at your lights.” She holds the net up and looks at you through it. “You have such a lot of them.”'}
  }}},
  {id:'archive',x:22.4,z:-22.4,y:9,reach:3,label:'Speak with the archivist',talk:{name:'Bede, who writes it all down',nodes:{
   first:{text:'“Three hundred years of watching a lake through a telescope,” says Bede, and waves at shelves that go up out of the light. “You learn things. Mostly about fishermen. What would you like to know about?”',choices:[
    {say:'The oldest thing you have.',heard:['nightglass','sisters'],to:'old'},{say:'Something sad.',heard:['fraser','lavase'],to:'sad'},{say:'Something nobody believes.',heard:['sturgeon','wisps','gold'],to:'odd'},{say:'What do they say about us?',to:'us'}]},
   old:{text:'“The tower on Manitou, and the three stones off Callander. Nobody wrote down who made either one. It is the only page in here that is blank. I keep it dusted.”'},
   sad:{text:'“A supply boat burned by the Goose Islands. One of ours saw it from the wall. We did not go. It is the reason there is a lifeboat now, and the reason nobody talks about why.” He closes that one gently. “And there is a fort by the mud at La Vase that nobody told to stop.”'},
   odd:{text:'“A fish as long as a church. Lights that ask you to follow them in Cache Bay. A pot of gold, on that little island, at the end of a perfectly real rainbow.” He lowers his voice. “I have <i>seen</i> the rainbow.”'},
   us:{text:'“You? You have been to more of it than most of the people who live on it.” He finds the page. It has your boat on it, drawn small, and a date. “I put a star by the ones I like.”'}
  }}},
  {id:'gardener',x:-9.4,z:22,y:3,reach:3,label:'Talk to the gardener',talk:{name:'Cass, who keeps the tree',nodes:{
   first:{text:'“It drops its leaves at midnight. All of them, at once. You hear it from every house. And in the morning there they are again.” Cass has a broom, and an expression. “It is very beautiful. I would like it to be beautiful <i>somewhere with a slope</i>.”',choices:[{say:'What kind of tree is it?',to:'kind'},{say:'Need a hand?',once:true,heal:20,marks:3,to:'hand'}]},
   kind:{text:'“A white one.”'},
   hand:{text:'You sweep for a bit. It is oddly satisfying. When you look up, there are people at three windows, and one of them waves.'}
  }}},
  {id:'window',x:-14.6,z:-19.4,y:9,reach:2.8,label:'Look back at the way you came',read:['From the first terrace','You can see all of it from here: the pool, the white tree, the roofs going round in a ring, the smoke going straight up because the wind has never found its way in.<br><br>Above it a circle of sky, exactly the size of the city.<br><br>It is very hard to believe there is a lake out there.']}
 ]
}
