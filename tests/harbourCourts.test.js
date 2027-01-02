import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {harbourCourts} from '../tools/harbourCourtList.js'
import {harbourJoins} from '../tools/harbourJoins.js'
import {otherWardAt} from '../shared/otherWards.js'
import {reserveAt} from '../shared/reserves.js'
import {track} from '../shared/roads.js'
import {lotDistance2,lotAt,lotsNear} from '../shared/lots.js'
import {courtFronts} from '../shared/courtWalks.js'
import {wardSolid} from '../shared/anchorWards.js'

test('the ridge courts open onto dry ground with room to cross between houses',()=>{
 const a=loadAtlas(),counts={}
 for(const q of harbourCourts){
  const {x,z,yaw,w,d,set,road}=q,s=Math.sin(yaw),c=Math.cos(yaw)
  const id=otherWardAt(x,z).city
  counts[id]=(counts[id]||0)+1
  assert.ok(w>=5&&w<=11&&d>=7&&d<=16)
  assert.ok(Math.hypot(x+s*(set+d/2)-road.x,z+c*(set+d/2)-road.z)<.02)
  const near=harbourCourts.filter(o=>q!==o&&Math.hypot(x-o.x,z-o.z)<30)
  for(const u of [-w/2,0,w/2])for(const v of [-d/2,0,d/2,d/2+set]){
   const X=x+u*c+v*s,Z=z-u*s+v*c
   assert.ok(a.height(X,Z)>.3&&!reserveAt(X,Z)&&!track(X,Z))
   assert.ok(near.every(o=>lotDistance2(o,X,Z)>.7**2))
  }
 }
 for(const id of ['rook','white','tarn','ash'])assert.ok(counts[id]>=70,id)
})

test('court paving joins facing doors, stays on dry rock and ends with the last house',()=>{
 const a=loadAtlas()
 const joins=harbourJoins.filter(p=>Math.abs(Math.hypot(p.x-p.road.x,p.z-p.road.z)-p.d/2-p.set)<.02)
 const ends=new Set([...harbourCourts,...joins].map(p=>p.road.x+','+p.road.z))
 for(const p of a.ports){
  const {landX:x,landZ:z}=p
  const actual=new Set()
  for(const [X,Z,u,v,r] of courtFronts(x,z,455)){
   const key=+(X+u/2).toFixed(2)+','+(+(Z+v/2).toFixed(2))
   assert.ok(ends.has(key)&&!actual.has(key),p.id+' '+key)
   actual.add(key)
   for(let k=0;k<=10;k++){
    const aX=X+k*u/10,aZ=Z+k*v/10,h=a.height(aX,aZ)
    assert.ok(h>.2&&!track(aX,aZ)&&!lotAt(aX,aZ,r)&&!wardSolid(aX,h+1,aZ,r,a))
   }
  }
  for(const q of lotsNear(x,z,445)){
   const key=q.road.x+','+q.road.z
   if(ends.has(key))assert.ok(actual.has(key),p.id+' '+key)
  }
 }
})
