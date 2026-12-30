import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {World} from '../server/world.js'
import {harbour} from '../src/highseasHarbour.js'
import {layers} from '../src/surfaces.js'
import materials from '../src/materials.js'

test('a quay never stamps bare water, including on a return to the same port',()=>{
 const scene=new Scene(),town=new Group(),chart=new World().atlas,u={}
 const port=chart.ports.find(p=>p.id==='crown')
 const camera={position:{x:port.landX,z:port.landZ}}
 const update=harbour(scene,chart,u,'low')
 town.name=port.name
 scene.add(town)
 for(const [visible,ready,fade] of [[true,false,0],[true,true,1],[false,true,0],[true,false,0],[true,true,1]]){
  town.visible=visible
  town.userData.quayReady=ready
  update(camera)
  assert.equal(u.harbourFade.value,fade)
 }
})

test('the first terrain draw uses the colour and roughness of each soil',()=>{
 const names=['grass','sand','pebbles'],[colour]=layers(names)
 const bytes=colour.mipmaps[0].data
 for(const [i,name] of names.entries()){
  const {mean,rough}=materials[name]
  for(let c=0;c<3;c++){
   const v=bytes[i*4+c]/255
   assert.ok(Math.abs(((v+.055)/1.055)**2.4-mean[c])<.004)
  }
  assert.equal(bytes[i*4+3],Math.round(rough*255))
 }
})

test('Continue finishes the title skyline once and only shows the complete city',async t=>{
 const {makeCities}=await import('../src/portsCities.js')
 const {Mason}=await import('../src/portsMason.js')
 t.mock.method(Mason.prototype,'finish',()=>new Group())
 let tick=0
 t.mock.method(performance,'now',()=>++tick)
 const scene=new Scene(),eye={x:-22152,z:-445}
 const city=makeCities(scene,{height:()=>1},{},null,null,'high')
 assert.equal(city.prepare(eye).next().done,false)
 const root=scene.children[0]
 assert.equal(root.children.length,0)
 const finish=city.prepare(eye)
 while(!finish.next().done){}
 assert.equal(scene.children.length,1)
 assert.equal(root.children.length,1)
 assert.equal(root.children[0].visible,false)
 city.update(eye,{clock:110})
 assert.equal(city.pending(),false)
 assert.equal(root.children[0].visible,true)
 assert.equal(city.prepare(eye).next().done,true)
 assert.equal(root.children.length,1)
})

test('Continue prepares the streets in range and honours old claims received after the title',async t=>{
 const {cities}=await import('../shared/cities/blocks.js')
 const {makeCities}=await import('../src/portsCities.js')
 const {Mason}=await import('../src/portsMason.js')
 const s=cities[0],eye={x:s.x+1400,z:s.z},scene=new Scene()
 const plot=s.lots[0].plot,was=plot.gone
 t.mock.method(Mason.prototype,'finish',()=>new Group())
 const pen=new Proxy({},{get:()=>()=>{}})
 globalThis.document={createElement:()=>({getContext:()=>pen})}
 t.after(()=>{delete globalThis.document;plot.gone=was})
 const city=makeCities(scene,{height:()=>1},{},null,null,'high')
 const prepare=()=>{const job=city.prepare(eye);while(!job.next().done){}}
 prepare()
 const root=scene.children[0]
 assert.equal(root.children.length,2)
 assert.ok(root.children.every(o=>!o.visible))
 plot.gone=true
 prepare()
 assert.equal(root.parent,null)
 assert.equal(scene.children.length,1)
 city.update(eye,{clock:110})
 assert.equal(city.pending(),false)
 assert.equal(scene.children[0].children.filter(o=>o.visible).length,2)
})

test('a jump to a friend gives the new skyline extra turns and cancels abandoned work',async t=>{
 const {makeCities}=await import('../src/portsCities.js')
 const {Mason}=await import('../src/portsMason.js')
 t.mock.method(Mason.prototype,'finish',()=>new Group())
 const turns=[],scheduler=globalThis.scheduler
 globalThis.scheduler={yield:()=>new Promise(resolve=>turns.push(resolve))}
 t.after(()=>{if(scheduler)globalThis.scheduler=scheduler;else delete globalThis.scheduler})
 let now=0
 t.mock.method(performance,'now',()=>++now)
 const scene=new Scene(),away={x:0,z:0},eye={x:-22152,z:-445},g={clock:110}
 const city=makeCities(scene,{height:()=>1},{},null,null,'high')
 city.update(away,g)
 city.update(eye,g)
 assert.equal(turns.length,1)
 city.update(away,g)
 turns.shift()()
 await Promise.resolve()
 assert.equal(turns.length,0)
 assert.equal(scene.children.length,0)
 city.update(eye,g)
 assert.equal(city.pending(),true)
 for(let n=0;turns.length&&n<1000;n++){
  turns.shift()()
  await Promise.resolve()
 }
 assert.equal(turns.length,0)
 city.update(eye,g)
 assert.equal(city.pending(),false)
 assert.equal(scene.children[0].children[0].visible,true)
})
