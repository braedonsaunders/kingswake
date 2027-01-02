import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {harbourCourts} from '../shared/harbourCourts.js'
import {otherWardAt} from '../shared/otherWards.js'
import {reserveAt} from '../shared/reserves.js'
import {track} from '../shared/roads.js'
import {lotDistance2} from '../shared/lots.js'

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
