import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {World} from '../server/world.js'
import {deepFinds,richBand,richVein,deposit,deepVein,seamDelay} from '../shared/resources.js'
import {walkable} from '../shared/lakeside.js'
import {trades,marketBoard,costs,pays} from '../shared/market.js'
import {recipes} from '../shared/workshop.js'
import {lessons} from '../shared/materials.js'
import {weights} from '../shared/goods.js'

test('a level passage intersects a vein below each threshold without relying on a lucky heading',()=>{
 for(const [i,{depth}] of Object.values(deepFinds).entries()){
  assert.equal(richBand(-depth),i)
  assert.equal(richBand(-depth-.01),i+1)
  for(let j=0;j<2048;j++){
   const x=Math.sin(j)*39000,z=Math.cos(j*7)*9000,y=-depth-1-j%45
   assert.equal(richVein(x,y,z,2),0)
   let n=0
   for(;n<120;n++)if(richVein(x+n*.85*Math.sin(j*4),y,z+n*.85*Math.cos(j*4),100))break
   assert.ok(n<120,'no vein at '+[x,y,z])
  }
 }
})

test('a shaft teaches each first find, and a claimed lens stays exhausted across a restart',()=>{
 const log=[],world=new World(null,m=>log.push(m)),p=world.add('one','Miner'),x=-20992,z=384
 p.travel={x,z,y:world.atlas.height(x,z),steps:0,yaw:0,pitch:-1.2}
 p.tool='shovel';p.ship.active=false
 const counts={}
 for(let i=0;i<158&&p.travel.y> -300;i++){
  world.w.time+=2
  world.action(p,{type:'expedition',op:'attack',stroke:4})
  assert.ok(walkable(world.atlas,p.travel,x,z,world.w.province))
  if(world.earth.at(-1)?.pocket?.startsWith('lode:'))assert.ok(world.cool.get(p.id)>=world.w.time+.9+seamDelay-.001)
  for(const k in deepFinds)if(p.goods[k])counts[k]??=p.travel.y
 }
 for(const [k,f] of Object.entries(deepFinds)){
  assert.ok(counts[k]< -f.depth&&counts[k]> -f.depth-38,k+' '+counts[k])
  assert.equal(log.filter(m=>m.text?.includes(lessons[k])).length,1)
 }
 const after=new World(JSON.parse(JSON.stringify(world.save())))
 for(const e of after.earth)if(e.pocket?.startsWith('lode:')){
  // The foot of the cut may reach into the next lens. That one is still there.
  assert.notEqual(deposit(after.earth,e.x,e.lo,e.z,100)?.pocket,e.pocket)
 }
})

test('all three samples have a recipe, pack art, weight and buyers but no source at a harbour',()=>{
 for(const k in deepFinds){
  assert.ok(Object.values(recipes).some(r=>r[3][k]))
  assert.ok(weights[k]>0)
  assert.ok(existsSync(new URL('../public/art/gear/'+k+'.webp',import.meta.url)))
  let buyers=0
  for(const id in trades){
   const w={time:3000}
   assert.equal(costs(w,id,k,1),null)
   assert.ok(pays(w,id,k,1)>0)
   const {makes,wants}=marketBoard(w,{goods:{}},id)
   assert.ok(!makes.some(r=>r.k===k))
   if(wants.some(r=>r.k===k))buyers++
  }
  assert.equal(buyers,3)
 }
})

test('an old sample stays spent and keeps its original seam',()=>{
 const y=-84,z=0
 let x=0
 while(x<150&&deepVein(x,y,z,84)<0)x++
 assert.ok(x<150)
 assert.equal(richVein(x,y,z,84),0)
 assert.ok(deposit([],x,y,z,84))
 const earth=[{x,y,z,pocket:[x,y,z].map(a=>Math.floor(a/3)).join(',')}]
 assert.equal(deposit(earth,x,y,z,84),undefined)
 assert.equal(deposit([],x,-60,z,80),undefined)
})
