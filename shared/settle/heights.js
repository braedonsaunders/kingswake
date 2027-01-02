import {gale,spire,door,watch as night} from '../watch.js'
const lines={
 Skarra:{
  hello:['Set your pack down. You’re leaning on the scales.'],
  again:['I’ve put out the low stool for you.'],
  known:['I know that step. Third board from the door.'],
  evening:['Mind the lamp. I weighed a moth twice last night.'],
  rain:['Wet wool goes on the hook. I pay for wool.'],
  winter:['Thaw the fish first. We have ice of our own.'],
  about:['That great pike over the door weighed as much as six of us.','We had to stand very still.'],
  trouble:['Give the watch a fish when they circle your boat. They’ll tell me. Then we can trade.']
 },
 Karrak:{
  hello:['Give me your thumb a moment. I’m carving a whistle.'],
  again:['You may have your thumb back. I’ve cut a stick to match it.'],
  known:['I knew you by the thumb.'],
  evening:['I put the little bones away at dusk. The owls make off with them.'],
  rain:['Come in. I’ve swept the floor once already.'],
  winter:['Warm the bone in your fist or it splits under the knife.'],
  about:['I cut those white steps in the scarp for my mother.','She flies up. She likes to see them as she goes by.'],
  trouble:['The new whistle calls every dog on the hill. I meant it for my sister.']
 },
 Whirra:{
  hello:['Stand a little to the left. I’m reading the wind.'],
  again:['There. I can hear the west again.'],
  known:['You can stay there. I know what your coat sounds like.'],
  evening:['The wind will turn before supper. We can wait to eat.'],
  rain:['The drops are coming up the cliff. Hold your hat under your chin.'],
  winter:['Snow tells you where the wind has been. A feather tells you sooner.'],
  about:['Three of us can sleep on that spar in a gale.','The one in the middle sleeps best.'],
  trouble:['The vane points east. I say west. We shall see which of us they take down.']
 },
 Tirrik:{
  hello:['Hold this knot. You’ve just the feet for it.'],
  again:['Both feet this time, if you please.'],
  known:['I’ve kept your end of the net clear.'],
  evening:['One more knot. I said that when the sun was high.'],
  rain:['The net shrinks in the wet. So does my share of the catch.'],
  winter:['The fish are under the ice. I’ve sent word down a hole.'],
  about:['From up here I can count the fish in your boat.','If the watch circles, hang one out. You’ll have three days to catch another.'],
  trouble:['A pike took my needle. I’m leaving that hole for him to mend.']
 },
 Keeya:{
  hello:['Hush. The little green one is about to ring.'],
  again:['You missed it.'],
  known:['I saved you a blue bead. There’s a bit of sky caught in it.'],
  evening:['I take the strings in at dusk. The little ones need their sleep.'],
  rain:['That’s the tune I cut them for.'],
  winter:['The glass rings clear in the frost. So do my teeth.'],
  about:['Glass for the high notes. Pike bone for the low ones.','I leave a gap in the middle for the wind.'],
  trouble:['A crow knows the whole tune. He comes in a beat early, out of spite.']
 }
}

// Each watch has a house for callers below the perches. The pale stones
// mark the outside of each turn where the trail doubles back.
const climb=[[0,0],[0,18],[12,30],[-10,46],[13,63],[-6,82],[0,105]]
function watch(id,name,x,z,yaw,text,keeper,seed,hold=false){
 const [first,last,sex,craft]=keeper
 const nest=(id,type,x,z,a,w,h,ridge,open=false)=>({id,type,x,z,a,w,d:w*.86,h,ridge,open,seed:seed+x+z,yard:false})
 const paths=climb.slice(1).map(([x,z],i)=>[...climb[i],x,z,i?1.08:1.48])
 const buildings=[nest('hall',hold?'store':'hut',0,-10,0,hold?11:7,hold?4:2.95,hold?10:4.6,true),
  nest('watch','hut',-10,1,1.12,5,3.1,seed%2?6:4)]
 if(hold){
  buildings.push(nest('loft','bunkhouse',-15,-14,.74,9,4,7,true),nest('court','chapel',15,-13,-.71,10,6,13,true),
   nest('mews','hut',12,3,-1.21,6,3.2,6.5),nest('scree','hut',-13,13,2.05,5,2.75,4),
   nest('spire','lookout',-7,-24,0,4.8,16,6),nest('east','lookout',9,-25,0,4,11,5))
  paths.push([-5,-3,-11,-9,1.2],[5,-3,11,-8,1.2],[0,8,7,5,1.1])
 }
 paths.push([0,0,0,-5,1.3],[-6,1,0,0,1],[0,0,5,-3,1])
 return {id,name,x,z,yaw,r:86,detail:133,view:1120,fixed:true,race:'krell',on:'bush',size:hold?'cluster':'camp',
  kind:hold?'Krell stronghold':'Krell outpost',text,watch:{invite:id==='gale-roost'?gale.id:id==='wind-spire'?spire.id:undefined,x:-2,z:10,range:24,standing:1,patrol:hold?3950:1750},
  ...(hold?{}:{household:{size:'post',why:'One keeper tends the nest while the watch is out.'}}),
  open:[{x:0,z:0,r:hold?29:18}],buildings,paths,
  props:[{id:'flame',type:'fire',x:5,z:2},{id:'line',type:'fishrack',x:7,z:-4,a:-.63},
   {id:'basket',type:'crates',x:-5,z:-4,a:.34},{id:'light',type:'lantern',x:-3,z:12},
   ...climb.slice(2,-1).map(([x,z])=>({type:'stones',x:x+Math.sign(x)*2.4,z}))],
  people:[{id:first.toLowerCase(),name:first+' '+last,sex,craft,lines:lines[first],age:35+seed%24,home:'hall',
   day:[[6,'line','mends a line'],[9,'hall',hold?'trades':'keeps the tally'],[16,'basket','sorts the catch'],[19,'flame','warms hands'],[22,'home','sleeps']],
   ...(hold?{trade:{standing:1,sells:{dressing:3,oil:4,cloth:6},buys:{fish:3}}}:{})}],
  beasts:[],finds:[],jobs:id==='gale-roost'?[gale]:id==='wind-spire'?[spire,door,night]:[]}
}

export default [
 watch('high-pinion','High-Pinion',24855,16540,0,'The wind comes up through the floor. Over the door hang the ribs of a pike that could have swallowed your boat.',['Skarra','Highperch','f','keeper of weights'],81,true),
 watch('scarp-hold','Scarp-Hold',21790,-12495,0,'A white trail twists up the scarp. The last stretch is strewn with fish scales.',['Karrak','Cliffborn','m','bone carver'],82),
 watch('gale-roost','Gale-Roost',31305,-10885,-.52,'Every spar points down the slope. The wind has combed the trees the same way.',['Whirra','Slipwind','f','wind reader'],83),
 watch('talon-crag','Talon-Crag',39810,5100,Math.PI,'A pair of nests leans out over the bay. There are claw marks in the stone.',['Tirrik','Redtail','m','net mender'],84),
 watch('wind-spire','Wind-Spire',36895,5195,Math.PI,'The first thing you hear on the climb is glass ringing. The second is a sharp intake of breath.',['Keeya','Longglide','f','glass cutter'],85)
]
