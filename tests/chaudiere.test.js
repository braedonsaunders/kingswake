import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from '../server/world.js'
import {launch,pull,aground,top} from '../shared/skiffs.js'
import {current,inReach,kettles,riverPoint,sectionAt,shelves,shelfHeight} from '../shared/chaudiere.js'
import {places} from '../shared/gazetteer.js'
import {hearPlaces} from '../src/audioPlaces.js'
import {yearStartFor} from '../shared/season.js'
import {bearingIce,iceClock} from '../shared/ice.js'

const world=new World(),chart=world.atlas,land=world.w.province
const mid=u=>riverPoint(u,sectionAt(u).mid)
test('the named rapid follows both banks and the kettle mark',()=>{
 const place=places.find(p=>p.name===kettles.name)
 assert.equal(kettles.x,place.x)
 assert.equal(kettles.z,place.z)
 for(let u=-60;u<=60;u+=4){
  const {lo,mid,hi}=sectionAt(u)
  for(const v of [lo,mid,hi]){
   const p=riverPoint(u,v)
   assert.ok(chart.water(p.x,p.z))
  }
  assert.ok(lo+2<mid&&mid<hi-2)
 }
 for(const b of shelves){
  const q=riverPoint(b.u,b.v)
  assert.ok(inReach(q.x,q.z)&&shelfHeight(q.x,q.z)>=b.h-.01)
  assert.ok(Math.abs(b.v-sectionAt(b.u).mid)>3.3)
 }
 assert.equal(current(0,0),null)
})
for(const f of [-1,1])test('a four and a half metre skiff can row '+(f<0?'up':'down')+' through the ledges',()=>{
 const a=mid(-54*f),q=launch(a.x,a.z,f>0?-2.25:.82)
 let u
 for(let i=0;i<1800;i++){
  u=(q.z-kettles.z-q.x+kettles.x)*Math.SQRT1_2
  if(f*u>53)break
  const p=mid(u+6*f),t=Math.atan2(p.x-q.x,q.z-p.z)-q.yaw
  const {x,z}=q
  pull(q,{fwd:.8,turn:Math.sin(t)*2-q.w*.9},.05,{chart,land})
  assert.equal(aground(chart,land,q).n,0)
  assert.ok(Math.hypot(q.x-x,q.z-z)<=top*.05+.0001)
  assert.equal(q.hit,0)
 }
 assert.ok(u*f>53)
})
test('a resting oarsman drifts downstream and hears the falls. Neither happens on ice',()=>{
 const p=mid(0),hear=()=>{
  const sounds=[]
  hearPlaces(p,{w:world.w,shore:chart},{open:1,night:0,storm:0,put:(k,v,at)=>{if(k==='falls')sounds.push({v,at})}})
  return sounds
 }
 const drift=()=>{
  const b=launch(p.x,p.z,0)
  for(let i=0;i<20;i++)pull(b,{},.05,{chart,land})
  return b.z-p.z
 }
 assert.ok(drift()>.3)
 assert.equal(hear().length,1)
 assert.ok(hear()[0].v>.75)
 world.w.yearStart=yearStartFor(world.w.time,1,6)
 iceClock(chart,world.w)
 assert.ok(bearingIce(chart,p.x,p.z))
 assert.equal(drift(),0)
 assert.deepEqual(hear(),[])
})

import {dams,damPlate} from '../src/frenchDams.js'
import {echoById} from '../shared/echoes.js'
test('the two documented dams are distinct, kept with the Dokis account in the Lake Book',()=>{
 assert.equal(echoById.get('big-chaudiere').kept,'dokis')
 assert.deepEqual(dams.map(d=>[d.count,d.width,d.logs]),[[5,17,true],[3,40,false]])
 for(const d of dams)assert.match(damPlate(d),new RegExp(d.name))
})
