import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {iceClock,bearingIce} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
import {ownId,floats} from '../shared/skiffs.js'
import {fishingMark} from '../shared/shanty.js'
import {startFrame} from '../shared/start.js'
import {findLane} from '../shared/angling.js'
import {plot} from '../shared/navy.js'

test('a January newcomer can row through the Cut, tend both nets and keep fishing',()=>{
 const world=new World(),{w,atlas:t}=world
 w.yearStart=yearStartFor(w.time,1,9)
 iceClock(t,w,plot)
 w.shanty={phase:'after',at:0}
 const p=world.add('winter','Winter'),b=w.province.skiffs[ownId(p)]
 assert.ok(floats(t,w.province,b)&&!bearingIce(t,b.x,b.z))
 // Flood only the connected water. A gap in either the winter track or
 // the surveyed shallows blocks the crossing, even with both ends open.
 const start=[Math.round(b.x/2)*2,Math.round(b.z/2)*2],front=[start],seen=new Set()
 let there=false
 for(let i=0;i<front.length;i++){
  const [x,z]=front[i]
  if(Math.hypot(x+35153,z-4962)<4){there=true;break}
  for(let a=x-2;a<=x+2;a+=2)for(let v=z-2;v<=z+2;v+=2){
   const id=a+v*10000
   if(a< -36880||a> -35110||v<4580||v>6500||seen.has(id))continue
   seen.add(id)
   if(t.water(a,v)&&t.height(a,v)<-.21&&!bearingIce(t,a,v))front.push([a,v])
  }
 }
 assert.ok(there)
 assert.ok(front.some(([x,z])=>Math.hypot(fishingMark.x-x,fishingMark.z-z)<2))
 assert.ok(findLane(t,{...fishingMark,y:.4,yaw:startFrame().yaw+Math.PI},0))
 for(const [x,z] of [[-35157,4966],[-35150,4927],[-35144,4887],[-34592,4478],[-34447,4300],[-33542,2693],[-34568,4643],[-34160,-2994],[-33484,-3024]]){
  assert.ok(t.water(x,z)&&!bearingIce(t,x,z),x+','+z)
 }
 assert.ok(findLane(t,{x:-35153,z:4962,y:1,yaw:0},0))
})

test('the deep January track connects the landing places to the eastbound galley track',()=>{
 const {w,atlas:t}=new World()
 w.yearStart=yearStartFor(w.time,1,9)
 iceClock(t,w,plot)
 // Traverse the actual gaps between plates in both directions. Leave a
 // four metre turning margin to each side even for the smaller boats.
 function reachable(need,targets){
  const queue=[[-34568,4643]],seen=new Set()
  for(let i=0;i<queue.length&&targets.length;i++){
   const [x,z]=queue[i]
   targets=targets.filter(([a,b])=>b==null?x<a:Math.hypot(x-a,z-b)>9)
   for(const [a,b] of [[x-8,z],[x+8,z],[x,z-8],[x,z+8]]){
    const id=a+10000*b
    if(seen.has(id)||a< -35220||a> -32360||b< -3200||b>5100)continue
    seen.add(id)
    if(t.height(a,b)<-need&&t.water(a,b)&&!bearingIce(t,a,b)&&
     [[4,0],[-4,0],[0,4],[0,-4]].every(([u,v])=>!bearingIce(t,a+u,b+v)))queue.push([a,b])
   }
  }
  assert.deepEqual(targets,[])
 }
 reachable(.32,[[-35157,4966],[-34592,4478],[-34447,4300],[-33542,2693],[-34160,-2994],[-33484,-3024]])
 reachable(1.47,[[-32410]])
})
