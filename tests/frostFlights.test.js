import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {scatter} from '../server/hunt.js'
import {herds,herdById,activeHerd,roam} from '../shared/wildlife.js'
import {yearStartFor} from '../shared/season.js'
import {makeBeast} from '../src/beasts.js'

const season=(time,month,day=1)=>({time,yearStart:yearStartFor(time,month,day)})
const address='-63.7.canadaGoose'
test('seven geese keep a southbound V across a survey boundary just before the freeze',()=>{
 const a=new World().atlas,h=herdById(a,address),time=(4.5-h.seed)*164
 assert.equal(h.n,7)
 assert.ok(!activeHerd(h,season(time,7)))
 assert.ok(!activeHerd(h,season(time,12)))
 assert.ok(!activeHerd(h,season(time+27,10,11)))
 for(const t of [time,time+21]){
  assert.ok(activeHerd(h,season(t,10,11)))
  const lead=roam(a,h,0,t)
  assert.equal(lead.z>4480,t>time)
  assert.ok(herds(a,lead.x,lead.z,710).includes(h))
  for(let k=1;k<h.n;k++){
   const {x,y,z}=roam(a,h,k,t),row=Math.ceil(k/2)
   assert.equal(lead.z-z,row*3)
   assert.equal(x-lead.x,(k%2?1:-1)*row*3)
   assert.ok(Math.abs(y-lead.y)<1)
  }
 }
})
test('the hunt and glass find the whole flight where the client sees it',()=>{
 const world=new World(),p=world.add('birder','Wren'),a=world.atlas
 const h=herdById(a,address),time=(4.5-h.seed)*164
 Object.assign(world.w,season(time,10,11))
 const {x,z}=roam(a,h,0,time)
 p.travel={x,z,y:Math.max(0,a.height(x,z)),pitch:0,yaw:0,steps:0}
 world.tick()
 world.action(p,{type:'spot',herd:h.id,scope:true})
 assert.ok(p.beasts.includes(h.kind))
 for(let k=0;k<h.n;k++){
  const at=roam(a,h,k,world.w.time),e=world.marches.hunt.animals[h.id+'/'+k]
  assert.ok(e)
  assert.deepEqual([e.x,e.y,e.z],[at.x,at.y,at.z])
 }
})
test('owl at night, raven on a winter road, falcon stooping at midday',()=>{
 const a=new World().atlas
 for(const [id,month,time] of [['-62.7.owl',6,1800],['-52.6.raven',1,670],['-62.7.peregrine',7,530]]){
  const h=herdById(a,id)
  assert.ok(activeHerd(h,season(time,month)))
  assert.ok(!activeHerd(h,season(2400-time,month)))
  const body=makeBeast(h.kind,{index:0})
  let lowest=Infinity,highest=0
  for(let i=0;i<300;i++){
   const t=time+i/10,q=roam(a,h,0,t),height=q.y-Math.max(0,a.height(q.x,q.z))
   assert.ok(height>4)
   lowest=Math.min(lowest,height);highest=Math.max(highest,height)
   body.update(t,.1,q.speed,{...q,air:true},10)
  }
  if(h.kind==='peregrine')assert.ok(lowest<12&&highest>46)
  body.dispose()
 }
})
test('the bill stays forward as a swan or goose stretches its neck',()=>{
 for(const kind of ['swan','canadaGoose']){
  const b=makeBeast(kind,{index:0})
  b.update(3,.1,14,{air:true,beat:.91},7)
  const pos=b.mesh.geometry.morphAttributes.position[0]
  let tip=0
  for(let i=1;i<pos.count;i++)if(pos.getZ(i)<pos.getZ(tip))tip=i
  assert.ok(pos.getZ(tip)<-.58&&pos.getY(tip)>.12)
  assert.ok(pos.array.every(v=>Math.abs(v)<.64))
  b.dispose()
 }
})

test('a shot sends the wedge climbing together before it settles on the same line',()=>{
 const world=new World(),p=world.add('hunt','Wren'),a=world.atlas,g=world.marches
 const h=herdById(a,address),time=(4.5-h.seed)*164
 Object.assign(world.w,season(time,10,11))
 const {x,z}=roam(a,h,0,time)
 p.travel={x,z,y:Math.max(0,a.height(x,z)),yaw:0,pitch:0,steps:0}
 world.tick()
 scatter(g,{x,z},36)
 for(let i=1;i<=50;i++){
  world.tick()
  for(let k=0;k<h.n;k++){
   const id=h.id+'/'+k,e=g.hunt.animals[id],q=roam(a,h,k,world.w.time)
   assert.equal(e.x,q.x)
   assert.equal(e.z,q.z)
   if(i===20)assert.ok(e.y>q.y+8&&g.w.tracks[id])
   if(i===50){
    assert.equal(e.y,q.y)
    assert.ok(!g.w.tracks[id])
   }
  }
 }
})
