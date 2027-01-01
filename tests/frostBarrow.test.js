import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {yearStartFor,yearDays,lakeDay} from '../shared/season.js'
import {barrowAt,kingsTrack,galeAt} from '../shared/winter.js'
import {iceHeight,iceMargin} from '../shared/ice.js'
import {hitAnimal} from '../server/hunt.js'
import {hideDamage} from '../server/greatBeasts.js'

function watch(x=8500,time=510,n=1){
 const log=[],world=new World(null,m=>log.push(m)),{w,marches:game}=world
 w.time=time;w.yearStart=yearStartFor(time,1,9)
 function add(i){
  const p=world.add('hunter'+i,'Hunter'+i)
  p.district='';p.tool='sword';p.travel={x:x+i*1.5,z:7,y:iceHeight,yaw:0,pitch:0,steps:0}
  return p
 }
 const crew=Array.from({length:n},(_,i)=>add(i))
 function tick(n=1){while(n-->0)world.tick()}
 const v=w.province,first=()=>Object.values(v.tracks).find(e=>e.den)
 tick()
 return {world,game,w,v,log,tick,crew,add,first,e:first()}
}

test('the ferry changes ground, closes on thaw and never stands inside a claim',()=>{
 const {w,v,world,e,tick}=watch()
 assert.equal(e.id,kingsTrack)
 w.time+=lakeDay*yearDays;tick(8)
 assert.notEqual(v.barrow.x,e.x)
 const {x,z}=v.barrow
 ;(v.holds??=[]).push({id:1,x:x+396,z})
 // No settlement tick for a bare claim marker.
 w.time+=1
 assert.notEqual(barrowAt(w,world.atlas).x,x)
 v.holds.pop()
 w.yearStart=yearStartFor(w.time,5,4)
 tick(7)
 assert.ok(!v.barrow&&!v.tracks[kingsTrack])
})

test('a side step clears the marked disc and a friend can break the curse',()=>{
 const {world,game,v,w,crew:[p,q],tick,e,add}=watch(8500,510,2)
 const start=e.maxHp
 hitAnimal(game,e,p.travel,start*.4)
 tick(19)
 assert.ok(galeAt(w,q.travel)>0)
 const c=v.fracture
 assert.ok(c.at>w.time+2)
 for(const a of [p,q])a.travel.z+=4
 tick(37)
 assert.ok(iceMargin(world.atlas,c.x,c.z)<0&&!p.travel.swim)
 hitAnimal(game,e,q.travel,e.hp)
 for(const a of [p,q])assert.match(a.gifts.winterblood.stone,/Seven notches/)
 tick(128)
 assert.ok(!v.tracks[kingsTrack])
 add(2);tick(7)
 const king=v.tracks[kingsTrack]
 assert.ok(king.hp>0)
 world.action(p,{type:'blood',hold:true})
 v.fracture=c
 assert.ok(hideDamage(king,p.travel,20,w.time,game,true)>20)
 assert.ok(!v.fracture&&king.stun>w.time)
})

test('standing in the break puts you in the water, still beside the fight',()=>{
 const {game,v,crew:[p],tick,e}=watch()
 hitAnimal(game,e,p.travel,e.hp*.4);tick(63)
 assert.ok(p.travel.swim&&p.wet&&v.fracture)
 assert.equal(p.hp,100)
})

for(const [x,time,den] of [[8500,510,'frostking'],[10000,744,'icewight'],[10000,510,'underice']]){
 test(den+' gives time to turn and guard with one tick of delay',()=>{
  const {e,crew:[p],log,w,tick}=watch(x,time)
  assert.equal(e.den,den)
  for(let i=0;i<90&&!e.wind;i++)tick()
  assert.ok(e.wind-w.time>1)
  while(e.wind-w.time>.32)tick()
  tick()
  p.travel.yaw=Math.atan2(e.x-p.travel.x,p.travel.z-e.z)
  p.guard=true
  tick(6)
  assert.ok(log.some(m=>m.kind==='parry'||m.kind==='block'))
 })
}
test('a travelling Gral cannot touch someone who keeps moving',()=>{
 const {tick,e,crew:[p]}=watch(10000)
 for(let i=0;i<110;i++){p.travel.z-=.53;tick()}
 assert.ok(e.submerged&&!e.swung&&p.hp===100)
 assert.ok(Math.abs(p.travel.z-e.z)<3)
})
test('light checks a wight and a shelter ends pursuit',()=>{
 const {w,v,e,crew:[p],tick,game}=watch(10000,744)
 p.tool='lantern';tick(78)
 assert.ok(!e.swung)
 assert.ok(hideDamage(e,{tool:'sword'},16,w.time,game,true)>16)
 p.tool='hands'
 v.banks=[{...p.travel,until:w.time+50}]
 tick(10)
 assert.ok(!v.tracks[e.id])
})

test('two swords can finish the ferry fight after a tick of input delay',()=>{
 const {world,crew,w,tick,e,v}=watch(8500,510,2)
 const crossed=new Set()
 for(let i=0;e.hp&&i<760;i++){
  const actions=[]
  for(const [j,p] of crew.entries()){
   const q=p.travel
   if(!q||p.down||q.swim)continue
   const c=v.fracture,leave=c&&Math.hypot(q.x-c.x,q.z-c.z)<3.1
   const d=Math.hypot(e.x-q.x,e.z-q.z)
   if(leave){
    crossed.add(c.at)
    q.z+=.47
   }else if(d>2.32){
    q.x+=(e.x-q.x)/d*.34
    q.z+=(e.z-q.z)/d*.34
   }
   q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
   const guard=e.wind>w.time&&e.wind-w.time<.36&&e.target===p.id
   actions.push(()=>{
    p.guard=guard
    if(!guard&&i%7===j&&d<2.75)world.action(p,{type:'combat',move:'attack'})
   })
  }
  tick()
  for(const act of actions)act()
 }
 assert.equal(e.hp,0)
 assert.ok(crossed.size>0)
 assert.ok(crew.every(p=>p.gifts?.winterblood))
})

test('a breathing hole opens before the blade and heals after the hunter leaves',()=>{
 const {tick,e,crew:[p],v,world}=watch(10000)
 tick(34)
 const h=v.breathing[0]
 assert.ok(e.submerged&&!e.wind&&iceMargin(world.atlas,h.x,h.z)<0)
 p.travel.z+=12
 tick(6)
 assert.ok(!e.wind)
 world.still.add(p.id)
 const friend=world.add('friend','Friend')
 friend.travel={x:8500,y:iceHeight,z:200,yaw:0,pitch:0,steps:0}
 tick(156)
 assert.ok(iceMargin(world.atlas,h.x,h.z)>0)
 assert.equal(p.hp,100)
})
