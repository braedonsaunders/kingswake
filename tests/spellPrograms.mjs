// A blank studio keeps the birds, flags and oncoming shore out of the count.
// Run in the crew browser queue with node tests/spellPrograms.mjs.
import {chromium} from 'playwright'
import {createServer} from 'vite'
import {createServer as http} from 'node:http'
import {once} from 'node:events'
import assert from 'node:assert/strict'

const vite=await createServer({server:{middlewareMode:true,hmr:false}})
const host=http(vite.middlewares)
let browser
try{
 host.listen(0,'127.0.0.1')
 await once(host,'listening')
 browser=await chromium.launch({channel:'chrome'})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(/GPUValidationError|Uncaptured WebGPU|pipeline creation failed/.test(m.text()))errors.push(m.text())})
 await page.route('**/empty',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><body></body>'}))
 await page.goto('http://127.0.0.1:'+host.address().port+'/empty')
 const result=await page.evaluate(async()=>{
  const {studio}=await import('/tests/studio.mjs'),{T,r}=await studio(480,270)
  const {sharedLight,grainMap}=await import('/src/webgpu/light.js')
  const {loadSurfaces}=await import('/src/surfaces.js'),{loadPlants}=await import('/src/foliage.js')
  sharedLight(r)
  await Promise.all([loadSurfaces(r),loadPlants(r)])
  const {burning}=await import('/src/flames.js'),{vapour,SMOKE}=await import('/src/vapour.js')
  const {iceRafts}=await import('/src/iceRafts.js'),{under}=await import('/shared/ice.js')
  const {makeHands}=await import('/src/hands.js')
  const {magicView}=await import('/src/magic.js'),{spells}=await import('/shared/spells.js')
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,16/9,.035,500),crew=new Map()
  const hands=makeHands(),p={id:1,ship:{x:0,y:0,z:0},worn:{},gear:{boardingaxe:3,wand:10,staff:13},tool:'hands',skills:{}}
  const w={time:10,province:{fields:[]}},g={p,w,players:[p],day:.5,sound:{near(){},emit(){}},lamps:{move(){}}}
  // Count unique pairs of compiled stages. Mirrored hands have opposite
  // winding and separate pipelines, but share the same program.
  const pairs=new Map(),draw=r._pipelines.getForRender
  r._pipelines.getForRender=function(o,...args){
   const pipeline=draw.call(this,o,...args)
   const key=pipeline.vertexProgram.id+'+'+pipeline.fragmentProgram.id
   if(!pairs.has(key))pairs.set(key,o.material.name||o.material.kw?.key||o.object.name||o.object.parent?.name||o.material.type)
   return pipeline
  }
  const paint=(kind='hands')=>{
   r.updateFrame(1/60)
   hands.update(.4,w.time,kind,0,0,16/9,g)
   r.render(scene,camera)
   r.render(hands.scene,hands.camera)
  }
  const smoke=vapour(8)
  smoke.begin();smoke.add(SMOKE,0,0,-4,1,.32,0,1,[1,1,1]);smoke.end()
  scene.add(smoke.mesh,burning([['flame',1,0,-5,1,2]]))
  const rafts=iceRafts(scene,{},'high',grainMap),ice={time:10,level:0,thaw:0,waterfront:w.province}
  // Build the normal winter meshes without surveying a whole lake.
  camera.position.y=300
  under({ice},()=>rafts(camera,true))
  camera.position.y=1
  const slab=scene.getObjectByName('Rafted ice')
  slab.visible=true;slab.count=1;slab.setMatrixAt(0,new T.Matrix4().makeTranslation(0,0,-6))
  paint('boardingaxe');paint('hands');paint('hands')
  const before=pairs.size
  const magic=magicView(scene,g)
  p.awakened=true
  for(const [id,key] of Object.keys(spells).entries()){
   p.spell=key
   for(const focus of ['hand','wand','staff']){
    const tier=p.gear[focus]||0
    p.cast={start:9,release:10.2,key,focus,tier}
    magic(camera,crew);paint()
    if(key==='fire'&&focus==='hand'){
     const until=performance.now()+10000
     while(!hands.scene.children.some(m=>m.material?.name==='Bare hands')){
      if(performance.now()>until)throw Error('No casting hands')
      await new Promise(done=>setTimeout(done,30));paint()
     }
     paint()
    }
   }
   delete p.cast
   const shot={id:id+1,by:1,spell:key,pos:{x:0,y:1,z:0},v:{x:0,y:0,z:-12},x:0,y:0,z:-6,start:9.6,land:10.1,life:.5,until:18,water:true}
   w.province.fields=[shot];magic(camera,crew);paint()
   shot.land=9.95
   if(key==='frost')shot.plate=2
   under({ice},()=>rafts(camera,false))
   magic(camera,crew);paint()
   w.province.fields=[]
  }
  await r.gpu.device.queue.onSubmittedWorkDone()
  if(r.gpu.faults.length)throw Error(r.gpu.faults.join('\n'))
  return {before,after:pairs.size,baseline:[...pairs.values()].slice(0,before),added:[...pairs.values()].slice(before)}
 })
 console.log(JSON.stringify(result))
 assert.deepEqual(errors,[])
 assert.ok(result.added.includes('Burning crust')&&result.added.includes('Bare hands'))
 assert.ok(result.after-result.before<=3)
}finally{
 await browser?.close()
 host.closeAllConnections()
 host.close()
 await vite.close()
}
