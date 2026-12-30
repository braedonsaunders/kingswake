import * as T from 'three/webgpu'
import {positionWorld,vec3,cameraProjectionMatrix,cameraViewMatrix,mat3,positionGeometry,vec4,uniform} from 'three/tsl'
import {eyeContext} from '../src/webgpu/eyeView.js'
import {gpuStage} from '../src/webgpu/stage.js'
import {sunShadow} from '../src/webgpu/lightShadows.js'
import {dressMaterials} from '../src/webgpu/light.js'
import {livingBatches,followActor} from '../src/webgpu/livingBatches.js'

export async function check(){
 const r=new T.WebGPURenderer({antialias:false})
 await r.init()
 const device=r.backend.device
 device.addEventListener('uncapturederror',e=>console.error(e.error.message))
 // Each band has the same slanted edge at a representative distance.
 // Follow the camera for objects carried along with the player. The
 // others must move by exactly the amount predicted by perspective.
 const bands=[
  ['body','skin',.7,true],['boots','skin',1.55,true],['person','skin',1.35,false],
  ['horse','skin',.9,true],['cart','mesh',.72,true],['rail','stage',.8,true],['wheel','mesh',.57,true],
  ['ladder','stage',1.2,false],['door','mesh',1.1,false],['furniture','stage',2.35,false],
  ['grass','stage',1.6,false],['flowers','stage',2.1,false],['decal','instance',1.95,false],
  ['water','relative',3,false],['board','stage',4.85,false],['shadow','shadow',2.2,false]]
 const W=640,H=bands.length*48,F=H/2/Math.tan(32*Math.PI/180)
 r.setSize(W,H);r.setClearColor(0)
 dressMaterials(r)
 r.contextNode=eyeContext(r.contextNode)
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(64,W/H,.02,100),rt=new T.RenderTarget(W,H)
 cam.rotation.y=.71;cam.coordinateSystem=T.WebGPUCoordinateSystem;cam.updateProjectionMatrix()
 const right=new T.Vector3(1,0,0).applyQuaternion(cam.quaternion),front=cam.getWorldDirection(new T.Vector3())
 const gpu={renderer:r,device,quality:'low'}
 const stage=gpuStage(gpu,null,{live:true,instances:64,visible:512,models:64,draws:64})
 const mat=new T.MeshBasicMaterial({side:T.DoubleSide})
 mat.defines={}
 const warm=()=>{const m=new T.MeshBasicMaterial();m.userData.posedCloth=()=>({});return m}
 const ledger=new T.DataTexture(new Float32Array(16),4,1,T.RGBAFormat,T.FloatType)
 ledger.needsUpdate=true
 const skin=livingBatches(scene,r,{headSheet:()=>({sheet:ledger,manes:[new T.Vector3()]}),warmHat:()=>({}),fabric:warm,crowdCloth:warm,coats:()=>[],basketCloth:mat,iron:mat,single:()=>null,bones:ledger,now:{value:0}})
 const shade=sunShadow(r,new T.DirectionalLight(),{span:4,reach:8,depth:12})
 const screen=new T.Scene()
 const parts=bands.map(([label,type,d,follow],i)=>{
  const g=new T.PlaneGeometry(82*d/F,44*d/F)
  const p=g.attributes.position
  for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)+p.getY(j)*11/36)
  const centre=front.clone().multiplyScalar(d);centre.y=(H/2-24-i*48)*d/F
  const m=new T.Matrix4(),v=new T.Vector3(),one=new T.Vector3(1,1,1)
  let obj,handle,delta,block
  if(type==='stage')handle=stage.crowd(g,mat,[m],{kind:'moves'})
  else if(type==='skin'){
   const bone=new T.Bone()
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(new Uint16Array(16),4))
   g.setAttribute('skinWeight',new T.Uint8BufferAttribute(Array.from({length:16},(_,k)=>k%4?0:255),4,true))
   obj=new T.SkinnedMesh(g,mat);obj.add(bone);obj.bind(new T.Skeleton([bone]))
   obj.boundingSphere=new T.Sphere(new T.Vector3(),1)
   followActor(obj,5)
  }else if(type==='shadow'){
   block=new T.Mesh(g,mat);block.castShadow=true;screen.add(block)
   block.quaternion.copy(cam.quaternion)
   const ink=new T.MeshBasicMaterial()
   ink.kw={key:'shadow test',output:()=>vec3(shade.sample(positionWorld,vec3(0)).oneMinus())}
   obj=new T.Mesh(new T.PlaneGeometry(200*d/F,44*d/F),ink)
  }else if(type==='relative'){
   const water=new T.MeshBasicNodeMaterial()
   delta=uniform(new T.Vector3())
   water.vertexNode=cameraProjectionMatrix.mul(vec4(mat3(cameraViewMatrix).mul(delta).add(positionGeometry),1))
   obj=new T.Mesh(g,water);obj.frustumCulled=false
  }else if(type==='instance'){
   obj=new T.InstancedMesh(g,mat,1)
   obj.frustumCulled=false
  }else obj=new T.Mesh(g,mat)
  if(obj)scene.add(obj)
  return (base,step)=>{
   v.copy(base).add(centre)
   if(follow)v.addScaledVector(right,step)
   if(block)block.position.copy(v).addScaledVector(front,-.3)
   if(handle)handle.move(m.compose(v,cam.quaternion,one))
   else if(type==='instance'){obj.setMatrixAt(0,m.compose(v,cam.quaternion,one));obj.instanceMatrix.needsUpdate=true}
   else if(delta)delta.value.copy(v).sub(cam.position)
   else{obj.position.copy(v);obj.quaternion.copy(cam.quaternion)}
  }
 })
 const result={}
 try{
  r.setRenderTarget(rt)
  for(const X of [0,-40180]){
   const base=new T.Vector3(X,11.5,X?8339:0),means=bands.map(()=>[])
   for(let i=-12;i<24;i++){
    const step=Math.max(i,0)*.0011
    cam.position.copy(base).addScaledVector(right,step)
    cam.updateMatrixWorld()
    for(const place of parts)place(base,step)
    if(i<0){
     shade.follow(base,front.clone().negate())
     shade.refresh()
     shade.draw(screen,cam)
    }
    skin.step()
    r.autoClear=true;stage.draw({camera:cam});r.autoClear=false;r.render(scene,cam)
    await device.queue.onSubmittedWorkDone()
    if(i<0){await new Promise(done=>setTimeout(done,40));continue}
    if(!scene.getObjectByName('Posed · animals')?.geometry.drawRange.count)throw Error('No compute skin')
    const pixels=await r.readRenderTargetPixelsAsync(rt,0,0,W,H)
    for(const [k,[label,type,d,follow]] of bands.entries()){
     let sum=0,n=0
     for(let y=k*48+6;y<k*48+42;y++)for(let x=0;x<W;x++)if(pixels[(y*W+x)*4]>120){sum+=x+.5;n++}
     if(!n)throw Error('Missing '+label)
     means[k].push(sum/n-W/2+(follow?0:step*F/d))
    }
   }
   result[X]=Object.fromEntries(bands.map(([label],k)=>{
    const a=means[k]
    return [label,+Math.max(...a.slice(1).map((v,i)=>Math.abs(v-a[i]))).toFixed(3)]
   }))
  }
 }finally{r.setRenderTarget(null);skin.dispose();shade.dispose();stage.dispose();rt.dispose();r.dispose()}
 return result
}
