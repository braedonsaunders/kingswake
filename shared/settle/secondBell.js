// Long axis runs from the deep landing to the east slip. The cross court
// belongs to the kitchen and the boat crews. Leave a straight run for a litter.
const half=Math.PI/2
const towers=[-1,1].flatMap(side=>[-1,1].map(end=>({
 id:(side<0?'west':'east')+(end<0?'-watch':'-light'),type:'lookout',name:end<0?'The night watch':'The long sight',
 x:side*20,z:end*22,a:end<0?0:Math.PI,w:4.6,d:4.6,h:side===end?8.1:6.5,ridge:2.4,seed:23
})))
const walls=[-1,1].flatMap(side=>[
 {x:side*22,z:0,a:half,w:39.6},
 ...[-1,1].map(end=>({x:side*10.45,z:end*24,a:0,w:15}))
])
const place={
 id:'second-bell',name:'Second Bell',size:'cluster',kind:'Cutwarden fort',on:'island',fixed:true,
 x:-26745,z:195,yaw:Math.PI/3,r:101,view:870,detail:320,
 text:'Two slips on opposite shores. Wet coats by the stove. You ring once for a boat in trouble and twice when the last hand is safe.',
 open:[{x:0,z:0,w:49,d:54},{x0:0,z0:-55,x1:0,z1:68,r:4.8}],
 paths:[
  [0,-54,-1.5,-41,.93],[-1.5,-41,0,-24,.84],[0,-24,-1.6,-10,.95],[-1.6,-10,-1.6,5,1.23],
  [-1.6,5,.8,12,1.04],[.8,12,0,24,.96],[0,24,1.65,38,.78],[1.65,38,-1.2,54,.86],[-1.2,54,0,67,.83],
  [-9,-9,-1.6,-10,.98],[-1.6,-10,9,-10,.89],[-8,10,.8,12,.88],[.8,12,8.8,10,.96],
  [-4.5,-7,-4,6,.85],[5,-10,4.56,9,.74],[-1.6,4,5,5,.78],[1.5,13,18.5,18.8,.63]
 ],
 hearth:[-5.8,1.7],walls,buildings:[
  {id:'mess',type:'inn',name:'The Last Bowl',open:true,x:-13,z:-9,a:half,seed:416,yard:false},
  {id:'dry',type:'cookhouse',name:'The Drying Room',soup:true,open:true,x:13,z:-10,a:-half,seed:237,yard:false},
  {id:'berths',type:'bunkhouse',open:true,x:13,z:10,a:-half,seed:51,yard:false,name:'The off watch'},
  {id:'forge',type:'smithy',open:true,x:-13,z:10,a:half,seed:118,yard:false,name:'Ring forge'},
  ...towers
 ],
 props:[
  {id:'landing',type:'jetty',x:0,z:-53,to:[0,-83],w:3.4},
  {id:'slip',type:'jetty',x:0,z:67,to:[0,94],w:3.2},
  {id:'boat',type:'rowboat',x:4,z:-73,a:.09},
  {id:'nets',type:'nets',x:-4,z:-49,a:half},
  {id:'lines',type:'washing',x:15,z:-3,a:half},
  {id:'beacon',type:'fire',x:-5.8,z:1.7},
  {id:'supper',type:'table',x:-5.8,z:-4.5},
  {id:'bench',type:'bench',x:6,z:-6,a:-half},
  {id:'cots',type:'bench',x:6,z:8,a:-half},
  {id:'staves',type:'woodpile',x:17,z:0,a:half},
  {id:'bell',type:'flag',x:-5,z:-20},
  {id:'grind',type:'grindstone',x:-6,z:10},
  {id:'pails',type:'barrels',x:7,z:14},
  {id:'tackle',type:'crates',x:-9,z:19},
  {id:'lantern',type:'lantern',x:5,z:19}
 ],
 beacons:[{x:0,y:7.4,z:-24,colour:0xff9933,size:2.8,night:true,far:true}],
 beasts:[{kind:'dog',x:4,z:4,r:3}],finds:[],
 people:[
  {id:'coats',name:'Two Coats',sex:'m',age:43,people:'orc',craft:'Rescue coxswain',home:'berths',temper:'kind',
   looks:'a dry coat under his wet one',day:[[5,[3,-19],'stands watch'],[11,[3,-7],'mends a line'],[15,[3,-18],'stands watch'],[21,'berths','rests']],
   lines:{
    hello:['Stand there a bit. Let me count you. Good. Come in.'],again:['Wet? Take mine. Hang yours up.'],
    evening:['See that light? Keep it to your left coming in. Lost a tooth learning it.'],rain:['Good. Now I know which sleeve leaks.'],
    winter:['Walk on the dark boards. I took the ice off those.'],trouble:['When I come in with an empty boat, nobody asks me till I’ve eaten. I wish they would.'],
    about:['One ring, we put out. Two, all safe. That’s why our dog sleeps under the bell. He wants first seat.']
   }},
  {id:'ladle',name:'Ladle',sex:'m',age:109,people:'dwarf',craft:'Bell captain',home:'mess',temper:'particular',orderBed:'cutwardens',
   trade:{sells:{bannock:3,peasoup:4,fish:3},buys:{grain:2,berries:4}},
   looks:'his left cuff is black with pot soot',day:[[5,'supper','serves breakfast'],[10,[-3,-12],'checks the bell'],[14,[-4,-4],'stirs soup'],[19,'mess','serves supper']],
   lines:{
    hello:['Four bowls to the bench. Sit at the end. You’ll be doing the passing.'],again:['One more. Shift down.'],
    evening:['Bowl on the end stays there. Mind your elbow.'],rain:['Close the lid. Twice now we’ve had more soup after dinner than before it.'],
    winter:['Take two bricks from the stove. One at each foot. Bring both back.'],trouble:['Three times I’ve hung that bell. Same crack. Same place.'],
    about:['I feed the late watch last. Then the hound. Then me. There’s a dispute over the order of the last two.']
   }},
  {id:'thimble',name:'Thimble',sex:'f',age:24,people:'krell',craft:'Masthead lookout',home:'dry',returns:'bell.coats',temper:'brisk',
   trade:{sells:{cloth:4,oil:4,food:3},buys:{fish:2}},
   looks:'one silver thimble on a neck cord',day:[[5,[5,-10],'watches the lake'],[12,'bench','rests'],[16,[4,12],'scans the water'],[21,'dry','rests']],
   lines:{
    hello:['Three ways in. Two on the water. Want to see the third? Look up.'],again:['I know that parting. I see a lot of partings.'],
    evening:['Count the lights quickly. Go on. Five? Six. One’s behind you.'],rain:['Talk louder. It drums on my hood. What? Oh. Sorry.'],
    winter:['White lake. White sky. First time I’ve ever been glad to see a crow.'],trouble:['They asked if I pulled the rope. Did they ask where I was?'],
    about:['Fastest climb in the watch. Twice. There was a third race. I went back for somebody.']
   }},
  {id:'rivet',name:'Rivet',sex:'f',age:51,people:'human',craft:'Ring smith',home:'forge',temper:'dry',
   trade:{sells:{peg:2,tools:8,bar:9},buys:{ore:3,wood:2}},
   looks:'a pair of eyebrow-shaped pale marks',day:[[5,'forge','tends the forge'],[9,'grind','sharpens a blade'],[13,'forge','hammers a ring'],[18,[-5,2],'rests'],[22,'forge','sleeps']],
   lines:{
    hello:['Mind your hair. Last week I had eyebrows.'],again:['Cold ones on the left. You can touch those.'],
    evening:['I stop at supper. The little ones can sleep through the hammering. Their fathers can’t.'],
    rain:['Steam in my face every time I go for a fresh bar.'],winter:['You can warm your fingers here. Give us room to swing.'],
    trouble:['It’s the hooks. I make them strong enough to hold a boat and somebody brings me one that’s opened like a pin.'],
    about:['They gave me the forge by the gate so I could hear the bell. Had to hang a spoon on a string. I watch that.']
   }},
  {id:'brass',name:'Brass',sex:'m',age:35,people:'human',craft:'Relief oarsman',home:'berths',returns:'bell.coats',temper:'quiet',
   looks:'a line of new stitches runs up each sleeve',day:[[6,[4,8],'rests'],[11,[5,2],'watches the water'],[16,'cots','rests'],[20,'berths','sleeps']],
   lines:{
    hello:['That girl can sew. Look at this seam. It held both of us up.'],again:['I’ve got the feeling back in this hand.'],
    evening:['I used to take the late watch. I might try it again.'],rain:['No, I’m dry enough. Save that for somebody coming in.'],
    winter:['I can do my own buttons now. Takes me a little longer in the cold.'],trouble:['I can give you their names. Please don’t ask me to count them.'],
    about:['My bowl’s got a chip in it. I run my lip round till I find it. Then I know I’m home.']
   }}
 ]
}
export default [place]
