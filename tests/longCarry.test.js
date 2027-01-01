import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {play} from './greatHunts.mjs'
import {dens} from '../shared/greatBeasts.js'
import {passage,carryId,onShell} from '../shared/longCarry.js'
import {reserveAt} from '../shared/reserves.js'
import {stride} from '../shared/lakeside.js'
import {launch,ownId,pull,floats} from '../shared/skiffs.js'
import {surveyDens,bloodAction} from '../server/greatBeasts.js'
import {cutsPainter} from '../server/longCarry.js'
import {tickSkiffs} from '../server/skiffs.js'

const home=dens.longcarry
function ridge(time=27){
 const lake=new World(null,()=>{}),p=lake.add('walker','Rowan'),w=lake.w,v=w.province,chart=lake.atlas
 w.time=time
 const x=home.x+6,z=home.z
 p.travel={x,z,y:chart.height(x,z),yaw:-Math.PI/2,pitch:0,steps:0}
 lake.tick()
 return {lake,w,v,p,chart,e:v.tracks[carryId]}
}
test('the first watch belongs to the snapper, unless a claim takes in the crossing',()=>{
 const {lake,w,v,p}=ridge(650)
 assert.ok(!v.tracks[carryId])
 w.time=2427
 const survey=()=>surveyDens(lake.marches,[p.travel])
 survey()
 const e=v.tracks[carryId]
 assert.ok(e?.hp)
 for(const a of [home,...passage])assert.ok(!reserveAt(a.x,a.z))
 v.builds.push({kind:'claim',x:passage[8].x-398,z:passage[8].z})
 survey()
 assert.ok(!v.tracks[carryId])
})
test('one snap and eight seconds still, even as the first watch ends',()=>{
 const {lake,w,v,p,e}=ridge()
 for(let i=0;i<60&&!e.wind;i++)lake.tick()
 assert.equal(e.move,'bill')
 assert.ok(e.wind-w.time>1.7)
 while(e.wind)lake.tick()
 assert.ok(p.hp<100)
 const {x,z,yaw,beat}=e,hp=p.hp
 for(let i=0;i<79;i++){
  lake.tick()
  assert.deepEqual([e.x,e.z,e.yaw,e.beat,p.hp],[x,z,yaw,beat,hp])
 }
 w.time=660
 surveyDens(lake.marches,[p.travel])
 assert.equal(v.tracks[carryId],e)
})
test('the far end can be cut with a blade, on the side where the bow sits',()=>{
 const e={x:0,z:0,y:0,wind:4,move:'painter',yaw:0,crossing:5,aim:{x:0,y:0,z:-8}}
 const q={x:-2.52,y:0,z:-6,yaw:Math.PI/2,tool:'axe'}
 assert.ok(cutsPainter(e,q))
 e.crossing=7
 assert.ok(!cutsPainter(e,q))
 q.x=2.52;q.yaw=-q.yaw
 assert.ok(cutsPainter(e,q))
 q.tool='hands'
 assert.ok(!cutsPainter(e,q))
})
test('a hunter can walk up the tail and stay on the shell all the way between waters',()=>{
 const {lake,w,v,p,chart,e}=ridge()
 const q={...p.travel}
 Object.assign(e,{yaw:q.yaw,warn:0,stun:w.time+6})
 function move(dx){
  for(let i=0;i<5;i++)stride(chart,q,dx,0,.02,v)
  lake.tick()
  lake.action(p,{type:'expedition',op:'move',x:q.x,z:q.z,y:q.y,yaw:q.yaw,pitch:0,tool:'hands'})
 }
 for(let i=0;i<16;i++)move(-3.6)
 assert.ok(onShell(e,p.travel))
 Object.assign(e,{stage:1,crossing:0,stun:0})
 let wet=0,water=false
 for(let i=0;i<990&&e.crossing<passage.length;i++){
  move(0)
  assert.ok(onShell(e,q)&&onShell(e,p.travel),'lost footing on leg '+e.crossing)
  if(!water&&e.y<-.5)wet++
  water=e.y<-.5
 }
 assert.equal(wet,2)
 assert.equal(e.crossing,passage.length)
 assert.equal(p.hp,100)
})
for(const starter of [true,false])for(const n of [1,2]){
 test('the whole carry one tick late, '+(starter?'starting kit':'tier four')+', '+n+' hunter(s)',()=>{
  const {seconds,e,crew,world,w}=play('longcarry',n,false,true,starter)
  assert.ok(seconds>=60&&seconds<=240)
  assert.ok(e.loose&&e.secondBow)
  assert.ok(crew.every(p=>p.gifts.drykeel))
  assert.equal(e.move,'bill')
  if(starter&&n===1){
   const survey=()=>surveyDens(world.marches,crew.map(p=>({...p.travel,id:p.id,hp:p.hp})))
   w.time+=15;survey();survey()
   assert.ok(!w.province.tracks[carryId])
   const late=world.add('later','Reed')
   late.travel={...crew[0].travel}
   crew.push(late);survey()
   const fresh=w.province.tracks[carryId]
   assert.ok(fresh&&fresh.hp===fresh.maxHp&&!fresh.loose&&!fresh.secondBow)
  }
 })
}
for(const canoe of [true,false])test('Dry Keel takes two and their cargo '+(canoe?'to the next water':'back to safety on expiry'),()=>{
 const {lake,w,v,chart,p}=ridge(660),guest=lake.add('guest','Friend')
 const yaw=-Math.PI/2,x=home.x-20,z=home.z-27,id=canoe?ownId(p):'elm',b=launch(x,z,yaw)
 const s=v.skiffs[id]={...b}
 p.awakened=true;p.will=100;p.blood='drykeel';p.gifts={drykeel:{at:1}}
 p.goods.ore=8;guest.goods.food=3
 const tap=()=>bloodAction(lake,p,{tap:true})
 tap();assert.equal(p.will,100)
 for(const [seat,o] of [p,guest].entries())o.travel={x,z,y:-.5,row:id,seat,yaw,pitch:0,steps:0}
 tap();tap();assert.equal(p.will,75)
 let dry=false
 for(let i=0;i<(canoe?111:57);i++){
  for(let j=0;j<5;j++)pull(b,{fwd:1,rush:true},.02,{chart,land:v,dry:true})
  lake.tick()
  lake.action(p,{type:'skiff',op:'move',x:b.x,z:b.z,yaw,look:yaw,pitch:0,v:4,l:1,r:1})
  assert.ok(Math.abs(s.x-b.x)<.002&&Math.abs(s.y-b.y)<.002)
  if(guest.travel.y>.3&&s.y>.8)dry=true
 }
 assert.ok(dry)
 w.time+=25
 tickSkiffs(lake)
 assert.ok(!s.portage&&floats(chart,v,s)&&!s.y)
 assert.ok(canoe?s.x<x-41:s.x>x-16)
 for(const o of [p,guest])assert.ok(o.travel.row===id&&Math.abs(o.travel.x-s.x)<2)
 assert.equal(p.goods.ore,8);assert.equal(guest.goods.food,3)
})
