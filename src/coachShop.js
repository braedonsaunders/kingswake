import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const {PI}=Math
const iron=0x24252a,brass=0xe5b45d,rim=0xa15224
const body=new T.MeshStandardMaterial({vertexColors:true,roughness:.67})
const metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.55})
export const vector=(x,y,z)=>new T.Vector3(x,y,z)
// Batch the coachbuilder's work by surface. Wheels, shafts and engine
// each have their own pivots, shared by all copies of a particular model.
export function shop(parent){
 const groups=[[],[]]
 function put(g,c,x,y,z,rot){
  const a=g.index?g.toNonIndexed():g
  if(rot)a.applyQuaternion(rot)
  a.translate(x,y,z)
  const n=a.attributes.position.count,col=new T.Color(c),rgb=new Float32Array(n*3)
  // The spaces under the planks and hoops catch little sky.
  const pos=a.attributes.position
  for(let i=0;i<n;i++){
   const l=parent.name==='Forge'?Math.min(1,.53+pos.getY(i)*.37)*(.93+.07*Math.sin(pos.getX(i)*47+pos.getZ(i)*37)):1
   rgb[3*i]=col.r*l;rgb[3*i+1]=col.g*l;rgb[3*i+2]=col.b*l
  }
  a.setAttribute('color',new T.BufferAttribute(rgb,3))
  groups[+(c===brass||c===iron||c===rim)].push(a)
 }
 function box(c,x,y,z,w,h,d,angle=0){put(new T.BoxGeometry(w,h,d).rotateX(angle),c,x,y,z)}
 function shaped(c,x,y,z,w,h,d,r){
  put(new RoundedBoxGeometry(w,h,d,3,r),c,x,y,z)
 }
 function pipe(c,points,r){
  const curve=new T.CatmullRomCurve3(points.map(p=>vector(...p)))
  put(new T.TubeGeometry(curve,points.length*3,r,7),c,0,0,0)
 }
 function oval(c,x,y,z,w,h,d){put(new T.SphereGeometry(1,20,12).scale(w,h,d),c,x,y,z)}
 function rod(c,a,b,r,s=r,n=10){
  const v=vector(...b).sub(vector(...a)),m=vector(...b).lerp(vector(...a),.5)
  put(new T.CylinderGeometry(s,r,v.length(),n),c,m.x,m.y,m.z,new T.Quaternion().setFromUnitVectors(vector(0,1,0),v.normalize()))
 }
 function ring(c,x,y,z,r,d,axis=0){
  const g=new T.TorusGeometry(r,d,7,40)
  if(axis===1)g.rotateY(PI/2)
  if(axis===2)g.rotateX(PI/2)
  put(g,c,x,y,z)
 }
 function finish(){
  groups.forEach((g,i)=>{
   if(!g.length)return
   const m=new T.Mesh(mergeGeometries(g),i?metal:body)
   m.castShadow=m.receiveShadow=true
   parent.add(m)
  })
 }
 return {box,oval,rod,ring,finish,pipe,shaped}
}
