import test from 'node:test'
import assert from 'node:assert/strict'
import {isPeople,settled,mixed,dweller} from '../shared/peoples.js'
import {builders,crew} from '../src/peoples/index.js'
import {Mason} from '../src/portsMason.js'

test('an orc street keeps its own houses in a town founded by somebody else',()=>{
 for(const id of settled){
  if(id==='orc')continue
  const port={id:'thorn',kind:'fort',people:[id,'orc']},who=crew({port})
  assert.ok(mixed(port))
  const plot={type:'house',x:10,z:-22}
  const local=dweller(port,plot,0)
  assert.equal(local,'orc')
  assert.ok(isPeople(dweller(port,plot,.97)))
  assert.equal(who(plot)[0],builders(local))
  assert.equal(who({...plot,type:'gate'})[0],builders(id))
  assert.notEqual(who(plot)[0].house,builders('human').house)
 }
})

test('every corner of an orc trade sign has a position and texture coordinates',()=>{
 const who=crew({port:{id:'kiln',kind:'forge',people:['orc']}})
 for(const kind of ['cloth','gun','general','hardware','inn']){
  const p={type:'house',w:9,d:7,y:0,floors:2,seed:57,use:kind==='inn'?'inn':'shop'}
  if(kind!=='inn')p.shop=p.inside={kind,door:2.72,ceiling:3.22}
  const b=new Mason(),[set,l]=who(p)
  for(let stage=0;stage<=2;stage++)set.house(b,p,l,stage)
  for(const [key,g] of Object.entries(b.batches))
   assert.ok(g.vertices.subarray(0,g.count*11).every(Number.isFinite),kind+' '+key)
 }
})
