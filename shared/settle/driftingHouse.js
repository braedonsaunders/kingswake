import {house,moorings} from '../driftingHouse.js'
export default [{
 id:house,name:'The Drifting House',kind:'Redwake funeral barge',on:'water',size:'cluster',
 ...moorings[0],stations:moorings,floating:true,y:0,r:24,view:800,yaw:0,noBeacon:true,
 text:'Seven pegs at the head of a long black boat. Someone has sewn the last pair of boots to the roof.',
 decks:[{x:0,z:0,w:10,d:22,y:.94},...[-5.6,5.6].map(x=>({x,z:0,w:1.3,d:8,y:.43}))],
 roofs:[{x:0,z:-2.5,w:8.6,d:13.64,y0:.15,y1:3.62,gable:1.58,pane:.92}],
 buildings:[],props:[],finds:[],
 people:[
  {id:'hem',name:'Hem',sex:'f',age:52,people:'orc',craft:'Undertaker',orderBed:'redwake',temper:'dry',
   looks:'white thread caught on a tusk',day:[[0,[-1.9,3,.94],'measures a shroud'],[10,[-2.3,2.4,.94],'sorts the shrouds']],
   lines:{
    hello:['Lie down. I can let the feet out.'],again:['Shorter than I remember. Stand straight.'],
    evening:['Bed’s yours. Leave the lid up.'],rain:['Good. It swells the seams. We had a wet one last week.'],
    winter:['Keep the runners greased. Hear a squeak, stop. Might be him.'],
    trouble:['My first man ran. Made it home by supper. Wish I’d thought of that.'],
    about:['We bury your name. You keep the rest. Even your teeth. That costs extra inland.']
   }},
  {id:'last',name:'Last',sex:'m',age:92,people:'dwarf',craft:'Shoemaker',temper:'particular',
   looks:'a strip of red hide around each thumb',day:[[0,[2.1,-5,.94],'pares a heel'],[12,[2.25,-4.6,.94],'tests a last']],
   trade:{sells:{cloth:4,oil:3},buys:{hide:3}},
   lines:{
    hello:['Two feet? Good. Man before you had three. One was in a bag for his brother.'],again:['Leave the mud outside. I’ve swept twice.'],
    evening:['Eight stitches to the inch. After dark, seven. You’ll have them in the morning.'],
    rain:['Wet leather remembers. Walk in them till they dry. Both of them.'],
    winter:['Two layers of felt. Walk on a nail, you’ll hear it before you feel it.'],
    trouble:['Press gang took my knife. Let me keep the other two. They were new at it.'],
    about:['Seven pegs. The shoes stay up till the owner gets home. I’ve dusted that last pair for three years.']
   }},
  {id:'sounding',name:'Sounding',sex:'f',age:67,people:'gral',craft:'Keel watch',temper:'quiet',
   looks:'one palm resting flat on the boards',day:[[0,[2.7,6.5,.94],'listens through the keel'],[8,[2.4,6.1,.94],'feels the hull for a knock']],
   lines:{
    hello:['Stay there. I am learning your weight. Now go on.'],again:['I know that step.'],
    evening:['They sleep. All but one. He counts the nails with a toe.'],rain:['A thousand soft fingers. I have to put my ear down.'],
    winter:['The lake carries a step a long way now. I feel them leave home.'],
    trouble:['Once I felt a heartbeat stop under my hand. Then it began again. He had moved to the next board.'],
    about:['The dead lie still. So do the very frightened. I ask before I close the box.']
   }},
  {id:'patch',name:'Patch',sex:'m',age:43,craft:'Pilot',temper:'wry',returns:'red.wake',
   looks:'a new heel on an old left boot',day:[[0,[-2,-7.3,.94],'folds a shirt'],[13,[-2.4,-6.8,.94],'looks for a pair of boots']],
   lines:{
    hello:['You’ll have heard I drowned. I’ve had better days.'],again:['Come in. Mind the shirt.'],
    evening:['She used to leave a candle in the window. I went past once. She still does.'],
    rain:['I’d give a week’s pay to come in dripping and have her shout at me.'],
    winter:['Tried stuffing the heel with snow. Bought me ten minutes of walking straight.'],
    trouble:['I can get six people past a guard. I can’t get one man past his own front door.'],
    about:['She made me that shirt. Put a pocket on the wrong side and I’ve reached for it there ever since.']
   }}
 ]
}]
