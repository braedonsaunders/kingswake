// Each pair lies on the bearing in the book. Leave the middle of the
// track open for a horse going straight through.
function halt(id,name,x,z,yaw,text,props,doings,side=[]){
 return {id,name,x,z,yaw,text,size:'stop',kind:'Footpath',on:'bush',r:20,wild:true,
  sight:[[0,39,5],[0,-16,4],...side],paths:[[0,18,0,-18,1.4],[0,1,-3,1,1.3]],
  buildings:[],props,doings,finds:[],people:[],jobs:[]}
}
export const schoolPath=[
 halt('first-bell','The First Bell',-32302,4075,1.743,'The school is still eight kilometres away.',[
  {id:'iron',type:'sign',custom:'reef-bell',x:-2.6,z:0,a:0},
  {type:'sign',x:2.6,z:-1,a:-.35,text:'FIRST BELL · MISS PELL'}
 ],[
  {id:'ring-reef',do:'ring',x:-2.6,z:1.3,y:1,reach:3,label:'Ring the first bell',shared:true,
   lines:['A small bell answers from the west. There is still time.','Two bells answer. There is rather less time.','From very close at hand, the sound of somebody running.'],
   night:'It goes on ringing in the dark. Tomorrow will have to do.'}
 ]),
 halt('tin-dipper','The Tin Dipper',-37095,4909,1.743,'One cup hangs by the pump.',[
  {type:'lantern',x:-3.8,z:.8,a:1.8},{type:'pump',x:-2.5,z:0,a:.4},{type:'stones',x:-3.2,z:-.2,a:.1},
  {type:'bench',x:2.9,z:1.5,a:-1.57}
 ],[
  {id:'draw-water',do:'drink',x:-2,z:.8,y:.9,label:'Pump a cup of water',sound:'creak',
   lines:['Iron at first. Then cold enough to hurt your teeth.','The water runs clear at once.'],winter:'A thin wafer of ice floats up in the cup.'},
  {id:'dipper-seat',do:'sit',x:2.9,z:1.5,y:.46,a:-1.57,label:'Sit by the spring',lines:['A drop falls. Then another.']}
 ])
]
export const honeyPath=[
 halt('lesson-outside','The Practice Room',-37383,7676,-2.18,'The piano has been moved well out of earshot.',[
  {type:'piano',x:-2.5,z:0,a:.35},{type:'lantern',x:-4,z:-.5,a:0},
  {type:'sign',x:2.5,z:1,a:-.45,text:'PRACTICE · HALF AN HOUR'}
 ],[
  {id:'practice-key',do:'play',note:4,x:-2.1,z:1,y:.8,label:'Try the middle key',
   lines:['One note. A thrush has the rest of it.','This time you wait for the thrush to go first.'],night:'The sound goes a long way. A lamp comes on.'}
 ]),
 halt('bee-linen','The Bee Wash',-33857,10135,-2.18,'Three white shirts on the line. The sleeves are full of bees.',[
  {type:'lantern',x:-1.22,z:-.85,a:-.45},{type:'washing',custom:'bee-shirts',x:-3,z:0,a:0},{type:'beehives',x:3,z:-2,a:-.7},
  {type:'barrels',x:-5.5,z:1,a:.12}
 ],[
  {id:'shake-sleeve',do:'turn',x:-2,z:.7,y:1.2,label:'Shake a sleeve',sound:'cloth',
   lines:['A cloud of bees goes off towards the hives. One stays behind to see what you do.','The last one has gone into your sleeve.'],winter:'The shirt keeps its shape. So do the cuffs.',rain:'Every bee on the line has taken shelter in one pocket.'}
 ],[[-5.5,0,4]])
]
export default [...schoolPath,...honeyPath]
