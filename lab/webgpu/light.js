import {WebGLRenderer,WebGLRenderTarget} from 'three'
import * as T from 'three/webgpu'
import {boot} from '../../src/webgpu/boot.js'
import * as before from './lightReference.js'
import * as after from '../../src/webgpu/light.js'
import {shore} from './lightScene.js'
import {masonry} from '../../src/webgpu/lightExamples.js'

const width=640,height=384,tile=32
const views=['Noon','Low sun','Night with lamps','Rain','Inside','Distant haze']
const status=document.querySelector('#status')
const colour=(r,g,b)=>new T.Color(r,g,b)
const room={x:2.3,z:-1.45,w:2.3,d:1.85,a:0,y0:0,y1:3.1,pane:.27}

function populate(field){
 const {lampSize:n,lampMap}=field
 function write(row,cell,span,rows,x,z,power){
  for(let j=0;j<rows;j++)for(let i=0;i<span;i++){
   const dx=x-(i+.5-span/2)*cell,dz=z-(j+.5-rows/2)*cell,r=dx*dx+dz*dz
   if(r>81)continue
   const w=power/(r+1.3)*(1-r/81)**2
   lampMap.image.data.set([w,w*dx,w*dz,w*1.5].map(T.DataUtils.toHalfFloat),4*((row+j)*n+i))
  }
 }
 write(0,.5,n,n,2.25,-1.6,8)
 write(n,2,n,n,2.25,-1.6,7)
 write(n*2,1/3,96,192,-2.8,-.4,1.7)
 lampMap.needsUpdate=true
}

function world(gl,renderer){
 const field=gl?before:after,key=new T.DirectionalLight()
 key.castShadow=true;key.shadow.normalBias=.026;key.shadow.bias=-.00016
 const camera=new T.PerspectiveCamera(45,width/height,.08,300)
 const {scene,sky,point,glass}=shore(gl,key)
 const target=new (gl?WebGLRenderTarget:T.RenderTarget)(width,height,{type:T.HalfFloatType})
 const shadows=gl?field.sunShadow(renderer,key,{span:28,reach:128}):field.sharedLight(renderer,{key}).shadows
 populate(field)
 renderer.autoClear=true
 renderer.setRenderTarget(target)
 function set(view){
  const low=view===1,night=view===2,rain=view===3,inside=view===4,distant=view===5
  const sun=new T.Vector3(...(low?[-.91,.23,-.38]:night?[.33,.6,-.52]:distant?[.1,.32,-.9]:[.56,.91,.53])).normalize()
  const day=night?0:1,gold=low?1:0
  key.color.setHex(low?0xffa755:night?0xabcfff:0xfff4d4)
  key.intensity=low?4.5:night?.58:rain?1.32:3.55
  sky.color.setHex(night?0xa4c6fb:0xbcd9ff)
  sky.groundColor.setHex(night?0x778fbe:0xb19482)
  sky.intensity=night?.42:low?1.1:1.35
  point.intensity=night||inside?3.5:.2
  glass.color.setHex(night||inside?0xffcd78:0xb4956a)
  scene.fog.density=distant?.017:rain?.028:.006
  const air=scene.fog.color.setHex(night?0x203c62:low?0xd39b79:rain?0x899798:0xa1c1ce)
  scene.background=air
  camera.position.set(...(inside?[1.2,1.61,.04]:distant?[10,7,57]:[1.3,2.12,8.45]))
  camera.lookAt(...(inside?[2.45,1.25,-1.7]:distant?[0,2,-10]:[0,1.6,-.6]))
  const focus=new T.Vector3(0,2,distant?48:0)
  shadows.follow(focus,sun)
  const values={lightDir:sun,day,gold,air,radiance:key.color.clone().multiplyScalar(key.intensity*.55),
   zenith:night?colour(.002,.006,.023):colour(.018,.133,.314),
   horizon:low?colour(1.32,.55,.215):night?colour(.042,.089,.16):colour(.68,.87,1),submerged:0,rain:rain?1:0}
  const uniforms=Object.fromEntries(Object.entries(values).map(([k,value])=>[k,{value}]))
  field.daylight(uniforms,100,48,{indoor:[room]})
  field.lightData[19]=-1
  field.setLamps(0,0,night?1:0,night?2:0)
  field.setDeck(0,0,.23,night?.77:0)
  field.setMover(0,-1.7,1.76,1.73,3.2)
  field.setMover(1,-2,1.23,3,1.28,{x:0,z:-1,slope:-.08,length:5})
 }
 function draw(near=true){
  if(gl)renderer.shadowMap.needsUpdate=near
  else{
   // Several views can finish in one browser frame. Each one needs fresh
   // light colours, which three otherwise updates once per animation tick.
   renderer.updateFrame(1/60)
   shadows.draw(scene,camera,near)
  }
  renderer.render(scene,camera)
 }
 async function read(){
  let pixels
  if(gl){
   pixels=new Uint16Array(width*height*4)
   renderer.readRenderTargetPixels(target,0,0,width,height,pixels)
  }else pixels=await renderer.readRenderTargetPixelsAsync(target,0,0,width,height)
  const data=new Float32Array(width*height*3)
  for(let i=0;i<width*height;i++){
   const j=gl?(height-1-Math.floor(i/width))*width+i%width:i
   for(let c=0;c<3;c++)data[3*i+c]=T.DataUtils.fromHalfFloat(pixels[4*j+c])
  }
  return data
 }
 return {set,draw,read}
}

function picture(data){
 const c=document.createElement('canvas')
 c.width=width;c.height=height
 const ctx=c.getContext('2d'),image=ctx.createImageData(width,height)
 for(let i=0;i<width*height;i++){
  for(let j=0;j<3;j++){
   const x=data[3*i+j]
   image.data[4*i+j]=255*(x<.0031308?12.92*x:1.055*x**(1/2.4)-.055)
  }
  image.data[4*i+3]=255
 }
 ctx.putImageData(image,0,0)
 return c
}

function compare(name,a,b){
 let sum=0,peak=0
 const tiles=new Float64Array(width*height/(tile*tile))
 for(let i=0;i<a.length;i++){
  const p=Math.floor(i/3),x=p%width,y=Math.floor(p/width),d=Math.abs(a[i]-b[i])
  if(!Number.isFinite(d))throw Error('Non-finite pixel in '+name)
  tiles[Math.floor(y/tile)*(width/tile)+Math.floor(x/tile)]+=d
  sum+=d;peak=Math.max(peak,d)
 }
 const mean=sum/a.length,worst=Math.max(...tiles)/(3*tile*tile),percent=x=>(100*x).toFixed(4)+'%'
 const row=document.createElement('section'),title=document.createElement('h2')
 title.innerHTML=name+'<span>Mean '+percent(mean)+' &nbsp; · &nbsp; Worst tile '+percent(worst)+'</span>'
 row.append(title,picture(a),picture(b))
 document.querySelector('main').append(row)
 return {name,mean,worst,peak}
}

// Count actual cached pipelines for forty distinct pairs of textures,
// colours, roughnesses and per-material hook uniforms.
async function forty(renderer,device){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,2, -2,.1,20),g=new T.BoxGeometry(.94,.94,.1)
 cam.position.z=6
 scene.add(new T.HemisphereLight(0xffffff,0x808080,2))
 const target=new T.RenderTarget(320,128,{type:T.HalfFloatType})
 renderer.setRenderTarget(target)
 const tex=(...v)=>{
  const t=new T.DataTexture(Uint8Array.from(v),1,1);t.needsUpdate=true
  return t
 }
 for(let i=0;i<40;i++){
  const m=masonry(tex(40+i*5,120,164,180),tex(128,128,128,128))
  m.color.setRGB(.4+i*.01,.76,.66);m.roughness=.25+.015*i
  const mesh=new T.Mesh(g,m)
  mesh.position.set(i%10-4.5,1.5-Math.floor(i/10),0);scene.add(mesh)
 }
 const count=()=>renderer._pipelines.caches.size
 const start=count()
 renderer.render(scene,cam)
 await device.queue.onSubmittedWorkDone()
 const pipelines=count()-start
 const pixels=await renderer.readRenderTargetPixelsAsync(target,0,0,320,128)
 const reds=new Set(Array.from({length:40},(_,i)=>pixels[(32*(i%10)+16+(Math.floor(i/10)*32+16)*320)*4]))
 return {materials:40,pipelines,distinctReds:reds.size}
}

async function run(){
 const {renderer,device,faults}=await boot({width,height})
 const gl=new WebGLRenderer({antialias:false})
 try{
  gl.shadowMap.enabled=true;gl.shadowMap.autoUpdate=false
  renderer.frameAutoUpdate=false
  after.dressMaterials(renderer)
  const batch=await forty(renderer,device)
  const a=world(true,gl),b=world(false,renderer),results=[]
  for(const [i,name] of views.entries()){
   a.set(i);b.set(i)
   // Let the deferred far map catch up before comparing either renderer.
   a.draw();b.draw();a.draw(false);b.draw(false)
   results.push(compare(name,await a.read(),await b.read()))
  }
  b.set(0);b.draw();await device.queue.onSubmittedWorkDone()
  const start=performance.now()
  for(let i=0;i<12;i++)b.draw()
  await device.queue.onSubmittedWorkDone()
  const ms=(performance.now()-start)/12
  status.textContent='40 packed materials · '+batch.pipelines+' pipeline(s) · '+batch.distinctReds+' distinct red values'
  return {results,batch,ms,faults}
 }finally{renderer.dispose();gl.dispose()}
}
const limit=setTimeout(()=>fail(Error('Light comparison timed out')),60000)
function fail(e){
 status.textContent=e.message
 window.lab={ready:true,error:e.stack}
}
run().then(report=>{window.lab={ready:true,...report}},fail).finally(()=>clearTimeout(limit))
