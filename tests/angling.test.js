import {newGrowth,setRank,choose,attr} from '../shared/growth.js'
import {cabinOf} from '../shared/cabins.js'
import {hulls,vessel} from '../shared/navy.js'
import {hullPlan} from '../shared/hullDeck.js'
import {railSpot} from '../shared/railFishing.js'
import {newPockets} from '../server/goods.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {realmLand} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
import {seeded} from '../shared/rules.js'
import {castLane,findLane,charge,spot,openWater,rod,seam,sunlight,feeding,specimen,species,yieldFor,cupLength} from '../shared/angling.js'
import {initAngling,tickAngling,anglingAction,joinAngling,leaveAngling} from '../server/angling.js'

const atlas=realmLand(loadAtlas()),west=district(atlas,atlas.ports.find(p=>p.id==='west'))
// The end of the pier, looking out.
const pier=()=>({...west.spawn,yaw:west.yaw+Math.PI})
function lake(){
 const world={atlas,w:{time:0,shanty:{phase:'after'}},people:{},active:new Map(),messages:[],msg(...args){this.messages.push(args)},anglerRandom:seeded(791)}
 initAngling(world,true)
 function join(id){
  const fresh=!world.people[id]
  const p=world.people[id]??={...newPockets(),growth:newGrowth(),gear:{},goods:{food:2},id,name:'Fisher '+id,travel:pier(),food:44,hp:100}
  world.active.set(id,p)
  joinAngling(world,p,fresh)
  p.angling.rod=true
  return p
 }
 const p=join(1)
 function tick(n=1){
  for(let i=0;i<n;i++){
   world.w.time=Math.round((world.w.time+.1)*10)/10
   tickAngling(world)
  }
 }
 function input(op,params={},player=p){anglingAction(world,player,{op,...params})}
 function until(phase,player=p,n=140){
  while(n-->0&&player.fishing?.phase!==phase)tick()
  assert.equal(player.fishing?.phase,phase,JSON.stringify(player.fishing))
 }
 function cast(player=p,lure=0){
  input('wind',{lure},player)
  const q=player.travel,lane=castLane(atlas,q,rod(player))
  const held=Math.acos(1-2*seam(q,lane,world.w.time))*1.32/Math.PI
  tick(Math.round(held*10))
  input('cast',{held},player)
  assert.equal(player.fishing.phase,'flight')
  assert.ok(player.fishing.accurate)
 }
 function fight(player=p){
  until('bite',player)
  tick(5)
  input('strike',{},player)
  assert.equal(player.fishing.phase,'fight')
 }
 function reel(player=p,delay=1){
  let reeling=false
  for(let i=0;i<600;i+=delay){
   const f=player.fishing
   if(f.phase!=='fight')break
   if(f.tension<.38)reeling=true
   if(f.tension>.63)reeling=false
   input('play',{lean:-f.side,reeling},player)
   tick(delay)
  }
  assert.equal(player.fishing.phase,'net',JSON.stringify(player.fishing))
 }
 return {p,world,tick,until,input,cast,join,fight,reel}
}
test('nobody casts from the country, over the planks or while swimming',()=>{
 const q=pier(),camp=atlas.camps[0]
 assert.ok(findLane(atlas,q,0))
 assert.equal(findLane(atlas,{...q,swim:true},0),null)
 assert.equal(findLane(atlas,{...q,x:camp.x,z:camp.z,y:atlas.height(camp.x,camp.z)},0),null)
 assert.equal(openWater(atlas,q.x,q.z),false)
})
test('all province arrival piers reach real soundings with correct port attribution',()=>{
 const {p,cast,input}=lake()
 for(const port of atlas.ports){
  const town=district(atlas,port)
  p.travel={...town.spawn,yaw:town.yaw+Math.PI}
  const lane=castLane(atlas,p.travel,0)
  assert.ok(lane,port.id)
  cast()
  const f=p.fishing
  assert.equal(f.place,port.name)
  const s=atlas.sounding(f.x,f.z)
  assert.equal(f.depth,s>.25?s:-atlas.floor(f.x,0,f.z))
  input('stop')
 }
})
test('daily light, variable depth, cover and lure change the feeding profile',()=>{
 assert.deepEqual([0,800,1350,1600,2400].map(sunlight),['Dawn','Day','Dusk','Night','Dawn'])
 const point={x:22,z:14,depth:1,light:'Day'}
 const best=(props,n)=>feeding({...point,...props},n)[0].id
 assert.notEqual(best({},0),best({},1))
 assert.equal(best({},2),'pike')
 assert.equal(best({depth:4,light:'Night'},3),'burbot')
 assert.notEqual(best({},0),best({depth:6},0))
 const rng=seeded(142),ids=new Set()
 let careful=0,rushed=0
 for(let i=0;i<2000;i++){
  const s={...point,depth:1+i%6,light:sunlight(i)}
  const f=specimen(s,i%4,true,rng)
  ids.add(f.id)
  if(f.trophy)careful++
  if(specimen(s,i%4,false,rng).trophy)rushed++
  assert.ok(f.g>0&&f.cm<=species[f.id].max)
 }
 assert.deepEqual([...ids].sort(),Object.keys(species).filter(k=>!species[k].inland).sort())
 assert.ok(careful>rushed*2)
})
test('server rejects fabricated catches, reel results, locked lures, overlong charge and dry casts',()=>{
 const {world,p,input,tick}=lake()
 for(const lure of [2,3,5,NaN,[],{},'0','__proto__']){
  input('wind',{lure})
  assert.equal(p.fishing,null)
 }
 for(const op of ['net','strike','play','harvest','cast'])input(op,{held:1.32,fish:{g:9999999},choice:'sell'})
 assert.equal(p.gold,0)
 assert.equal(p.angling.landed,0)
 input('wind',{lure:0})
 input('cast',{held:999,x:1000,z:400})
 const lane=castLane(atlas,p.travel,0)
 assert.equal(p.fishing.distance,spot(atlas,p.travel,lane,charge(.18),0).distance)
 input('stop')
 input('wind',{lure:1})
 tick(101)
 assert.equal(world.lines.size,0)
 const camp=atlas.camps[0];Object.assign(p.travel,{x:camp.x,z:camp.z,y:atlas.height(camp.x,camp.z)})
 input('wind',{lure:1});input('cast',{held:1})
 assert.equal(p.fishing.phase,'lost')
 assert.equal(world.lines.size,0)
})
test('taps are false bites, strike and landing both have deadlines',()=>{
 const {p,cast,input,until,tick,reel,fight}=lake()
 cast();until('nibble')
 assert.equal(p.fishing.id,undefined)
 input('strike')
 assert.equal(p.fishing.reason,'early')
 cast();until('bite');tick(22)
 assert.equal(p.fishing.reason,'miss')
 cast();fight();reel();tick(38)
 assert.equal(p.fishing.reason,'late')
 input('net');assert.equal(p.angling.catch,null)
})
test('work each lure at fishing depth once, missed lifts still get bites',()=>{
 const {world,p,cast,input,until,tick}=lake()
 setRank(p,'fishing',20)
 const timings=[]
 for(const lure of [0,1,2,3]){
  cast(p,lure);until('wait')
  const f=p.fishing
  timings.push(f.tugAt-f.at)
  while(world.w.time<f.tugAt)tick()
  input('tug')
  assert.equal(f.worked,true)
  const first=f.tug
  tick(2);input('tug')
  assert.equal(f.tug,first)
  input('stop')
 }
 assert.ok(timings[3]>timings[1])
 cast();until('wait');input('tug')
 assert.equal(p.fishing.worked,false)
 until('bite')
})
test('cranking continuously and prolonged slack fail, movement and disconnect cancel',()=>{
 const {world,p,input,cast,fight,until,tick}=lake()
 cast();fight();until('lost')
 assert.equal(p.fishing.reason,'snap')
 cast();fight();input('play',{reeling:false});until('lost')
 assert.equal(p.fishing.reason,'slack')
 cast();p.travel.x+=1
 tick();assert.equal(world.lines.size,0)
 cast()
 leaveAngling(world,p);assert.equal(p.fishing,null)
 assert.equal(world.lines.size,0)
})
test('same lake, independent fish, synchronized net assist, rankings and timed cup',()=>{
 const {world,p,cast,input,join,tick,until,reel,fight}=lake()
 const b=join(2)
 cast();fight()
 cast(b)
 tick()
 assert.equal(p.fishing.helper,b.name)
 reel()
 assert.equal(p.fishing.until,p.fishing.at+5)
 input('net')
 assert.equal(p.angling.landed,1)
 assert.equal(b.angling.landed,0)
 input('stop',{},b)
 cast(b);fight(b);reel(b);input('net',{},b)
 const {hall,cup,records}=world.w.fishery
 assert.equal(hall.length,2)
 assert.ok(hall[0].g>=hall[1].g)
 assert.ok(records[hall[0].id])
 assert.equal(cup.board.length,2)
 const best=cup.board[0].who
 world.w.time=cupLength-.1
 tick()
 assert.equal(world.people[best].angling.wins,1)
 assert.equal(world.w.fishery.champion.who,best)
 assert.equal(world.w.fishery.cup.board.length,0)
 assert.equal(hall.length,2)
})
test('netting persists one pending catch, reward may be redeemed only once',()=>{
 for(const choice of ['cook','sell','release']){
  const {p,world,cast,fight,reel,input,join}=lake()
  cast();fight();reel()
  input('net')
  const landed=structuredClone(p.angling),v=yieldFor(landed.catch)
  assert.ok(landed.best[landed.catch.id])
  leaveAngling(world,p)
  join(1)
  assert.deepEqual(p.angling,landed)
  input('wind',{lure:0})
  input('harvest',{choice:'invalid'})
  assert.deepEqual(p.angling,landed)
  input('harvest',{choice});input('harvest',{choice})
  assert.equal(p.angling.catch,null)
  assert.equal(p.gold,choice==='sell'?v.gold:0)
  assert.equal(p.goods.food,choice==='cook'?v.food+2:2)
  assert.equal(p.growth.xp.fishing,landed.catch.xp+(choice==='release'?v.xp:0))
  assert.equal(p.angling.released,choice==='release'?1:0)
 }
})
test('servo at human reaction intervals trains through the first rod upgrade with a choice of lures',()=>{
 const {world,p,input,cast,fight,reel}=lake()
 for(let i=0;i<120;i++){
  const level=rod(p)
  p.travel.yaw=west.yaw+Math.PI+(i%2?.08:-.3)
  cast(p,i%Math.min(4,level+2));fight();reel(p,3);input('net')
  assert.equal(p.angling.landed,i+1)
  input('harvest',{choice:'release'})
 }
 assert.equal(rod(p),1)
 setRank(p,'fishing',45);assert.equal(rod(p),3)
 assert.equal(world.w.fishery.hall.length,1)
 assert.ok(world.w.fishery.hall[0].g>1000)
})
test('a sturgeon goes back, whatever anybody would rather',()=>{
 const {p,world,input}=lake()
 p.angling.catch={id:'sturgeon',g:41000,cm:171,trophy:false,points:800,place:'Sandy Island',lure:0,xp:5,at:0}
 for(const choice of ['cook','sell'])input('harvest',{choice})
 assert.equal(p.angling.catch.id,'sturgeon');assert.deepEqual([p.goods.food,p.gold],[2,0])
 const xp=p.growth.xp.fishing||0;input('harvest',{choice:'release'})
 assert.equal(p.angling.catch,null);assert.equal(p.growth.xp.fishing,xp+10);assert.equal(p.angling.released,1)
 const rate=(x,z)=>{const list=feeding({x,z,depth:7,light:'Dusk'},0),all=list.reduce((n,o)=>n+o.weight,0);return list.find(o=>o.id==='sturgeon').weight/all}
 assert.ok(rate(1300,1100)>rate(20000,1100)*1.8)
})

test('the big lake has no trout in it, and a creek has what was found in it',()=>{
 const mix=(a,lure)=>{const l=feeding(a,lure),all=l.reduce((n,o)=>n+o.weight,0);return Object.fromEntries(l.map(o=>[o.id,o.weight/all]))}
 for(const depth of [1,3,6])for(const light of ['Dawn','Day','Night']){const m=mix({x:40,z:9,depth,light},0);assert.equal(m.brook,0);assert.equal(m.laker,0)}
 const creek={x:9000,z:-20000,depth:.8,light:'Dawn',level:31}
 assert.ok(mix({...creek,fish:'Blacknose Dace,Brook Trout,Slimy Sculpin'},0).brook>.95)
 assert.ok(mix({...creek,depth:6,fish:'Lake Trout,Cisco,Burbot'},2).laker>.8)
 // Listed under one name or the other.
 assert.ok(mix({...creek,fish:'Walleye'},1).walleye>.9);assert.ok(mix({...creek,fish:'Burbot',light:'Night'},3).burbot>.9)
 const none=mix({...creek,fish:''},0);assert.ok(none.brook>.2);for(const k of ['sturgeon','muskie','gar','whitefish'])assert.equal(none[k],0)
})
test('fish run to the lengths and weights they really run to here',()=>{
 const grams=(id,cm)=>species[id].body*cm**3/100
 // Netted at 20 and 30 cm: 93 and 347 grams of perch. A keeper pickerel, a
 // 50 inch muskie of 30 pounds and more, and the 16 kilo sturgeon of the survey.
 for(const [id,cm,lo,hi] of [['perch',20,80,115],['perch',30,300,390],['walleye',45,750,1000],['pike',62,1300,1900],['bass',45.5,1361,1650],['muskie',127,13600,18500],['sturgeon',137,14500,19000],['gar',80,1100,1500]])assert.ok(grams(id,cm)>lo&&grams(id,cm)<hi,id+' '+cm+' '+grams(id,cm))
 const rng=seeded(5),mean=id=>{let n=0,t=0;for(let i=0;i<40000&&n<250;i++){const f=specimen({x:22,z:14+i%90,depth:species[id].depth,light:species[id].light==='night'?'Night':'Dusk'},species[id].bait.indexOf(1),false,rng);if(f.id===id){n++;t+=f.cm}}return t/n}
 for(const [id,lo,hi] of [['perch',19,26],['walleye',38,50],['cisco',27,36],['bass',29,40]]){const m=mean(id);assert.ok(m>lo&&m<hi,id+' averages '+m)}
 for(const s of Object.values(species))assert.ok(s.latin&&s.min<s.max&&s.bait.length===4&&Math.max(...s.bait)===1,s.name)
})

function anchored(hull='swift'){
 const game=lake(),{p,input,tick}=game
 p.travel=null
 const ship=p.ship=vessel(p.id,{id:'west',x:-21800,z:900,yaw:.4},hull)
 ship.active=true
 const over=(side=1)=>{
  input('wind',{side,lure:0})
  tick(8)
  input('cast',{held:.8,yaw:ship.yaw+side*Math.PI/2,x:0,y:700,z:0,depth:1000})
  assert.equal(p.fishing?.phase,'flight')
 }
 return {...game,ship,over}
}

test('both rails of every hull reach real fishing water, from a walkable deck spot',()=>{
 for(const hull of Object.keys(hulls)){
  const {ship,p,over,input}=anchored(hull)
  for(const side of [-1,1]){
   const q=railSpot(p,side),at=q.rail
   assert.ok(hullPlan(hull).free(at.x,at.z,at.y),hull)
   assert.equal(Math.sign(at.x),side)
   over(side)
   const f=p.fishing,lane=castLane(atlas,q,0)
   const expected=spot(atlas,q,lane,charge(.8),.8)
   for(const k of ['x','z','distance','depth','zone','place'])assert.equal(f[k],expected[k],hull+' '+k)
   assert.ok(Math.hypot(f.x-ship.x,f.z-ship.z)>hullPlan(hull).B*.5)
   input('stop')
  }
 }
})

test('a full cast, strike, fight and landing at anchor use the usual creel and rewards',()=>{
 const {p,over,input,fight,reel}=anchored()
 over(-1);fight();reel();input('net')
 assert.equal(p.angling.landed,1)
 assert.ok(p.angling.catch)
 input('harvest',{choice:'release'})
 assert.equal(p.angling.released,1)
})

test('a raised anchor, boarding party or new crewmate cancels the line before the next action',()=>{
 for(const what of ['anchor','board','friend','sink','wheel']){
  const {p,ship,join,over,until,input,world,tick}=anchored()
  over();until('wait')
  if(what==='anchor')ship.anchor=false
  if(what==='board')ship.board={enemy:12}
  if(what==='sink')ship.hp=0
  if(what==='friend'||what==='wheel'){
   const mate=join(2)
   Object.assign(mate,{ship,travel:null,mate:p.id})
   if(what==='wheel'){world.helms=new Map();ship.wheel=2}
  }
  if(what==='anchor'||what==='friend')input('tug')
  else tick()
  assert.equal(p.fishing,null,what)
  assert.equal(world.lines.size,0)
 }
})

test('no cast across the deck, at speed, from a guest ship, a station or a false rail',()=>{
 const {p,input,ship,tick,world,join}=anchored()
 for(const change of [{speed:.6},{anchor:false},{board:{}},{stations:{trim:p.id}},{id:9},{active:false},{pilotage:{}}]){
  p.ship={...ship,...change};input('wind',{lure:0,side:1})
  assert.equal(p.fishing,null)
 }
 p.ship=ship
 for(const side of [null,undefined,0,2,'1']){input('wind',{lure:0,side});assert.equal(p.fishing,null)}
 for(const yaw of [NaN,ship.yaw,ship.yaw-Math.PI/2]){
  input('wind',{lure:0,side:1});tick(8);input('cast',{yaw})
  assert.equal(p.fishing.phase,'lost')
  input('stop')
 }
 const mate=join(2)
 Object.assign(mate,{ship,travel:null,mate:p.id});ship.wheel=mate.id
 const c={deck:{ship:ship.id,hull:ship.hull,x:0,y:1.4,z:0}}
 world.helms=new Map([[p.id,c]])
 input('wind',{side:1,lure:0});assert.equal(p.fishing,null)
 const rail=railSpot(p,-1)
 Object.assign(c.deck,rail.rail)
 input('wind',{side:1,lure:0});tick(8);input('cast',{yaw:rail.yaw})
 assert.equal(p.fishing.phase,'flight')
 assert.ok(p.fishing.rail.x<0)
 tick(2);assert.equal(p.fishing.phase,'flight')
 c.deck.x=0;tick()
 assert.equal(p.fishing,null)
})

test('a moored captain must walk to an actual rail and stay there',()=>{
 const {p,ship,input,tick}=anchored()
 const at=railSpot(p,1)
 ship.active=false
 p.travel={x:ship.x,y:at.y,z:ship.z,aboard:true}
 input('wind',{side:1,lure:0})
 assert.equal(p.fishing,null)
 p.travel={x:at.x,z:at.z,y:at.y,yaw:at.out,aboard:true}
 input('wind',{side:-1,lure:0})
 tick(7);input('cast',{held:.7,yaw:at.out})
 assert.equal(p.fishing.phase,'flight')
 assert.ok(p.fishing.rail.x>0)
 p.travel.aboard=false;tick()
 assert.equal(p.fishing,null)
})

import {castRoom,nearbyGalley} from '../shared/fishingTraffic.js'
import {berthOf} from '../shared/galleys.js'
test('a galley across the head of the pier stops a cast, and a turn finds a clear lane',()=>{
 const {p,world,input,tick}=lake(),{head}=berthOf(atlas,'west')
 const q=p.travel={...head.D.world(0,head.front-.7),y:head.top,yaw:head.D.yaw+Math.PI}
 world.w.province={}
 for(world.w.time=0;world.w.time<24000;world.w.time+=5)if(nearbyGalley(atlas,world.w,q).some(b=>b.port==='west'))break
 const boats=nearbyGalley(atlas,world.w,q)
 assert.ok(boats.some(b=>b.port==='west'))
 assert.equal(castLane(atlas,q,0,q.yaw,boats),null)
 input('wind',{lure:0});tick(7);input('cast',{held:.7})
 assert.equal(p.fishing.reason,'galley')
 const lane=findLane(atlas,q,0,boats)
 assert.ok(lane.end>lane.min)
 q.yaw=lane.yaw
 input('wind',{lure:0});tick(7);input('cast',{held:.7})
 assert.equal(p.fishing.phase,'flight')
 const horizontal={x:0,z:0,yaw:0}
 assert.ok(castRoom({x:-10,z:0},1,0,25,[horizontal])<3,'paddles count even if the far end is open')
 assert.equal(castRoom({x:-10,z:25},1,0,25,[horizontal]),25)
})
test('A passenger can trail a line out of the moving stern but not cast across the deck',()=>{
 const {world,p,ship,input,tick,join}=anchored('frigate')
 const other=join(2)
 Object.assign(other,{travel:null,ship,mate:p.id})
 Object.assign(ship,{anchor:false,speed:2,wheel:other.id})
 const c=cabinOf(ship.hull)
 const deck={ship:p.id,hull:ship.hull,x:0,y:c.floor,z:c.end-1,yaw:Math.PI}
 world.helms=new Map([[p.id,{deck}]])
 input('wind',{lure:0,side:1});tick(8)
 input('cast',{held:.8,yaw:ship.yaw+Math.PI})
 assert.equal(p.fishing?.phase,'flight')
 const f=p.fishing,range=()=>Math.hypot(f.x-ship.x,f.z-ship.z),before=range()
 for(let i=0;i<22;i++){ship.z-=.16;ship.x+=.07;ship.yaw+=.012;tick()}
 assert.ok(p.fishing)
 assert.ok(Math.abs(before-range())<.01)
 ship.speed=4
 tick();assert.equal(p.fishing,null)
 ship.speed=2;ship.wheel=0
 world.helms.set(other.id,{deck:{...deck}})
 const act=()=>anglingAction(world,other,{op:'wind',lure:0,side:1})
 act();assert.equal(other.fishing?.rail.z,deck.z)
 world.helms.get(other.id).deck.z=c.z
 tick();assert.equal(other.fishing,null)
 act();assert.equal(other.fishing,null)
})

test('rods follow Fishing, a bought spoon works early, and Luck only changes the trophy roll',()=>{
 const {p,input}=lake()
 input('wind',{lure:2});assert.ok(!p.fishing)
 p.angling.spoon=true;input('wind',{lure:2});assert.equal(p.fishing.phase,'wind')
 input('stop');delete p.angling.spoon
 for(const [skill,index] of [[9,0],[10,1],[20,2],[45,3]]){
  setRank(p,'fishing',skill);assert.equal(rod(p),index)
  if(index){
   input('wind',{lure:Math.min(3,index+1)})
   assert.equal(p.fishing.phase,'wind');input('stop')
  }
 }
 const roll=()=>specimen({x:0,z:0,depth:4,light:'Dusk'},0,true,()=>.065,false,0,attr(p,'luck'))
 assert.ok(!roll().trophy)
 p.growth.spent.luck=19;assert.ok(roll().trophy)
})
test('a line has one reprieve and only of the kind chosen',()=>{
 for(const snap of [false,true]){
  const {p,cast,world,fight,tick}=lake()
  setRank(p,'fishing',30);choose(p,snap?'slipDrag':'takeSlack')
  cast();fight()
  const line=world.lines.get(p.id)
  for(let attempt=0;attempt<2;attempt++){
   Object.assign(p.fishing,{tension:snap?1:0,run:snap?1:0,reeling:snap})
   line.slack=1.18;tick()
   if(!attempt)assert.equal(p.fishing.phase,'fight')
  }
  assert.equal(p.fishing.reason,snap?'snap':'slack')
 }
})
test('a second bite, a clean hook, a long net, a pair and a solo lift are different landings',()=>{
 for(const mode of ['longNet','netPair','liftFish']){
  const {p,cast,world,until,input,tick,join}=lake()
  setRank(p,'fishing',mode==='liftFish'?100:90)
  if(mode!=='liftFish')choose(p,mode)
  cast();until('bite');until('nibble');until('bite')
  const line=world.lines.get(p.id)
  tick(Math.round(line.strike*3.8));input('strike')
  assert.ok(p.fishing.precise&&line.change-world.w.time>=3)
  if(mode==='netPair'){const other=join(2);cast(other)}
  Object.assign(p.fishing,{energy:0,range:line.lane.min+(mode==='longNet'?2:1),reeling:true})
  tick()
  if(mode==='liftFish')assert.equal(p.angling.landed,1)
  else{
   assert.equal(p.fishing.phase,'net')
   if(mode==='netPair')assert.ok(Math.abs(p.fishing.until-world.w.time-10)<.01)
  }
 }
})
