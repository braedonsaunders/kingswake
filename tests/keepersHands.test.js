import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {actor} from '../src/portsCitizens.js'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
test('all keepers reach the cloth and the bar, including during conversation',()=>{
 const c=loadAtlas(),at=new T.Vector3()
 for(const port of c.ports){
  const d=district(c,port),site={d,root:new T.Group(),l:{},people:[],vendors:[{host:true,x:0,y:0,z:.51,a:0}]}
  const keeper=actor(site,d.npc.length+d.paths.length,{}),g=keeper.group,rag=g.getObjectByName('Bar cloth')
  let gap=0,left=0
  for(let i=0;i<120;i++){
   keeper.animate(i*.05,{x:0,z:1.8},i>75?'keeper':'')
   g.updateMatrixWorld(true)
   const palm=s=>g.worldToLocal(g.getObjectByName('hand'+s).localToWorld(at.set(0,-.085,0)))
   gap=Math.max(gap,palm(-1).distanceTo(rag.position.clone().add(new T.Vector3(0,.034,0))))
   left=Math.max(left,Math.abs(palm(1).y-rag.position.y-.021))
  }
  assert.ok(gap<.004&&left<.004,port.id)
  keeper.dispose()
 }
})
