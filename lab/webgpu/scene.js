// scene.html?mode=whole or ?mode=clusters, with &run for a ten second walk.
// Both sizes follow exactly the same 600 poses even on a slow adapter.
import * as T from 'three/webgpu'
import {cameraPosition,mix,smoothstep,texture,uniform,vec3,vec4} from 'three/tsl'
import {boot} from '../../src/webgpu/boot.js'
import {gpuStage} from '../../src/webgpu/stage.js'
import {plantForest} from './sceneForest.js'

const options=new URLSearchParams(location.search),cluster=options.get('mode')==='clusters'?128:0
const mode=cluster?'clusters':'whole',walk=options.has('run')
const frame=()=>new Promise(requestAnimationFrame)
const median=values=>values.toSorted((a,b)=>a-b)[Math.floor(values.length/2)]
const mean=values=>values.reduce((sum,x)=>sum+x,0)/values.length
const round=x=>Math.round(x*1000)/1000
const sky=new T.Color(0xb5d0dd)
const target=(w,h)=>new T.RenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h,T.FloatType)})

function daylight(shadow,sun){
 const matrix=uniform(new T.Matrix4()),direction=new T.Vector3(.54,.79,.29).normalize()
 shadow.depthTexture.compareFunction=T.LessEqualCompare
 shadow.depthTexture.magFilter=shadow.depthTexture.minFilter=T.LinearFilter
 return {
  follow(camera){
   const centre=camera.position
   sun.position.copy(centre).addScaledVector(direction,85)
   sun.lookAt(centre)
   sun.updateMatrixWorld()
   matrix.value.multiplyMatrices(sun.projectionMatrix,sun.matrixWorldInverse)
  },
  sunlight(at,n){
   const p=matrix.mul(vec4(at,1)).xyz
   const uv=p.xy.mul(.5).add(.5)
   const shade=texture(shadow.depthTexture,uv).compare(p.z.sub(.0008))
   const edge=smoothstep(.8,1,p.x.abs().max(p.y.abs()))
   const diffuse=n.dot(vec3(...direction.toArray())).max(0)
   return vec3(.44,.51,.60).add(vec3(1.54,1.37,1.09).mul(diffuse.mul(.8).add(.2)).mul(mix(shade,.55,edge)))
  },
  haze(colour,at){
   const d=at.sub(cameraPosition).length()
   return mix(colour,vec3(...sky.toArray()),d.mul(.00175).negate().exp().oneMinus())
  }
 }
}

// Isolate edits and uploads from rendering. Use 2,000 independent handles,
// not one call that replaces a contiguous crowd. Keep one model resident.
function edits(stage){
 const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial())
 const add=()=>stage.add(mesh,{kind:'moves'})
 const handles=Array.from({length:2000},add),matrix=new T.Matrix4()
 stage.flush()
 const moves=[],churn=[]
 for(let n=0;n<25;n++){
  const start=performance.now()
  for(let i=0;i<handles.length;i++)handles[i].move(matrix.makeTranslation(i,0,n))
  stage.flush()
  const half=performance.now()
  const added=Array.from({length:500},add)
  stage.flush()
  for(const h of added)h.remove()
  stage.flush()
  if(n>=5){moves.push(half-start);churn.push(performance.now()-half)}
 }
 for(const h of handles)h.remove()
 stage.flush()
 return {move2000:round(median(moves)),addRemove500:round(median(churn))}
}

function path(camera,forest,time){
 const z=19-4*time
 camera.position.set(0,forest.height(z)+1.68+.04*Math.sin(time*10),z)
 camera.rotation.set(.12+.15*Math.sin(time*1.6),.52*Math.sin(time*.94)+1.9*Math.exp(-((time-6)**2)*7),0,'YXZ')
}

async function run(){
 const width=innerWidth,height=innerHeight
 const gpu=await boot({canvas:document.querySelector('canvas'),width,height})
 const {device,renderer,faults}=gpu
 const camera=new T.PerspectiveCamera(65,width/height,.13,800)
 const sun=new T.OrthographicCamera(-42,42,42,-42,.5,175)
 sun.coordinateSystem=T.WebGPUCoordinateSystem;sun.updateProjectionMatrix()
 const image=target(width,height),shadow=target(1024,1024),light=daylight(shadow,sun)
 const quad=new T.QuadMesh(new T.MeshBasicNodeMaterial())
 quad.material.fragmentNode=texture(image.texture)
 const passes={},promises=[],cpu=[],counts=[]
 let prefix='',timed=false
 function measure(name,draw){
  if(!timed||!gpu.has('timestamp-query'))return draw()
  const timer=new T.GPUTimer(renderer),key=prefix+name
  timer.begin()
  draw()
  promises.push(timer.end().then(result=>{if(result)(passes[key]??=[]).push(result.delta)}))
 }
 const stage=gpuStage(gpu,light,{measure,vertices:196608,indices:655360,instances:90112,models:128,draws:cluster?2048:256,visible:cluster?2359296:524288})
 const forest=await plantForest(renderer,stage,cluster)
 const editMs=edits(stage)
 renderer.setClearColor(sky,1)
 function render(time){
  const start=performance.now()
  path(camera,forest,time)
  light.follow(camera)
  function view(camera,target,pass){
   renderer.setRenderTarget(target)
   renderer.clear()
   stage.cull({camera,depth:target.depthTexture,pass})
   stage.draw({camera,pass})
  }
  prefix='sun.'
  view(sun,shadow,'shadow')
  prefix='eye.'
  view(camera,image,'colour')
  renderer.setRenderTarget(null)
  prefix=''
  measure('present',()=>quad.render(renderer))
  if(timed){
   cpu.push(performance.now()-start)
   counts.push([stage.counts(),stage.counts('shadow')])
  }
  if(faults.length)throw Error(faults[0])
 }
 for(let i=0;i<6;i++){await frame();render(0)}
 await device.queue.onSubmittedWorkDone()
 timed=true
 const frames=walk?600:3
 for(let i=0;i<frames;i++){
  await frame()
  render(walk?i/60:0)
 }
 timed=false
 await device.queue.onSubmittedWorkDone()
 await Promise.all(promises)
 function average(i){
  const stats={}
  for(const key of ['draws','seen','triangles','recovered'])stats[key]=Math.round(mean(counts.map(c=>c[i][key])))
  return stats
 }
 const s=stage.counts(),gpuMs={}
 for(const [name,times] of Object.entries(passes))gpuMs[name]=round(mean(times))
 const {trees,herbs,textureBytes}=forest
 const lab={ready:true,mode,width,height,frames,trees,herbs,editMs,chip:gpu.chip,faults,
  cpuMs:round(mean(cpu)),gpuMs:promises.length?gpuMs:null,gpuTotalMs:promises.length?round(Object.values(gpuMs).reduce((a,b)=>a+b,0)):null,
  eye:average(0),sun:average(1),batches:s.batches,indirectPerPass:s.encoded,
  bytes:{stage:s.bytes,textures:textureBytes,targets:8*(width*height+1024**2)}}
 window.lab=lab
 window.render_game_to_text=()=>JSON.stringify(lab)
 window.advanceTime=ms=>render(ms/1000)
}
const timeout=setTimeout(()=>{if(!window.lab)window.lab={ready:true,error:'Forest run timed out'}},120000)
try{await run()}catch(e){console.error(e);window.lab={ready:true,error:e.message}}finally{clearTimeout(timeout)}
