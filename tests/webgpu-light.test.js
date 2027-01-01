import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three/webgpu'
import * as gpu from '../src/webgpu/light.js'
import {makeLampfield} from '../src/lampfield.js'

test('The clock, six rooms, lamps and movers keep their slots in the shared buffer',()=>{
 const u={}
 for(const [k,value] of Object.entries({day:.8,rain:.92,submerged:0,gold:.31,
  lightDir:new T.Vector3(1,2,3).normalize(),radiance:new T.Color(.67,.47,.36),
  zenith:new T.Color(.2,.3,.4),horizon:new T.Color(.8,.7,.6),air:new T.Color(.33,.25,.24)}))u[k]={value}
 const indoor=Array.from({length:7},(_,i)=>({x:i,z:i+1,a:i*.5,w:4,d:3,y0:1,y1:7,gable:i,pane:i*.1}))
 const options={indoor,sun:.7,sky:.6,tint:[.5,.8,.7]}
 gpu.setLamps(50,12,.77,4)
 gpu.setDeck(-19,31,.82,.25)
 for(let i=0;i<4;i++)gpu.setMover(i,1,2,3,i,i%2?{x:1,z:0,slope:-.1,length:12}:null)
 assert.equal(gpu.kw.value,gpu.lightData)
 assert.equal(gpu.kw.bufferCount,41)
 assert.equal(gpu.deckMap.data,gpu.lampMap.image.data)
 assert.equal(gpu.lampMap.image.height,960)
 // Check the entire seeded grain tile against the original bake.
 assert.equal(gpu.grainMap.image.data.reduce((s,v)=>Math.imul(s,31)+v|0,0),657835865)
 const check=(slot,...values)=>assert.deepEqual(gpu.lightData.slice(slot*4,slot*4+values.length),new Float32Array(values))
 for(const [dt,rain,under,wet,frame] of [[1,.9,0,.09,1],[12,.9,0,.9,2],[2,.1,0,.878,3],[1,.1,1,0,4]]){
  u.rain.value=rain;u.submerged.value=under
  assert.deepEqual(gpu.daylight(u,dt,1030,options),{wet,frame})
  check(0,...u.lightDir.value.toArray(),.8,.67*.7*.5,.47*.7*.8,.36*.7*.7,.31)
  check(2,.2*.6*.5,.3*.6*.8,.4*.6*.7,wet,.8*.6*.5,.7*.6*.8,.6*.6*.7,6)
  check(5,.33,.25,.24,6,50,12,.77,4)
  for(let i=0;i<6;i++)check(13+i*3,i,i+1,Math.cos(i*.5),Math.sin(i*.5),4,3,1,7,i,i*.1,0,0)
  for(let i=0;i<4;i++){
   check(31+i,1,2,3,i)
   check(37+i,...(i%2?[1,-.1,0,12]:[0,0,0,0]))
  }
  check(35,-19,31,Math.cos(.82),Math.sin(.82),.25,0,0,0)
 }
})

test('Packed red and alpha normals keep one key across the texture upload',()=>{
 class Draw{
  constructor(material){this.material=material}
  getCacheKey(){return this.getMaterialCacheKey()}
  getMaterialCacheKey(){return this.material.normalMap.format}
 }
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}})
 renderer._objects={createRenderObject:m=>new Draw(m)}
 gpu.dressMaterials(renderer)
 const map=new T.Texture(),m=new T.MeshStandardMaterial({normalMap:map})
 m.defines.KW_PACKED=1
 const draw=renderer._objects.createRenderObject(m)
 const first=draw.getCacheKey()
 map.format=T.RGBA_ASTC_6x6_Format
 assert.equal(draw.getCacheKey(),first)
 assert.equal(m.normalMap,map)
 assert.equal(map.format,T.RGBA_ASTC_6x6_Format)
 delete m.defines.KW_PACKED
 assert.equal(draw.getCacheKey(),map.format)
 assert.notEqual(draw.getCacheKey(),first)
})

test('Plain material conversion retains the hooks and flags',()=>{
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}})
 gpu.dressMaterials(renderer)
 const light=gpu.sharedLight(renderer)
 const scene=new T.Scene()
 for(const name of ['Standard','Physical','Phong','Lambert','Basic']){
  const m=new T['Mesh'+name+'Material']()
  m.kw={key:'test',place:({position})=>position}
  m.defines={...m.defines,KW_NO_VIEW:1}
  const node=renderer.library.fromMaterial(m)
  assert.equal(node.kw,m.kw)
  assert.equal(node.defines.KW_NO_VIEW,1)
  assert.ok(node instanceof T['Mesh'+name+'NodeMaterial'])
  scene.add(new T.Mesh(new T.BoxGeometry(),m))
 }
 light.prepare(scene)
 for(const {material} of scene.children)assert.match(material.kwProgram,/KW_NO_VIEW/)
 light.dispose()
})

test('A deferred far pass keeps its last projection until the new depth is drawn',()=>{
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}})
 const draws=[],scene=new T.Scene(),eye=new T.PerspectiveCamera()
 const shadow=gpu.sharedLight(renderer).shadows
 // The widest map has its own slow turn, checked below.
 renderer.render=()=>{const t=renderer.getRenderTarget();if(t!==shadow.maps.vast)draws.push(t)}
 const {near,far}=shadow.maps
 for(const map of [near,far]){
  assert.equal(map.width,2048);assert.equal(map.height,2048)
  assert.equal(map.depthTexture.compareFunction,T.LessEqualCompare)
 }
 const p=new T.Vector3(0,2,0),sun=new T.Vector3(.1,.8,.5).normalize()
 shadow.follow(p,sun)
 shadow.draw(scene,eye)
 assert.deepEqual(draws.splice(0),[near,far])
 const prev=shadow.wide.shadow.matrix.clone(),origin=shadow.key.target.position.clone()
 const side=new T.Vector3().crossVectors(new T.Vector3(0,1,0),sun).normalize()
 shadow.follow(p.addScaledVector(side,.001),sun)
 assert.ok(origin.distanceTo(shadow.key.target.position)<1e-8)
 shadow.draw(scene,eye,false)
 assert.equal(draws.length,0)
 p.x+=31
 shadow.follow(p,sun);shadow.draw(scene,eye)
 assert.deepEqual(draws.splice(0),[near])
 const drawn=()=>new T.Matrix4().fromArray(gpu.lightData,32).multiply(shadow.matrix.value)
 const check=m=>drawn().elements.forEach((v,i)=>assert.ok(Math.abs(v-m.elements[i])<1e-6))
 check(prev)
 shadow.draw(scene,eye)
 assert.deepEqual(draws.splice(0),[far])
 check(shadow.wide.shadow.matrix)
 assert.equal(renderer.getRenderTarget(),null)
 shadow.dispose()
})

test('Rewinding the clock in a different port does not strand its lamp map',()=>{
 const g={clock:50},field=makeLampfield(g)
 const move=x=>{
  const eye=new T.Vector3(x,2,0)
  for(let i=0;i<100;i++){
   field.update(eye,0,true)
   if(!field.info().busy)break
  }
  assert.equal(field.info().centre.x,x)
  assert.equal(gpu.lightData[24],x)
 }
 move(0)
 g.clock=38
 move(3200)
})

test('The sun sorts only casters and keeps distant extras out of the near map',()=>{
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(),shadow=gpu.sharedLight(renderer).shadows
 const hull=new T.Mesh(),sail=new T.Mesh(),ridge=shadow.far(new T.Mesh()),batch=new T.Mesh()
 hull.add(sail);sail.castShadow=true;batch.isStageBatch=true
 for(const m of [hull,sail,ridge,batch])m.frustumCulled=false
 scene.add(hull,ridge,batch)
 const pipe=renderer.drawingPipeline,cull=pipe.isCulled,lists=[]
 renderer.copyTextureToTexture=()=>{}
 renderer.render=(world,camera)=>{
  const drawn=[]
  pipe.begin(camera,{})
  pipe.project(world,camera,0,{push:o=>drawn.push(o)},null)
  lists.push(drawn)
  assert.equal(pipe.isCulled(hull,eye),false)
 }
 shadow.follow(new T.Vector3(),new T.Vector3(1,2,3).normalize())
 shadow.draw(scene,eye)
 assert.deepEqual(lists,[[sail,batch],[sail,ridge,batch]])
 assert.equal(pipe.isCulled,cull)
 renderer.render=()=>{throw Error('interrupted')}
 assert.throws(()=>shadow.draw(scene,eye),/interrupted/)
 assert.equal(pipe.isCulled,cull)
 shadow.dispose()
})

test('Each cascade restores its own still depth and redraws only moving casters',()=>{
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(),shadow=gpu.sharedLight(renderer).shadows
 const sun=new T.Vector3(1,2,3).normalize(),p=new T.Vector3()
 const {near,far}=shadow.maps,draws=[],copies=[],clips=new Map(),casters=[]
 function mesh(name){
  const m=new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial())
  m.name=name;m.castShadow=true;scene.add(m)
  return m
 }
 const wall=mesh('wall'),boat=mesh('boat'),leaf=mesh('leaf')
 leaf.material.kw={place:({position})=>position}
 renderer.copyTextureToTexture=(from,to)=>copies.push([from,to])
 renderer.render=(world,camera)=>{
  assert.equal(world,scene)
  assert.equal(camera.sunEye,eye)
  const visit=renderer.getRenderObjectFunction()
  world.updateMatrixWorld()
  for(const m of world.children)visit(m,world,camera,m.geometry,m.material)
 }
 renderer.renderObject=(m,world,camera,g,material)=>{
  clips.set(camera,material.sunClip)
  casters.push(material)
  draws.push([renderer.getRenderTarget()===near?'near':'far',m.name,camera.stageShadow,renderer.autoClear])
 }
 shadow.follow(p,sun);shadow.draw(scene,eye)
 // The two plain meshes share a caster within each cascade. The leaf
 // has its own vertex hook and each sun camera needs its own bindings.
 assert.equal(casters[0],casters[1])
 assert.equal(casters[3],casters[4])
 assert.equal(new Set(casters).size,4)
 assert.equal(clips.size,2)
 assert.equal(new Set(clips.values()).size,2)
 for(const [camera,clip] of clips)assert.ok(clip.value.equals(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)))
 const initial=draws.splice(0)
 assert.deepEqual(initial,['near','far'].flatMap(k=>[[k,'wall','static',true],[k,'boat','static',true],[k,'leaf','skip',false]]))
 const [[src,a],[dst,b]]=copies.splice(0)
 assert.equal(src,near.depthTexture);assert.equal(dst,far.depthTexture);assert.notEqual(a,b)
 shadow.follow(p.set(1,0,0),sun)
 shadow.refresh()
 shadow.draw(scene,eye);shadow.draw(scene,eye)
 assert.deepEqual(draws.splice(0),[['near','leaf','skip',false],['far','leaf','skip',false]])
 assert.deepEqual(copies.splice(0),[[a,src],[b,dst]])
 boat.position.x++
 shadow.draw(scene,eye)
 assert.ok(draws.some(d=>d[1]==='wall'&&d[3]))
 draws.length=0
 boat.position.x++
 shadow.draw(scene,eye)
 assert.deepEqual(draws.splice(0),[['near','boat','skip',false],['near','leaf','skip',false]])
 scene.remove(wall,leaf,boat)
 shadow.draw(scene,eye)
 assert.equal(draws.length,0)
 renderer.late={pending:1}
 scene.add(wall)
 shadow.draw(scene,eye)
 renderer.late.pending=0
 shadow.draw(scene,eye)
 shadow.draw(scene,eye)
 assert.deepEqual(draws,[['near','wall','static',true],['near','wall','static',true]])
 assert.equal(renderer.autoClear,true)
 assert.equal(renderer.getRenderTarget(),null)
 shadow.dispose()
})

test('The widest map waits for a free frame and then holds still',()=>{
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}}),draws=[],scene=new T.Scene(),eye=new T.PerspectiveCamera()
 const shadow=gpu.sharedLight(renderer).shadows,{vast}=shadow.maps
 renderer.render=()=>draws.push(renderer.getRenderTarget())
 const p=new T.Vector3(0,2,0),sun=new T.Vector3(.1,.8,.5).normalize(),far=()=>draws.splice(0).filter(t=>t===vast).length
 const frame=()=>{shadow.follow(p,sun);shadow.draw(scene,eye,false)}
 frame();assert.equal(far(),0)
 frame();assert.equal(far(),1)
 p.x+=100;frame();frame();assert.equal(far(),0)
 p.x+=100;frame();frame();assert.equal(far(),1)
})

test('A jump in daylight replaces both drawn projections even between scheduled updates',()=>{
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}})
 const shadow=gpu.sharedLight(renderer).shadows,scene=new T.Scene(),eye=new T.PerspectiveCamera(),draws=[]
 // The widest map has its own slow turn, checked below.
 renderer.render=()=>{const t=renderer.getRenderTarget();if(t!==shadow.maps.vast)draws.push(t)}
 const centre=new T.Vector3(),sun=new T.Vector3(.4,.9,.1).normalize()
 shadow.follow(centre,sun);shadow.draw(scene,eye)
 draws.length=0
 shadow.refresh();shadow.draw(scene,eye)
 assert.deepEqual(draws.splice(0),[shadow.maps.near])
 sun.set(-.7,.3,.2).normalize()
 shadow.follow(centre,sun);shadow.draw(scene,eye,false)
 assert.deepEqual(draws.splice(0),[shadow.maps.near,shadow.maps.far])
 const wide=new T.Matrix4().fromArray(gpu.lightData,32).multiply(shadow.matrix.value)
 for(const {elements:e} of [shadow.matrix.value,wide]){
  const direction=new T.Vector3(-e[2],-e[6],-e[10]).normalize()
  assert.ok(direction.distanceTo(sun)<1e-6)
 }
 shadow.follow(centre,sun);shadow.draw(scene,eye,false)
 assert.equal(draws.length,0)
 shadow.dispose()
})

test('Lamp clusters keep the strongest lights in each volume and follow the eye',async()=>{
 const {lampClusters}=await import('../src/webgpu/lightLamps.js')
 const c=lampClusters(),p=new T.Vector3(0,2,0)
 const lights=Array.from({length:230},(_,i)=>({x:1,y:2,z:3,I:i+1}))
 assert.ok(c.update(p,lights))
 assert.equal(c.lights.length,230)
 assert.equal(c.update(p,lights),false)
 const a=c.table.array,offset=4*(1024+3*((4*32+16)*32+16))
 assert.equal(a[offset],6)
 for(let i=0;i<6;i++)assert.equal(a[4*a[offset+4+i]+3],230-i)
 c.update(p.set(512,2,0),lights)
 assert.equal(c.lights.length,0)
 assert.equal(a[offset],0)
})

test('Local shadow faces include detached walls, then follow an opened door and a removed wall',async()=>{
 const {localFaces}=await import('../src/webgpu/lightBlockers.js')
 const scene=new T.Scene(),eye=new T.Vector3(),door=new T.Mesh(new T.BoxGeometry(1,2,.2))
 door.castShadow=true
 const faces=localFaces({scene,towns:{pick:visit=>{if(door.visible)visit(door)}}})
 faces.update(eye)
 assert.equal(faces.count,36)
 const v=faces.vertices[0]
 door.position.x=2;door.updateMatrixWorld()
 for(let i=0;i<12;i++)faces.update(eye)
 assert.equal(faces.vertices[0],v+2)
 door.visible=false
 for(let i=0;i<12;i++)faces.update(eye)
 assert.equal(faces.count,0)
})

test('Only the main eye moves the lamp cache when drawing both sun maps',async()=>{
 const {nearbyLamps}=await import('../src/webgpu/lightLamps.js')
 const renderer=new T.WebGPURenderer({canvas:{width:32,height:32}})
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(),key=new T.DirectionalLight()
 key.castShadow=true
 scene.add(key)
 const lamps=nearbyLamps({scene,options:{quality:'high'}}),eyes=[]
 lamps.draw=(r,p)=>eyes.push(p)
 renderer.render=()=>{}
 const sun=gpu.sunShadow(renderer,key)
 sun.follow(new T.Vector3(),new T.Vector3(1,2,3).normalize())
 renderer.render(scene,eye)
 assert.deepEqual(eyes,[eye.position])
 nearbyLamps({scene,options:{quality:'low'}})
 sun.dispose()
})

test('The probe field updates one slice, reuses solid faces and resets after a jump',async t=>{
 const {probeGrid}=await import('../src/webgpu/lightProbeGrid.js')
 const {nearbyLamps}=await import('../src/webgpu/lightLamps.js')
 const g={scene:new T.Scene(),options:{quality:'low'},shore:{height:()=>2}}
 assert.equal(nearbyLamps(g),undefined)
 const usage=globalThis.GPUBufferUsage
 if(!usage){
  globalThis.GPUBufferUsage={UNIFORM:1,COPY_DST:2,STORAGE:4}
  t.after(()=>{delete globalThis.GPUBufferUsage})
 }
 const original=gpu.lightData.slice()
 t.after(()=>gpu.lightData.set(original))
 let frame
 const calls=[],target={},sun={maps:{near:{depthTexture:{}}},matrix:{value:new T.Matrix4()}}
 const device={
  queue:{submit(){},writeBuffer(dst,offset,data){
   if(dst===target)calls.push('reset')
   else if(data.length===112)frame=data.slice()
  }},
  createBuffer:()=>({destroy(){}}),createShaderModule(){},createBindGroup(){},
  createComputePipelineAsync:async({compute})=>({name:compute.entryPoint,getBindGroupLayout(){}}),
  createCommandEncoder:()=>({clearBuffer(){},finish(){},beginComputePass:()=>({
   setPipeline(p){this.name=p.name},setBindGroup(){},end(){calls.push('end')},dispatchWorkgroups(x,y){calls.push([this.name,x,y])}
  })})
 }
 const renderer={backend:{device,createStorageAttribute(){},get:()=>({buffer:target,texture:{createView(){}}})}}
 const faces={upload:()=>({positions:{},colours:{}}),revision:0,count:36}
 for(const [quality,width] of [['high',24],['balanced',16]]){
  const eye=new T.Vector3(-53,4,18),probes=probeGrid(g,faces,quality)
  const draw=busy=>probes.update(renderer,eye,sun,[],false,busy)
  draw()
  await new Promise(done=>setImmediate(done))
  const walls=['walls',1,1],slice=['gather',width/8,width/8]
  draw();draw()
  assert.deepEqual(calls.splice(0),['reset',walls,slice,'end',slice,'end'])
  faces.revision++
  draw(true)
  assert.deepEqual(calls,[])
  draw(true)
  assert.deepEqual(calls.splice(0),[walls,slice,'end'])
  eye.z+=100
  draw(true)
  assert.deepEqual(calls.splice(0),['reset',walls,slice,'end'])
  for(let i=1;i<width;i++)draw()
  assert.equal(calls.splice(0).length,2*(width-1))
  draw()
  assert.deepEqual(calls,[])
  g.shore.version=width
  draw()
  assert.deepEqual(calls.splice(0),[slice,'end'])
  // The two lamps have the same power. Only the one inside has
  // the boost of the clustered room light and the extra upward rays.
  gpu.lightData[23]=1;gpu.lightData[26]=1
  gpu.lightData.set([eye.x,eye.z,1,0,4,3,1,6],52)
  const lamps=[{x:eye.x+8,y:4,z:eye.z,I:10},{x:eye.x,y:4,z:eye.z,I:10}]
  probes.update(renderer,eye,sun,lamps,true)
  assert.deepEqual([frame[29],frame[30],frame[35],frame[39]],[2,2,10,27])
  probes.update(renderer,eye,sun,[],false)
  assert.equal(frame[29],0)
  assert.equal(frame[30],0)
  calls.length=0
  probes.dispose()
 }
})

test('A rolling hull skips its tiny faces until the scale or the wood changes',async()=>{
 const {localFaces}=await import('../src/webgpu/lightBlockers.js')
 const scene=new T.Scene(),eye=new T.Vector3(),geo=new T.BufferGeometry()
 const data=new T.InterleavedBuffer(new Float32Array([0,0,0,.1,0,0,0,.1,0,0,1,0]),3)
 const p=new T.InterleavedBufferAttribute(data,3,0)
 geo.setAttribute('position',p)
 geo.setIndex([...Array.from({length:1024},()=>[0,1,2]).flat(),0,1,3])
 const hull=new T.Mesh(geo),faces=localFaces({scene})
 hull.castShadow=true;scene.add(hull)
 function rebuild(){
  hull.updateMatrixWorld()
  for(let i=0;i<12;i++)faces.update(eye)
  return faces.count/3
 }
 assert.equal(rebuild(),1)
 const read=p.getX
 let reads=0
 p.getX=function(i){reads++;return read.call(this,i)}
 hull.rotation.z=.23
 assert.equal(rebuild(),1)
 assert.equal(reads,3)
 hull.scale.setScalar(2)
 assert.equal(rebuild(),1025)
 hull.scale.setScalar(1)
 assert.equal(rebuild(),1)
 p.setY(2,.4);p.needsUpdate=true
 assert.equal(rebuild(),1025)
 geo.index.setX(2,0);geo.index.needsUpdate=true
 assert.equal(rebuild(),1024)
})

test('Moving one solid reuses the stationary faces even when the first item goes away',async()=>{
 const {localFaces}=await import('../src/webgpu/lightBlockers.js')
 const scene=new T.Scene(),eye=new T.Vector3()
 function box(x){
  const m=new T.Mesh(new T.BoxGeometry())
  m.castShadow=true
  m.position.x=x;m.updateMatrixWorld()
  scene.add(m)
  return m
 }
 const first=box(0),wall=box(3),door=box(6)
 const faces=localFaces({scene})
 faces.update(eye)
 const row=faces.vertices.slice(108,216)
 wall.geometry.attributes.position.getX=()=>assert.fail('Repacked a stationary wall')
 first.visible=false
 door.position.x=8;door.updateMatrixWorld()
 for(let i=0;i<12;i++)faces.update(eye)
 assert.equal(faces.count,72)
 assert.deepEqual(faces.vertices.slice(0,108),row)
 assert.equal(faces.vertices[108],row[0]+5)
})

test('The first midnight is full and moonlight fades to starlight half a cycle later',()=>{
 const month=29.53059*2400
 for(const [part,lit] of [[0,1],[.25,.5],[.5,0],[.75,.5],[1,1]]){
  assert.ok(Math.abs(gpu.moonPhase(1780+part*month)-lit)<1e-6)
 }
 function sky(time,day){
  const u={day:{value:day},rain:{value:0},submerged:{value:0},gold:{value:0},drift:{value:time},
   lightDir:{value:new T.Vector3(0,1,0)},moonDir:{value:new T.Vector3(0,1,0)},
   keyLight:new T.DirectionalLight(),fillLight:new T.HemisphereLight()}
  for(const name of ['zenith','horizon','air','radiance'])u[name]={value:new T.Color(1,1,1)}
  gpu.nightSky(u)
  gpu.daylight(u,0,time)
  return [u.keyLight.intensity,u.fillLight.intensity,gpu.lightData[4]]
 }
 const full=sky(1780,0),dark=sky(1780+month*.5,0)
 assert.equal(dark[0],0)
 assert.ok(dark[1]>0&&dark[1]<full[1])
 assert.ok(full[0]>1&&Math.abs(full[0]-full[2])<1e-6)
 assert.deepEqual(sky(1780+month*.5,1),[1,1,1])
})

test('The lunar disc and the key agree through an opposition at twilight',()=>{
 const sun=new T.Vector3(.3,-.7,.5).normalize(),moon=new T.Vector3()
 for(let i=0;i<60;i++){
  const time=1780+i*1200
  gpu.moonOrbit(moon,sun,time)
  assert.ok(Math.abs(moon.length()-1)<1e-7)
  assert.ok(Math.abs((1-moon.dot(sun))*.5-gpu.moonPhase(time))<1e-7)
 }
 sun.set(1,0,0)
 moon.copy(sun).negate()
 const prev=new T.Vector3(),light=new T.Vector3()
 for(let i=0;i<=100;i++){
  gpu.lightBearing(light,sun,moon,i/100)
  if(i)assert.ok(light.distanceTo(prev)<.05)
  assert.ok(light.y>0)
  prev.copy(light)
 }
})

test('Automatic High starts at 1440p on a 4K screen and backs off from the actual draw size',async()=>{
 const {frameScale}=await import('../src/viewport.js')
 let fixed=0
 const canvas={width:3840,height:2160},view={canvas,strong:true,chosen:()=>fixed,finer:()=>false}
 Object.assign(globalThis,{innerWidth:3840,innerHeight:2160,document:{hidden:false}})
 try{
  const step=frameScale('high',view),play=()=>step(1/30,'play')
  assert.equal(play(),2/3)
  for(let i=0;i<105;i++)play()
  assert.ok(play()<2/3)
  for(fixed of [1,2/3,1/1.7,.5])assert.equal(play(),fixed)
  fixed=0
  canvas.width=globalThis.innerWidth=1920
  canvas.height=globalThis.innerHeight=1080
  assert.equal(play(),1)
 }finally{
  delete globalThis.innerWidth
  delete globalThis.innerHeight
  delete globalThis.document
 }
})

test('Taproom windows follow the plan and the stern windows travel with the ship',async()=>{
 const {roomSource,roomOpenings}=await import('../src/webgpu/lightRooms.js')
 const {cabinOf}=await import('../shared/cabins.js')
 const scene=new T.Scene(),root=new T.Group(),ship={id:1,hull:'frigate',x:11,z:16}
 root.position.set(11,1,16)
 root.rotation.set(.03,-.5,-.04,'YXZ')
 const plan={world:(x,z)=>({x,z}),lots:[{x:5,z:8,room:{endWall:-1,door:2.2}},{x:11,z:8,hall:{door:3}}]}
 const g={scene,p:{ship},towns:{plans:()=>[plan]},drawnHull:()=>root,walker:{x:11,z:20}}
 roomSource(g)
 const rooms=()=>roomOpenings(scene,[{x:5,z:8},{x:11,z:8}])
 const [aft,inn,hall]=rooms()
 assert.equal(inn.windows,-2)
 assert.equal(inn.opening,1.1)
 assert.equal(hall.opening,1.5)
 assert.equal(hall.windows,1)
 const c=cabinOf(ship.hull),v=root.localToWorld(new T.Vector3(0,c.floor,(c.z+c.end)/2))
 assert.equal(aft.x,v.x)
 assert.equal(aft.z,v.z)
 assert.equal(aft.windows,3)
 assert.equal(aft.opening,c.span)
 root.position.z+=2
 ship.unlit=true
 assert.equal(rooms()[0].z,v.z+2)
 assert.equal(rooms()[0].opening,-c.span)
 g.walker.x+=100
 assert.equal(rooms().length,2)
})

test('Sheltered air starts and ends at the rotated room walls',async()=>{
 const {roomAt}=await import('../src/webgpu/lightRooms.js')
 const data=new Float32Array(41*4)
 data[23]=2
 data.set([11,8,1,0,3,2,4,7],52)
 data.set([11,8,0,1,3,2,7,10],64)
 const at=(x,y,z)=>roomAt({x,y,z},data)
 assert.equal(at(13.5,5,8),13)
 assert.equal(at(13.5,8,8),0)
 assert.equal(at(11,8,10.5),16)
 assert.equal(at(11,5,10.5),0)
 assert.equal(at(11,11,8),0)
 data[23]=0
 assert.equal(at(11,5,8),0)
})

test('House paint can be fetched without a filtering sampler',async()=>{
 const {surface}=await import('../src/webgpu/lightSurface.js')
 for(const filter of [T.NearestFilter,T.LinearFilter]){
  const map=new T.DataTexture(new Uint8Array(4),1,1)
  map.magFilter=map.minFilter=filter
  const m=new T.MeshStandardMaterial({map})
  m.kw={colour:({colour})=>colour}
  surface(m)
  const samples=[]
  m.colorNode.traverse(n=>{if(n.isTextureNode&&n.value===map)samples.push(n)})
  assert.ok(samples.length)
  assert.equal(samples.some(n=>n.biasNode),filter===T.LinearFilter)
 }
})

test('compiling during the crossing or at the helm never lowers resolution or the preset',async()=>{
 const {frameScale}=await import('../src/viewport.js'),{patience}=await import('../src/late.js')
 const renderer={backend:{createRenderPipeline(_,list){list.push(Promise.resolve())}},debug:{}}
 const late=patience(renderer)
 let sampled=0
 const view={renderer,canvas:{width:3840,height:2160},chosen:()=>0,finer:()=>false,lower:()=>{sampled++}}
 Object.assign(globalThis,{innerWidth:3840,innerHeight:2160,document:{hidden:false}})
 try{
  const step=frameScale('high',view),play=()=>step(.08,'nav')
  late.all=true
  for(let i=0;i<80;i++)assert.equal(play(),2/3)
  late.all=false
  for(let i=0;i<80;i++){
   renderer.debug.onNodeBuilderCreated()
   assert.equal(play(),2/3)
   assert.equal(play(),2/3)
   renderer.backend.createRenderPipeline({})
   await Promise.resolve()
   assert.equal(play(),2/3)
  }
  assert.equal(sampled,0)
  for(let i=0;i<60;i++)play()
  assert.ok(play()<2/3)
  assert.ok(sampled>0)
 }finally{
  delete globalThis.innerWidth
  delete globalThis.innerHeight
  delete globalThis.document
 }
})
