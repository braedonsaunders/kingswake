import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {realmLand,walkable} from '../shared/lakeside.js'
import {cliffGap,cliffPlot,column,face} from '../shared/cliffs.js'
import {cliffMesh} from '../src/cliffMesh.js'

test('the near and distant cliff meet the same survey on three different banks',()=>{
 const a=loadAtlas()
 for(const [x,z] of [[11025,5103],[-43720,19440],[-49289,17249]]){
  let plots=0
  for(let i=Math.floor(x/8)-2;i<=Math.floor(x/8)+2;i++)for(let j=Math.floor(z/8)-2;j<=Math.floor(z/8)+2;j++){
   const list=cliffPlot(a,i,j)
   if(!list.length)continue
   plots++
   assert.ok(list.some(s=>s.h>6))
   const meshes=[0,1,2].map(k=>cliffMesh(list,x,z,k))
   let last=0
   for(const g of meshes){
    const p=g.attributes.position
    assert.ok(g.index.count>last)
    last=g.index.count
    assert.ok(p.array.every(Number.isFinite))
    for(const [s,k] of [[list[0],0],[list.at(-1),p.count-1]]){
     const y=k?s.h:p.getY(k),hit=face(column(s,s,0),y,{})
     assert.ok(Math.hypot(x+p.getX(k)-hit.x,z+p.getZ(k)-hit.z)<.002)
    }
    g.dispose()
   }
  }
  assert.ok(plots>0)
 }
})

test('a person wading into a shelf or a narrow face stops at the rock and can retreat',()=>{
 const a=loadAtlas(),chart=realmLand(a)
 for(const [x,z] of [[11032,5080],[11024,5104]]){
  const list=cliffPlot(a,x/8,z/8),k=Math.floor(list.length/2)
  const s=column(list[k-1],list[k],.5)
  const p={x:s.x-4*s.u,z:s.z-4*s.v,swim:true,y:-.59}
  const step=d=>walkable(chart,p,p.x+d*s.u,p.z+d*s.v,undefined,false)
  let steps=0
  while(steps<110&&step(.04))steps++
  assert.ok(steps>20&&steps<100)
  const gap=cliffGap(a,p.x,p.y,p.z,p.swim?.95:1.65)
  assert.ok(gap>.12&&gap<.32)
  assert.ok(step(-.06))
 }
})
