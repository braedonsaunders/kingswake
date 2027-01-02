import test from 'node:test'
import assert from 'node:assert/strict'
import {verge,vergeBlocked} from '../shared/roadVerge.js'
import {loadAtlas} from '../server/atlas.js'
import {addLotSheet,dropLotSheet,setLotExclusions} from '../shared/lots.js'
import {sheetKey} from '../shared/lidar.js'
import {gameScope,scopeFrom} from '../shared/gameScope.js'

test('a late front path clears its roadside post, including collision, in the correct save',()=>{
 const chart=loadAtlas()
 // A real bend at the High-Anchor shop that was blocked by a white post.
 const x=32891.56449,z=-10414.88168,i=Math.floor(x/256),j=Math.floor(z/256)
 const id=sheetKey(Math.floor(x/2304),Math.floor(z/2304))
 const previous=gameScope,one={},two={}
 let scope=one
 scopeFrom(()=>scope)
 const patch=()=>verge(chart,i,j)
 const post=()=>patch().find(q=>Math.hypot(q.x-x,q.z-z)<.01)
 try{
  const insert=rows=>addLotSheet(id,new TextEncoder().encode(JSON.stringify(rows)))
  insert([])
  const q=post()
  assert.ok(q&&vergeBlocked(chart,x,z,q.y))
  const before=patch()
  insert([[1,32885.36,-10401.37,2.719905,11,15.1,2,'shop','human',1160333372,2,32892.5,-10417.29,8]])
  assert.notEqual(patch(),before)
  assert.equal(vergeBlocked(chart,x,z,q.y),false)
  const after=patch()
  setLotExclusions([{x:32885,z:-10401,r:2}],two)
  assert.equal(patch(),after)
  scope=two
  assert.equal(post(),q)
  scope=one
  assert.equal(post(),undefined)
  insert([])
  assert.equal(post(),q)
 }finally{scopeFrom(previous);dropLotSheet(id)}
})

test('farm rails and loose sheaves leave the approach and the threshold clear',async()=>{
 const {farmBlocked}=await import('../shared/farms.js')
 const chart=loadAtlas()
 for(const [x,z] of [[-48781.078,-21259.507],[-47210.411,-21324.405],[-4487.001,-20971.632]])
  assert.ok(!farmBlocked(chart,x,z,chart.height(x,z),{builds:[]}))
})
