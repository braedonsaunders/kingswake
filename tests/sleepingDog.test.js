import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {beast,unpack} from '../src/beasts.js'
import {makeDog} from '../src/dog.js'
import book from '../src/wildCast.js'
import {litter} from '../shared/keptAnimals.js'

test('the sleeping dog rests on the floor with four paws and the brush above it',()=>{
 const base=beast('wolf')
 unpack(readFileSync(new URL('../public/wild/wolf.bin',import.meta.url)).buffer,book.wolf,base.levels)
 base.ready=true
 for(const pup of litter){
  const dog=makeDog(pup),{group,mesh}=dog,point=group.position.clone()
  for(let t=0;t<6;t++){
   dog.update(t,8,0,{lie:1,sit:1,doze:1})
   group.updateMatrixWorld(true)
   const lowest={},attr=mesh.geometry.attributes
   for(let i=0;i<attr.position.count;i++){
    mesh.getVertexPosition(i,point);point.applyMatrix4(mesh.matrixWorld)
    const weights=attr.skinWeight.array.subarray(i*4,i*4+4)
    const bone=mesh.skeleton.bones[attr.skinIndex.array[i*4+weights.indexOf(Math.max(...weights))]].name
    lowest[bone]=Math.min(lowest[bone]??1,point.y)
   }
   for(const k of ['ff1','ff-1','bf1','bf-1','tail1','hips'])
    assert.ok(Math.abs(lowest[k])<.027,pup.name+' '+k+' '+lowest[k])
  }
  dog.dispose()
 }
})
