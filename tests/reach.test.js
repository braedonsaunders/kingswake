import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {makeHands} from '../src/hands.js'
import {gap,edgeOf,impactTime,swingTime} from '../shared/reach.js'
import {melee} from '../shared/weapons.js'
for(const k of ['sword','steel','boardingaxe','maul','spear','knife','musket','axe','pick','hammer','shovel','drill','lantern']){
 test(k+' reaches the same surface in the view and on the server',()=>{
  const key=k==='steel'?'sword':k,h=makeHands(),p={tool:key,gear:{[k]:true,bayonet:true},x:0,y:0,z:0,thrustAt:1,skills:{fighting:1}}
  for(const power of melee(key)?[false,true]:[false]){
   const t=impactTime(key,power),period=swingTime(key,power)
   const g={p,w:{time:1+t},power}
   h.update(.01,1,key,0,0,16/9,g)
   h.update(.01,1+t,key,t/period,0,16/9,g)
   h.scene.updateMatrixWorld()
   let reach=0
   const v=new Vector3()
   h.track.children.at(-1).traverseVisible(o=>{
    const pos=o.geometry?.attributes.position
    if(!pos)return
    const ix=o.geometry.index
    for(let i=0;i<(ix?.count??pos.count);i++){
     v.fromBufferAttribute(pos,ix?ix.getX(i):i).applyMatrix4(o.matrixWorld)
     reach=Math.max(reach,-v.z/10)
    }
   })
   const edge=edgeOf(key,p)
   assert.ok(Math.abs(reach-edge)<.04,k+' '+reach+' vs '+edge)
   assert.ok(gap(p,{x:0,y:0,z:-reach-.33})<=edge)
   assert.ok(gap(p,{x:0,y:0,z:-reach-.44})>edge)
  }
 })
}
test('a bear is longer than it is wide, a hare is lower, and stairs count vertically',()=>{
 const p={x:0,y:0,z:0},b={kind:'bear',beast:true,scale:1.1,yaw:0,x:0,y:0,z:2}
 assert.ok(gap(p,b)<gap(p,{...b,yaw:1.57}))
 assert.ok(gap(p,b)<gap(p,{...b,kind:'hare'}))
 assert.ok(gap(p,{...b,y:4})>3)
})
