import * as T from 'three'
import {field,reserved} from '../shared/grove.js'
import {streetRandom} from '../shared/streets.js'
import {strips,tube} from './woodlandTrees.js'
import {paint,stroke,tau} from './wildPlants.js'

const {sin,cos,abs,atan2}=Math
const V=(x,y,z)=>new T.Vector3(x,y,z)

// Bark wears off along the grain. Long open fibres catch the light on
// the exposed ridges, with dark water stains between them.
function silver(){
 const r=streetRandom(9967)
 const map=paint(256,512,c=>{
  c.fillStyle='#b9a482';c.fillRect(0,0,256,512)
  for(let i=0;i<4300;i++){
   const x=r()*256,y=r()*720-208
   const d=35+r()*166,a=r()*tau
  const colour=['#432f218b','#705e5147','#faeccb77','#938778a3'][i%4]
   for(let j=0;j<4;j++){
    const u=t=>x+sin(a+t*.86)*3.3+t*1.74
    stroke(c,colour,r()*2.87+.31,u(j),y+j*d*.25,u(j+1),y+(j+1)*d*.25)
   }
  }
 })
 map.wrapT=T.RepeatWrapping
 map.anisotropy=2
 return new T.MeshLambertMaterial({map,vertexColors:true,bumpMap:map,bumpScale:.008})
}

function spar(seed){
 const r=streetRandom(seed)
 const wood=strips()
 const points=[V(-1.11,0,0),V(-.84,.053,.075),V(-.41,.063,.091),V(-.12,.025,.048),
  V(.2,.02,-.059),V(.49,.047,-.073),V(.73,.07,-.078),V(1.02,.09,.03),V(1.09,.076,.04)]
 for(const p of points){
  p.z+=.086*sin(p.x*seed*.3)+.067*r()
  p.y+=.034*r()
 }
 const width=[.003,.074,.082,.069,.058,.044,.043,.031,.004]
 const twig=(path,w,n,tint)=>tube(wood,path,w,n,tint,false,false)
 twig(points,width,8,1)
 for(let i=0;i<13;i++){
  const root=i<6?1:2+(i%4),p=points[root]
  const a=r()*tau
  const dir=V(root===1?-1:1,.75*sin(a),.87*cos(a))
  const t=i===8?.58:.092+r()*.21
  const mid=p.clone().addScaledVector(dir,t*.62)
  const tip=p.clone().addScaledVector(dir,t).add(V(.042,r()*.13-.065,.059))
  const w=width[root]*(.27+r()*.41)
  twig([p,mid,tip],[w,.62*w,.007],5,.58+.61*r())
  if(i===8)twig([mid,tip.clone().add(V(.048,.12,.21))],[w*.62,.009],4,.84)
 }
 return wood.finish()
}

// Reuse a small fraction of the shingle trials and lay the long axis
// along the local contour. Check the ends against plots as well as the
// centre. These thin, forked limbs are distinct from a player's sawlogs.
export const driftAngle=5.28
export function wrack(group,chart){
 const native=chart.source||chart
 const mat=silver(),p=new T.Object3D()
 const limbs=[31,72].map(s=>group('Driftwood',spar(s),mat,64,true))
 function place(x,y,z,a){
  // The spring high-water mark undulates along the beach. A few
  // lighter branches ride up the bank past the heavier drift.
  const line=.13+.31*field(x*.17,z*.17)
  if(abs(y-line)>.12&&a<6.19)return
  const dx=native.height(x+.6,z)-native.height(x-.6,z)
  const dz=native.height(x,z+.6)-native.height(x,z-.6)
  const yaw=atan2(dx,dz)+sin(176*a)*.31+(sin(41*a)>0?Math.PI:0)
  const s=.33+1.03*sin(a*79)**4
  const u=cos(yaw)*s,v=-sin(yaw)*s
  const start={x:x-u,z:z-v},end={x:x+u,z:z+v}
  if(reserved(native,start.x,start.z)||reserved(native,end.x,end.z))return
  const l=native.height(start.x,start.z),h=native.height(end.x,end.z)
  if(abs(l+h-2*y)>.17)return
  return {start,end,yaw,s,tilt:atan2(h-l,s*2)}
 }
 return function ashore(t,i,x,y,z,a,d,excluded){
  if(a<driftAngle||y<-.034||y>.68||d>22**2)return
  const pieces=t.limbs??=[]
  const limb=pieces[i/5]??=(place(x,y,z,a)||false)
  if(!limb||excluded(limb.start)||excluded(limb.end))return
  const {start,end,s,tilt,yaw}=limb
  if(chart.map?.size&&(abs(chart.height(start.x,start.z)-native.height(start.x,start.z))>.064||
   abs(chart.height(end.x,end.z)-native.height(end.x,end.z))>.064))return
  const fade=T.MathUtils.smoothstep(d,17**2,22**2)
  p.position.set(x,y+s*(.022-.72*fade),z)
  p.rotation.set(.29*sin(58*a),yaw,tilt,'YZX')
  p.scale.setScalar(s)
  p.updateMatrix()
  const c=.45+.53*cos(a*108)**2
  limbs[sin(22*a)<0?0:1](p.matrix,c,c*1.01,c*1.12)
 }
}
