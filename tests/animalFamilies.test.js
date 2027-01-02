import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {herdById,herdSize,roam,habitat} from '../shared/wildlife.js'
import {beastScale} from '../shared/hunt.js'
import {yearStartFor} from '../shared/season.js'
import {survey,tickHunt} from '../server/hunt.js'

test('young leave smaller prints behind the adults during the rearing season',()=>{
 const {atlas:a}=new World(),time=110
 for(const id of ['-41.-4.glade6','-41.-3.glade11','-41.-1.water7','-40.-6.wood15','-40.-5.glade6']){
  const h=herdById(a,id)
  assert.equal(herdSize(h,{time,yearStart:yearStartFor(time,7)}),h.n+1)
  assert.equal(herdSize(h,{time,yearStart:yearStartFor(time,1)}),h.n)
  assert.ok(beastScale(h,h.n)<beastScale(h,0)*.8)
  for(let t=0;t<700;t+=2){
   const p=roam(a,h,h.n,t),q=roam(a,h,0,t)
   assert.ok(habitat(a,h,p.x,p.z),id)
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<3.4)
  }
 }
})
test('the hen escorts the duckling on the water as the drake draws the boat away',()=>{
 const world=new World(),g=world.marches,p=world.add('bird','Wren'),w=world.w
 w.time=110;w.yearStart=yearStartFor(110,7)
 const h=herdById(g.t,'-41.-1.water7'),at=roam(g.t,h,0,110)
 p.travel=null;Object.assign(p.ship,{active:true,x:at.x,z:at.z+1})
 for(let i=0;i<43;i++){survey(g,[]);tickHunt(g,[],{});w.time+=.1}
 const member=k=>g.hunt.animals[h.id+'/'+k]
 assert.equal(member(0).phase,'fly')
 for(const k of [1,h.n]){
  const e=member(k)
  assert.equal(e.phase,'swim')
  assert.equal(e.y,0);assert.ok(g.t.height(e.x,e.z)<0)
 }
})
test('a cub stays out of the fight even at close range',()=>{
 const world=new World(),g=world.marches,p=world.add('bear','Robin'),w=world.w
 w.time=110;w.yearStart=yearStartFor(110,7)
 const h=herdById(g.t,'-40.-5.glade6'),at=roam(g.t,h,h.n,110)
 p.travel={x:at.x,z:at.z+2,y:g.t.height(at.x,at.z+2),yaw:0,pitch:0,steps:0}
 world.tick()
 const cub=g.hunt.animals[h.id+'/'+h.n]
 assert.ok(cub.young&&!cub.target)
 assert.ok(g.hunt.animals[h.id+'/0'].warn>w.time)
})
