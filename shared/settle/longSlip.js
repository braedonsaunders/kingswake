import {sundayAt,hullStage,deckY,slip,walks,slipWalls} from '../longSlip.js'

const crew=[
 {id:'kee',name:'Kee',sex:'f',age:68,people:'orc',craft:'Net fisher',home:'mess',temper:'dry',
  looks:'one copper ear stud, a fishing float for the other',
  day:[[5,[4,-5],'mends a net'],[10,[7,-6.4,2.56],'stirs the fish soup'],[16,[6,-3.75],'mends a net'],[19,'mess','eats supper']],
  trade:{sells:{fish:2,spitfish:3},buys:{oil:3}},
  lines:{
   hello:['Put your foot on that end. Go on. You won’t hurt it. Now I can tie a knot.'],
   again:['Sit on my bucket. Other way up.'],evening:['I leave before the gulls. Sleep when they do.'],
   rain:['Vak. I’ve let the washing out for a swim.'],winter:['The little one’s got skates. I’ve got nails in my boots. Fair race.'],
   trouble:['They counted up all my pennies. Nobody counted the days.'],about:['Doss could tie a bowline before she could walk. I used to find my boots tied to the bed.']
  }},
 {id:'doss',name:'Doss',sex:'f',age:41,people:'orc',craft:'Master shipwright',home:'foundry',temper:'brisk',
  looks:'a bright adze and a thumb with a silver nail',
  day:[[5,'foundry','sharpens an adze'],[9,[1.1,11.75,2.13],'saws the trunk'],[14,[-5,-12],'measures timber'],[20,'mess','eats supper']],
  lines:{
   hello:['Here. Try the weight. You can use both hands. I do.'],again:['Thumb out. Good.'],
   evening:['Last one up takes the shavings down to the stove.'],rain:['Leave the oak out. Get that drawing indoors.'],
   winter:['A hot pin goes in easy. That’s how you get a loose pin.'],trouble:['My mother likes the red one. I know.'],
   about:['See the bite out of that blade? That’s where I found my first nail.']
  }},
 {id:'loam',name:'Loam',sex:'m',age:34,people:'gral',craft:'Yard diver',home:'mess',temper:'kind',
  looks:'three lead rings on each ankle',
  day:[[6,[5,-3],'coils rope'],[9,[6.55,11,1.1],'hammers in the dogs'],[17,[4,-4],'ties a line'],[21,'mess','rests']],
  lines:{
   hello:['How deep? Where you came in. How deep was it?'],again:['Up for a bit. You?'],
   evening:['Warm in the shallows. The mud keeps the sun.'],rain:['Good. I can stay up longer.'],
   winter:['See the string of beans in the ice? Last breath I let go before the freeze.'],
   trouble:['I left my best saw down there. That bit is funny. Wait till I tell you how deep.'],
   about:['I know the boat by the noise it makes. With Kee it’s a little squeak. Then she swears.']
  }},
 {id:'tova',name:'Tova Sill',sex:'f',age:98,people:'dwarf',craft:'Iron founder',home:'foundry',temper:'particular',
  looks:'a tiny iron anchor on her little finger',
  trade:{sells:{bar:5,peg:2,wedge:3,tools:6}},
  day:[[5,'foundry','lights coals'],[10,[-5.6,-10.35,3.81],'stirs the pitch'],[13,'foundry','hammers iron'],[19,'mess','eats supper']],
  lines:{
   hello:['Mind the sand. There’s a day’s work in the dent.'],again:['One large. One small.'],
   evening:['I take Father the little casting before I take him his tea.'],rain:['Cover the sand! One drop in there and she spits.'],
   winter:['The first pour heats the ladle. The second pays for the first.'],
   trouble:['Father put his finger on a fault in a casting. The little one. It was there in the big one too.'],
   about:['He taught me with my eyes shut. You can feel a ridge too small to see.']
  }},
 {id:'pipet',name:'Pipet',sex:'m',age:23,people:'krell',craft:'Loftsman',home:'mess',temper:'eager',
  looks:'chalk on his wings and leather loops round both knees',
  day:[[6,[4,-18,4.22],'draws lines'],[10,[-13,-35.7,7.65],'sweeps the old line'],[15,[4,-16,4.22],'draws lines'],[20,'mess','rests']],
  lines:{
   hello:['Duck. Sorry. Forgot I had the long pair on.'],again:['You’re standing on the waterline.'],
   evening:['I like the chalk best just before dark. Seems to stand up a little.'],rain:['Every drop takes an inch off her.'],
   winter:['I draw on the snow with a burnt stick. Free floor.'],
   trouble:['There are two boats on that floor. I only drew one.'],
   about:['I can fly up to see the lines. It’s the coming down. One beat and all the chalk’s off. So I made stilts.']
  }},
 {id:'may',name:'May Wicklow',sex:'f',age:53,people:'human',craft:'Salvager',home:'mess',temper:'brisk',
  looks:'a brass rule worn smooth at the first inch',
  day:[[6,'mess','serves breakfast'],[10,[4.14,7.35,1.1],'reads the tally'],[16,[6,-10],'writes receipts'],[18,'mess','serves supper']],
  lines:{
   hello:['Have you paid in? Give me the boat’s name. I can find you by that.'],again:['I’ve kept your place.'],
   evening:['We use both sides of the paper now.'],rain:['A wet receipt still spends. Unfold it with a knife.'],
   winter:['Send a child over the ice for a penny. Send two grown men round by land for the receipt.'],
   trouble:['One summer’s wages. Then I sell something.'],about:['Nine years I’ve kept the book. I used to know the children by their first names. Now I know their boats.']
  }}
]

// From the turn by the smithy to the benches, over the same boards
// the player uses. The third ordinate is the tread height.
const shore=[[-1.85,-12,4.26],[-1.85,-6.5,3.1],[-1.85,-5.25,3.1],[1.05,-5.25,3.1],[1.05,-4,3.1],[1.05,4,1.1],[1.05,5.4,1.1]]
const end=[...shore,[5.5,5.4,1.1]]
export default [{
 id:'long-slip',name:'The Long Slip',kind:'Wakewrights’ yard',size:'cluster',fixed:true,on:'water',piled:true,walkHeight:4.7,
 x:slip.x,z:slip.z,y:0,yaw:0,r:118,view:1100,detail:360,
 text:'Look up between the blocks. That little boat in chalk is the reason they’re building the big one.',
 open:[{x:0,z:-34,w:65,d:28},{x:0,z:-13,w:16,d:25}],
 paths:[[-7.25,-16,-7.25,-10,1.2],[-5,-15,-5,-9,1.3],[5,-13,5,-6,1.26],[6,-6,1,-4,1.3],[4,-56,29,-41,1.15],[29,-41,29,-24,1.32],[29,-24,16,-18,1.44],[16,-18,0,-14,1.56],[-13,-14,0,-14,1.5],[0,-14,0,0,1.4]],
 buildings:[
  {id:'mess',name:'The Subscribers’ Kitchen',type:'inn',y:4.16,x:14,z:-13,a:-Math.PI/2,seed:317,open:true},
  {id:'foundry',name:'Sill’s Pour Floor',type:'smithy',y:4.16,x:-14,z:-13,a:Math.PI/2,seed:193,open:true}
 ],
 roofs:[{x:0,z:-34.5,a:Math.PI/2,w:14,d:53,y0:6.88,y1:12.69,gable:2.95,pane:.68},
  {x:0,z:-14.5,w:6.7,d:7.72,y0:deckY-.25,y1:deckY+2.56,gable:.54,pane:.42,pose:(t,w)=>hullStage(w)>=15&&sundayAt(t,w)},
  {x:-10,z:33,w:27,d:3,y0:6.59,y1:9.72,pane:.95}],
 gangways:[
  [...shore,[2.68,5.4,1.1],[2.68,8,1.1],[2.68,11.06,2.13],[2.68,11.75,2.13],[1.1,11.75,2.13]],
  [...end,[5.5,11,1.1],[6.55,11,1.1]],
  [...end,[4.14,7.35,1.1]],
  [[0,-16,4.7],[0,-17.5,4.7],[0,-24.5,7.65],[0,-35.7,7.65],[-13,-35.7,7.65]],
  [[-5,-12,4.22],[-5.6,-10.35,3.81]],
  [[6,-13,4.22],[6,-11.5,4.22],[6,-8,3.06],[7,-6.4,2.56]],
  ...[[5,-3],[4,-4],[4,-5],[6,-3.75]].map(([x,z])=>[
   [4,-13,4.22],[4,-11.5,4.22],[4,-6.5,2.56],[4,-4,2.56],[x,z,2.56]
  ])
 ],
 decks:walks,rails:slipWalls,hearth:[6,-12],people:crew,props:[],finds:[]
}]
