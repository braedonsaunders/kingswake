import * as T from 'three'
import {markers} from './animalPose.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const {sin,cos,atan2,min,max,PI}=Math
const rows=92,around=16,tau=2*PI
let skin,skull
const scales=new T.MeshStandardMaterial({vertexColors:true,roughness:.56})
function pattern(){
 const g=new T.BufferGeometry(),col=[],indices=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<around;j++){
  const s=i/rows,c=cos(j*tau/around)
  // Dark saddles edged with cream, alternating flank spots and a ringed tail.
  const mark=cos(s*71+c*2.5+sin(s*31))+.92*c
  const tone=i>85?i%2?0xb89965:0x674931:c<-.48?0xd7b987:i>77?i%4<2?0x302721:0xb8986a:mark>.88?0x3f2a21:mark>.65?0xe3c491:mark<-.94?0x45352a:0x9b825f
  const rgb=new T.Color(tone).multiplyScalar((i+j)%2?.92:1.06)
  col.push(rgb.r,rgb.g,rgb.b)
  const a=i*around+j,b=i*around+(j+1)%around
  if(i)indices.push(a-around,a,b-around,b-around,a,b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setIndex(indices)
 return g
}
function head(){
 const parts=[]
 const add=(x,y,z,r,h,l,tone,turn=0)=>{
  const g=new T.SphereGeometry(1,14,9).scale(r,h,l).rotateY(turn).translate(x,y,z),rgb=[]
  const c=new T.Color(tone)
  for(let i=0;i<g.attributes.position.count;i++)rgb.push(c.r,c.g,c.b)
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));parts.push(g)
 }
 add(0,-.006,0,.021,.008,.031,0xe0c590)
 add(0,.002,0,.021,.013,.033,0x806344)
 for(const s of [-1,1]){
  add(.012*s,.002,.006,.011,.012,.023,0x513822,.28*s)
  add(.016*s,.008,-.01,.005,.005,.005,0xe0a738)
  add(.019*s,.009,-.012,.002,.004,.0012,0x130e07)
  add(.006*s,.013,.005,.002,.002,.019,0xcbac75,.34*s)
  add(.009*s,.006,-.028,.0014,.0015,.002,0x130e07)
 }
 const g=mergeGeometries(parts);for(const p of parts)p.dispose()
 return g
}
export function massasauga(scale,seed){
 const group=new T.Group(),bones=markers(group,.36,.04,.16,.032)
 const geo=(skin??=pattern()).clone(),p=new T.Float32BufferAttribute(new Float32Array(3*around*(rows+1)),3)
 geo.setAttribute('position',p);geo.boundingSphere=new T.Sphere(new T.Vector3(),1.1)
 const mesh=new T.Mesh(geo,scales),face=new T.Mesh(skull??=head(),scales)
 mesh.receiveShadow=mesh.castShadow=face.castShadow=true
 group.add(mesh);bones.head.add(face);group.name='rattlesnake';group.scale.setScalar(scale)
 const path=new Float32Array((rows+1)*3)
 let coil=0,last=-1
 return {mesh,group,bones,dispose(){geo.dispose()},update(t,dt,speed,want={},d=0){
  if(d>18&&t-last<(d>40?.25:.097)&&!want.swing)return
  last=t
  coil+=((want.alert||want.wind?1:0)-coil)*min(1,dt*7)
  const lash=want.swing||0,angle=group.rotation.y,s=sin(angle),c=cos(angle),o=group.position
  const phase=seed*9+t*(speed>.02?6:.76)
  let lift=0,next=0
  for(let i=0;i<=rows;i++){
   const u=i/rows,tip=max(0,1-u*3),back=max(0,5*u-4)
   const turn=sin(u*11-phase)
   const x=.073*turn+.057*coil*sin(u*16)+.018*back*coil*sin(t*88)
   const z=(u-.5)*(.73-.24*coil)-tip*lash*.44
   if(i%8===0){
    lift=next
    next=want.ground&&d<9?max(-.06,min(.06,(want.ground(o.x+scale*(c*x+s*z),o.z+scale*(c*z-s*x))-o.y)/scale)):0
    if(!i)lift=next
   }
   const y=.021+.003*sin(phase+u*13)+lift+(next-lift)*(i%8)/8+coil*(.145*tip+.082*back)+lash*tip*.076
   path[i*3]=x;path[i*3+1]=y;path[i*3+2]=z
  }
  for(let i=0;i<=rows;i++){
   const a=max(0,i-1)*3,b=min(rows,i+1)*3,k=i*3
   const yaw=atan2(path[b]-path[a],path[b+2]-path[a+2]),r=i>85?.009-(i-86)*.00073:.011+.015*sin(PI*i/90)**.63
   if(i===0){
    bones.head.position.fromArray(path);bones.head.rotation.set(.14*coil,yaw,0,'YXZ')
   }
   for(let j=0;j<around;j++){
    const angle=j*tau/around,dx=sin(angle)*r
    p.setXYZ(i*around+j,path[k]+dx*cos(yaw),path[k+1]+cos(angle)*r*.81,path[k+2]-dx*sin(yaw))
   }
  }
  p.needsUpdate=true;geo.computeVertexNormals()
 }}
}
