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
 const links=[]
 for(let i=0;i<50;i++){
  const a=i*tau/50
  links.push(...knot(a,1.035,.002),...knot(a,.97,.013))
 }
 function cord(points,color,opacity){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
  group.add(new T.LineSegments(geo,new T.LineBasicMaterial({color,transparent:true,opacity,depthWrite:false})))
 }
 cord(links,0xffce85,1)
 // The bag itself: knotted twine, thick enough to see from the pier.
 const weave=document.createElement('canvas');weave.width=weave.height=64
 const c=weave.getContext('2d');c.lineCap='round'
 for(const [w,tint] of [[7,'#5d5336'],[4,'#c9bd93']]){c.strokeStyle=tint;c.lineWidth=w;c.beginPath();for(const k of [-64,0,64]){c.moveTo(k,0);c.lineTo(k+64,64);c.moveTo(k+64,0);c.lineTo(k,64)}c.stroke()}
 c.fillStyle='#e2d8b0';for(const [x,y] of [[32,32],[0,0],[64,0],[0,64],[64,64]]){c.beginPath();c.arc(x,y,6,0,7);c.fill()}
 const map=new T.CanvasTexture(weave);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(34,7);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 const pos=[],uv=[],ix=[],A=72,D=12
 for(let i=0;i<=D;i++)for(let j=0;j<=A;j++){const t=i/D,a=j*tau/A;pos.push(...knot(a,Math.max(.02,(1-t**2)**.56),-.24*t));uv.push(j/A,t);if(i&&j){const n=pos.length/3-1,k=n-A-1;ix.push(n,n-1,k,k,n-1,k-1)}}
 const bag=new T.BufferGeometry();bag.setAttribute('position',new T.Float32BufferAttribute(pos,3));bag.setAttribute('uv',new T.Float32BufferAttribute(uv,2));bag.setIndex(ix);bag.computeVertexNormals()
 mesh(group,bag,new T.MeshStandardMaterial({map,transparent:true,alphaTest:.12,side:T.DoubleSide,roughness:.9,depthWrite:false})).renderOrder=-1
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
  const key=fish.great?'great-'+fish.id:fish.id
  if(!school.has(key)){
   const model=swimmingFish(fish.id,fish.great)
   school.set(key,model);basketRig.add(model)
  }
  for(const [k,o] of school)o.visible=k===key
  const t=m.lift,u=1-(1-clamp(t/.73))**3
  const model=school.get(key)
  // A landing net comes in under the belly. The fish slips into the bag,
  // bucks twice, then slows as water drains through the mesh.
  const beat=sin(t*15.3)*Math.exp(-t*.93)
  const twitch=.18*beat
  const fit=clamp(aspect/1.28,.54,1)
  model.scale.setScalar(.38+.46*clamp((fish.cm-10)/80)+.2*clamp((fish.cm-90)/110))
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
