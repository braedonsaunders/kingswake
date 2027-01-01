import {keeps} from '../src/handy.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {actor} from '../src/portsCitizens.js'
import {loadAtlas} from '../server/atlas.js'
import {founders} from '../shared/peoples.js'
import {district} from '../shared/streets.js'
test('all keepers reach the cloth and the bar, and lift what they have hold of when they are spoken to',()=>{
 const c=loadAtlas(),at=new T.Vector3()
 for(const port of c.ports){
  const d=district(c,port),site={d,root:new T.Group(),l:{},people:[],vendors:[{host:true,x:0,y:0,z:.51,a:0}]}
  const keeper=actor(site,d.npc.length+d.paths.length,{}),g=keeper.group,rag=g.getObjectByName('Bar cloth')
  let gap=0,left=0
  for(let i=0;i<120;i++){
   keeper.animate(i*.05,{x:0,z:1.8},i>75?'keeper':'')
   g.updateMatrixWorld(true)
   const palm=s=>g.worldToLocal(g.getObjectByName('hand'+s).localToWorld(at.set(0,-.085,0)))
   if(i<76||!keeps[port.id])gap=Math.max(gap,palm(-1).distanceTo(rag.position.clone().add(new T.Vector3(0,.034,0))))
   left=Math.max(left,Math.abs(palm(1).y-rag.position.y-.021))
  }
  // The point of the palm is that of a human hand; the other peoples have broader ones.
  assert.ok(gap<(founders(port)==='human'?.004:.02)&&left<.004,`${port.id} ${gap} ${left}`)
  const held=g.getObjectByName('In hand')
  assert.equal(!!held,!!keeps[port.id])
  if(held){
   const y=g.getObjectByName('hand-1').localToWorld(at.set(0,-.085,0)).y
   assert.ok(held.visible&&y>1.25&&y<1.6,port.id+' '+y)
   for(let i=0;i<60;i++)keeper.animate(6+i*.05,{x:0,z:1.8},'')
   assert.equal(held.visible,false,port.id+' puts it down again')
  }
  keeper.dispose()
 }
})
