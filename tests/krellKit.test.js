import test from 'node:test'
import assert from 'node:assert/strict'
import {Mason} from '../src/portsMason.js'
import {builders} from '../src/peoples/index.js'
import {croft} from '../src/settle/buildings.js'
import {peoples} from '../shared/peoples.js'

const set=builders('krell'),port={race:'krell'},l=set.livery({port})
function triangles(m){
 let sum=0
 for(const batch of Object.values(m.batches)){
  assert.ok(batch.vertices.subarray(0,batch.count*11).every(Number.isFinite))
  sum+=batch.used/3
 }
 return sum
}
test('the Krell have a complete street kit and keep their own colours',()=>{
 assert.equal(l.dye,peoples.krell.dye)
 const p={seed:61,x:0,z:0,w:12,h:6,d:7,opening:5,floors:2,inside:{ceiling:3,door:2}}
 for(const name of ['house','gate','wall','tower','monument']){
  assert.notEqual(set[name],builders('human')[name])
  const m=new Mason()
  for(let i=0;i<3;i++)if(name==='tower')set.tower(m,3,12,'',l,i)
  else set[name](m,p,l,i)
  assert.ok(triangles(m)>0)
 }
})
test('a distant nest keeps the vane in one timber batch and the near one has working chimes',()=>{
 const b={id:'roost',type:'hut',x:0,z:0,w:7,d:6,h:3,ridge:5},far=new Mason(),near=new Mason(),kit={chimneys:[]}
 croft(far,b,0,port)
 croft(near,b,0,port,kit)
 assert.deepEqual(Object.keys(far.batches),['oak'])
 assert.ok(far.batches.oak.maxY>10)
 assert.ok(triangles(far)<540)
 assert.ok(triangles(near)<9000)
 const heard=[],env={g:{sound:{emit:k=>heard.push(k)}},eye:{x:0,z:4},t:10}
 kit.site={y:5}
 kit.turn(env)
 kit.turn(env)
 assert.deepEqual(heard,['bone-chimes'])
})

test('the pike ribs and all four signal posts are visible in the single distant timber batch',async()=>{
 const {default:heights}=await import('../shared/settle/heights.js')
 for(const place of heights){
  const m=new Mason()
  for(const b of place.buildings)croft(m,b,0,place)
  assert.deepEqual(Object.keys(m.batches),['oak'],place.id)
  assert.ok(triangles(m)>0)
  assert.ok(m.batches.oak.maxY>(place.id==='high-pinion'?25:8),place.id)
 }
})
