import * as T from 'three/webgpu'
import {uniform} from 'three/tsl'
import {Mason} from '../portsMason.js'
import {ferry} from '../boatwright.js'

function build(scene,b){
 const root=new T.Group()
 const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide})
 for(const batch of Object.values(b.batches)){
  const mesh=new T.Mesh(batch.geometry(),m)
  mesh.castShadow=mesh.receiveShadow=true
  root.add(mesh)
 }
 scene.add(root)
 return root
}

export function landing(scene,x,z,yaw){
 const b=new Mason()
 for(let i=0;i<52;i++)b.box('oak',i%3?0x805c40:0x765139,0,.65,-i*.24,2.2,.11,.231)
 for(const side of [-1,1]){
  b.box('oak',0x573e29,side*.83,.48,-6,.17,.29,12.4)
  for(let i=0;i<5;i++)b.tube('oak',0x503923,[[side,-4,-i*3],[side,1.12,-i*3]],.13,10)
 }
 const root=build(scene,b)
 root.position.set(x+4.6*Math.cos(yaw),0,z+4.6*Math.sin(yaw));root.rotation.y=-yaw
}

// Probe the same long waves at the bow, stern and both sides of the ferry.
// The distance between the probes sets how much of a crest lifts the boat.
export function ferryRide(scene,x,z,yaw,train,moored){
 const root=build(scene,ferry({trim:0x813d24})),pose=uniform(new T.Vector4())
 const speed=moored?0:1.85
 function update(t){
  const turn=t*speed/4.5,angle=yaw+(moored?.78:Math.PI/2-turn)
  const s=Math.sin(angle),c=Math.cos(angle)
  const across=4.5*Math.sin(turn),away=moored?6.4+.12*Math.sin(t*.71):10.9-4.5*Math.cos(turn)
  const a=away*Math.sin(yaw)+Math.cos(yaw)*across,b=-away*Math.cos(yaw)+Math.sin(yaw)*across
  const h=(u,v)=>train.wave(x+a+s*u+c*v,z+b-c*u+s*v)
  const bow=h(1.54,0),aft=h(-1.54,0),left=h(0,-.67),right=h(0,.67)
  const ride=(bow+aft+left+right+h(0,0)*2)/6
  root.position.set(x+a,ride,z+b)
  root.rotation.set(Math.atan2(bow-aft,3.08),-angle,Math.atan2(right-left,1.34),'YXZ')
  pose.value.set(a,b,s,c)
 }
 return {pose,update,speed}
}
