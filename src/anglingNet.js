import * as T from 'three'
import {clamp} from '../shared/angling.js'
import {swimmingFish} from './anglingArt.js'

const {sin,cos,PI}=Math
const tau=PI*2
const v=(...a)=>new T.Vector3(...a)
function mesh(group,geo,mat){
 const obj=new T.Mesh(geo,mat)
 group.add(obj)
 return obj
}
// A bent ash hoop with two families of knotted diagonal twines. Axis Z
// goes through the mouth of the net, towards the player.
function basket(){
 const group=new T.Group()
 const wood=new T.MeshStandardMaterial({color:0x92471f,roughness:.55})
 const inlay=new T.MeshStandardMaterial({color:0xf1b45b,roughness:.39,metalness:.4})
 function knot(a,r,h){
  return v(.43*cos(a)*r,.263*sin(a)*r,h)
 }
 function hoop(r,h,width,mat){
  const curve=new T.CatmullRomCurve3(Array.from({length:60},(_,i)=>knot(i*tau/60,r,h)),true)
  mesh(group,new T.TubeGeometry(curve,96,width,9,true),mat)
 }
 hoop(1,0,.0145,wood)
 hoop(.993,.014,.0024,inlay)
 const lines=[],links=[]
 for(let i=0;i<50;i++){
  const a=i*tau/50
  links.push(...knot(a,1.035,.002),...knot(a,.97,.013))
  for(let j=0;j<10;j++){
   const depth=j/10,next=(j+1)/10
   const point=(t,s)=>knot(a+s*t*.79,(1-t**2)**.56,-.24*t)
   for(const s of [-1,1])lines.push(...point(depth,s),...point(next,s))
  }
 }
 function cord(points,color,opacity){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  group.add(new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})))
 }
 cord(lines,0xc4bb96,.64);cord(links,0xffce85,1)
 const handle=new T.Group()
 group.add(handle)
 handle.rotation.z=-.52
 handle.position.set(-.21,-.225,0)
 mesh(handle,new T.CylinderGeometry(.022,.031,.78,18),wood).position.y=-.368
 for(let i=0;i<13;i++){
  const y=-.061-.018*i
  mesh(handle,new T.CylinderGeometry(.027,.027,.016,18),i%4===0?inlay:wood).position.y=y
 }
 return group
}
export function makeNet(){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.015,12)
 const basketRig=basket(),school=new Map()
 scene.add(basketRig)
 const spray=new T.InstancedMesh(new T.SphereGeometry(.0045,8,6),new T.MeshStandardMaterial({color:0xbfe0e0,roughness:.05,transparent:true,opacity:.7}),42)
 const drop=new T.Object3D()
 scene.add(spray);spray.frustumCulled=false
 return function lift(m,g){
  const aspect=innerWidth/innerHeight
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  const fish=m.bookData.catch
  if(!school.has(fish.id)){
   const model=swimmingFish(fish.id)
   school.set(fish.id,model);basketRig.add(model)
  }
  for(const [k,o] of school)o.visible=k===fish.id
  const t=m.lift,u=1-(1-clamp(t/.73))**3
  const model=school.get(fish.id)
  // A landing net comes in under the belly. The fish slips into the bag,
  // bucks twice, then slows as water drains through the mesh.
  const beat=sin(t*15.3)*Math.exp(-t*.93)
  const twitch=.18*beat
  const fit=clamp(aspect/1.28,.54,1)
  model.scale.setScalar(.44+.42*clamp((fish.cm-16)/74))
  model.position.set(.024*sin(t*10),.017+.06*beat,.026+.03*beat)
  model.rotation.set(.12+twitch,-.32*beat+.085,.045+.13*beat)
  model.userData.beat.value=t*14
  basketRig.position.set(-.32*(1-u),-.54*(1-u)+.065+.015*sin(t*8),-1.06-(1-u)*1.38)
  basketRig.scale.setScalar(fit)
  basketRig.rotation.set(-.88*(1-u)-.16+.14*beat,.097*cos(t*3),-.26*(1-u)+.092+.034*sin(t*6))
  for(let i=0;i<42;i++){
   const start=(i%9)/20,a=i*2.39996,v=clamp((t-start)*1.4)
   drop.position.copy(basketRig.position)
   drop.position.x+=cos(a)*(.24+v*.34)*fit
   drop.position.y+=sin(a)*.104+v*(.22+.57*(i%4)/4)-v*v*1.7
   drop.position.z+=sin(a)*.26
   drop.scale.set(1,1+v*5,1).multiplyScalar((1-v)*(t>start?1:0))
   drop.rotation.z=cos(a)*v
   drop.updateMatrix();spray.setMatrixAt(i,drop.matrix)
  }
  spray.instanceMatrix.needsUpdate=true
  return {scene,camera,unit:1}
 }
}
