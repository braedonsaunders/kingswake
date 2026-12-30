import {planWonders} from '../shared/wonders.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {planPlace,seatSite} from '../shared/settle/kit.js'
import {siteById,markAt} from '../shared/sites.js'
import {siteAction} from '../server/places.js'
import {knockFirst} from '../server/wonders.js'

function visit(t,custom,doings=[]){
 const s=planPlace({id:'test-wonder',x:400,z:60,yaw:.3,size:'stop',props:[{type:'sign',custom,x:0,z:0}],doings})
 planWonders(s)
 seatSite(s,()=>11)
 siteById.set(s.id,s)
 t.after(()=>siteById.delete(s.id))
 const events=[],world={w:{time:520,province:{sites:{state:{},found:{},open:{}}}},cool:new Map(),emit:e=>events.push(e),msg:line=>events.push({line})}
 const stand=id=>markAt(s,s.marks.find(m=>m.id==='do.'+id),world.w.time,world.w)
 const guest=(id,mark)=>({id,hp:100,tales:[],heard:[],travel:stand(mark)})
 const use=(p,id)=>{
  world.w.time++
  siteAction(world,p,{site:s.id,mark:'do.'+id})
  return events.at(-1)
 }
 return {s,events,world,guest,use,stand}
}

test('One door knocks first. A traveller at another cannot answer for you.',t=>{
 const {s,events,world,guest,use}=visit(t,'doors')
 assert.equal(s.marks.length,23)
 const p=guest(1,'door-1'),friend=guest(2,'door-1')
 knockFirst(world,p,s)
 knockFirst(world,friend,s)
 assert.equal(events.length,1)
 use(p,'door-12')
 assert.equal(events.length,1)
 assert.equal(use(p,'door-1').line,'“Come in.”')
 assert.equal(use(p,'door-1').line,'“Mind the cat.”')
 assert.equal(use(friend,'door-1').line,'“Come in.”')
 assert.equal(world.w.province.sites.state['test-wonder.do.door-1'],3)
 assert.ok(events.every(e=>e.type==='site'&&!e.only))
})

test('The fish has a way in, an eye at standing height and a way back down',t=>{
 const {s,guest,use,stand}=visit(t,'pickerel')
 const p=guest(1,'measure')
 assert.match(use(p,'measure').line,/39 feet/)
 assert.match(use(p,'measure').line,/40 feet/)
 Object.assign(p.travel,stand('enter'))
 use(p,'enter')
 assert.equal(p.travel.y,12.8)
 assert.equal(p.travel.yaw,Math.PI/2-s.yaw)
 use(p,'leave')
 assert.equal(p.travel.y,11)
})

test('All eighty steps agree with their landings in a turned plan',t=>{
 const {s}=visit(t,'grand-stair')
 for(let i=0;i<5;i++){
  const ramp=s.floors[i*2],landing=s.floors[i*2+1]
  assert.equal(ramp.to,3*i)
  assert.equal(ramp.y,landing.y)
  assert.equal(landing.y,3*i+3)
  assert.equal(landing.z,i%2?3.85:-3.85)
 }
})
