import test from 'node:test'
import assert from 'node:assert/strict'
import {directions,stones,weathered} from '../src/rockMesh.js'
import {wearRock} from '../src/rockShape.js'

test('geology worker and quick start make identical independent boulders',()=>{
 const detail=3,original=weathered(114,true,detail)
 const points=directions(detail)
 const rows=Array.from({length:6},(_,i)=>wearRock(points.slice(),112+i,i%3===2))
 stones(rows)
 const before=rows[2]
 assert.notEqual(weathered(114,false,detail).attributes.position.array,before[0])
 assert.notEqual(weathered(114,true,1).attributes.position.array,before[0])
 const ready=weathered(114,true,detail)
 assert.equal(ready.attributes.position.array,before[0])
 assert.equal(rows[2],null)
 ready.index.array[0]=999
 const again=weathered(114,true,detail)
 assert.deepEqual(again.index.array,original.index.array)
 for(const k of ['position','normal','color']){
  assert.deepEqual(original.attributes[k].array,ready.attributes[k].array)
  assert.deepEqual(original.attributes[k].array,again.attributes[k].array)
 }
})
