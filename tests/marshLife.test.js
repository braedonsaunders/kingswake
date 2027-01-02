import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {loadAtlas} from '../server/atlas.js'
import {marshLife,marshVisit} from '../src/marshLife.js'
import {shelter} from '../src/undergrowth.js'
import {yearStartFor} from '../shared/season.js'
import {smeltRun,feeding,specimen,yieldFor} from '../shared/angling.js'
import {anglingSound} from '../src/anglingSound.js'

const q={x:0,z:0,y:.12,yaw:0},bay={lee:.95,flow:.021}
const spring=time=>({time,yearStart:yearStartFor(time,5,9),province:{builds:[],fields:[],time}})
test('late spring at the reeds, from blackfly clouds at noon to mosquitoes at dusk',()=>{
 const w=spring(580),v=w.province
 const visit=(wind=9)=>marshVisit(w,q,{},wind,bay,0)
 assert.equal(visit(),'blackfly')
 assert.equal(visit(13),undefined)
 v.builds.push({...q,kind:'camp',done:true})
 assert.equal(visit(),undefined)
 v.builds[0].doused=800
 assert.equal(visit(),'blackfly')
 v.fields.push({...q,k:'smokepot',land:581,until:600})
 assert.equal(visit(),'blackfly');w.time++
 assert.equal(visit(),undefined)
 w.time=1200;v.time=1200;v.builds.length=0
 assert.equal(visit(),'mosquito')
 w.time=850
 assert.equal(marshVisit(w,q,{},8,bay,.3),'leech')
 assert.equal(marshVisit(w,q,{},8,{...bay,flow:.22},.3),undefined)
 w.yearStart=yearStartFor(w.time,1)
 assert.equal(visit(),undefined)
})
test('a wader can flick off a leech in a real reed bed without cost or injury',()=>{
 const c=loadAtlas(),root=new Scene(),w=spring(580),heard=[]
 const p={...q},g={walker:p,w,clock:0,sound:{emit:k=>heard.push(k)},note(){}}
 const visit=marshLife(root,c,g)
 search:for(let x=-22100;x<-16000;x+=12)for(let z=-4900;z<3500;z+=12){
  const h=c.height(x,z)
  if(h>=-.08||h<-.4||shelter(x,z).lee<.8)continue
  Object.assign(p,{x,z,y:h})
  visit.update(p);g.clock++
  if(root.children.length)break search
 }
 const [m]=root.children
 assert.equal(m?.name,'leech',JSON.stringify(p))
 assert.deepEqual(heard,['plop'])
 const before=JSON.stringify(w)
 visit.offer(p,(_r,_q,a)=>a.go())
 visit.update(p)
 assert.equal(m.visible,false)
 assert.equal(JSON.stringify(w),before)
})
test('the audible winter run matches the book and the catch at a hole',()=>{
 const a={ice:true,x:0,z:0,depth:3,light:'Dusk',season:'Winter'}
 assert.ok(smeltRun(a))
 for(const change of [{light:'Day'},{depth:7},{ice:false},{season:'Summer'},{level:2},{x:-175}])assert.ok(!smeltRun({...a,...change}))
 assert.equal(feeding(a,3)[0].id,'smelt')
 const f=specimen(a,3,true,()=>.01)
 assert.equal(f.id,'smelt');assert.ok(yieldFor(f).food)
 const heard=[],sound={ear:q,warm(){},emit:(k,o)=>heard.push([k,o.at.y])},listen=anglingSound()
 for(let i=0;i<5;i++)listen(sound,1,q,{...a,phase:'wait',at:1},null,1)
 assert.deepEqual(heard,[['plop',.09],['bubbles',.09]])
})
