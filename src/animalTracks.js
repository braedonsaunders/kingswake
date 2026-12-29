import {quarry} from '../shared/hunt.js'
import {floats} from '../shared/flush.js'
import {Mason} from './portsMason.js'
import * as T from 'three'
import {roam} from '../shared/wildlife.js'

const {sin,cos,hypot,atan2,abs}=Math
const logs=new WeakMap()
function buildLog(palette,kind){
 const m=new Mason()
 if(kind==='moss'){
  const trunk=[[-1.36,.02,.01],[-1.24,.03,0],[-.45,.04,0],[.52,.03,0],[1.22,.01,-.01],[1.34,0,-.015]]
  m.tube('oak',0x5a4c3d,trunk,t=>t===0||t===1?.004:.22-.03*t,12,p=>.86+.14*sin(p[0]*24+p[2]*120))
  for(let i=0;i<16;i++){
   const x=-1.1+.15*i,a=(i*1.9)%3.14-1.57
   m.tube('moss',i%2?0x4c6b36:0x3e5b2c,[[x,.19*cos(a),.19*sin(a)],[x+.16,.21*cos(a+.15),.21*sin(a+.15)]],.034,5)
  }
  m.tube('oak',0x6c5540,[[.95,.05,0],[1.14,.22,.14],[1.24,.31,.24]],t=>.055-.03*t,7)
  return m.finish(palette)
 }
 if(kind==='rotten'){
  const trunk=[[-1.5,.02,0],[-1.35,.04,0],[-.3,.05,.02],[.6,.04,0],[1.38,.01,-.02],[1.52,0,-.02]]
  m.tube('oak',0x463528,trunk,t=>t===0||t===1?.005:.27-.04*t,12,p=>.82+.18*sin(p[0]*19+p[2]*90))
  for(let i=0;i<12;i++){
   const x=-1.2+.22*i,u=sin(i*2.3)*.22
   m.tube('oak',i%3?0x332419:0x594230,[[x,.22,u],[x+.24,.24,u*.8]],.026,5)
  }
  for(let i=0;i<10;i++){
   const x=-1.05+.22*i
   m.tube('moss',0x456032,[[x,.24,-.06],[x+.18,.26,.07]],.032,5)
  }
  return m.finish(palette)
 }
 const trunk=[[-1.31,.013,.02],[-1.29,.012,.02],[-1.16,.008,.01],[-.42,0,0],[.61,0,0],[1.21,-.016,-.013],[1.28,-.024,-.017]]
 m.tube('oak',0x726052,trunk,t=>t===0||t===1?.003:.153-.024*t,12,p=>.84+.16*sin(p[0]*29+p[2]*164))
 for(let i=0;i<18;i++){
  const a=i*2.4,x=-1.24+.65*(i%4),u=cos(a),v=sin(a)
  m.tube('oak',i%2?0x574739:0x918477,[[x,.137*u,.137*v],[x+.21,.148*u,.148*v],[x+.5,.129*u,.129*v]],.014,5)
 }
 for(const side of [-1,1])m.tube('oak',0x68503d,[[side,0,0],[1.09*side,.14,.13*side],[1.17*side,.22,.25*side]],t=>.059-.034*t,7)
 return m.finish(palette)
}
export function baskingLog(root,h,palette){
 let set=logs.get(palette)
 if(!set)logs.set(palette,set={})
 const kind=h.log.kind||'turtle'
 if(!set[kind])set[kind]=buildLog(palette,kind)
 const log=set[kind].clone()
 log.position.set(h.log.lx??h.x,h.log.y,h.log.lz??h.z);log.rotation.y=-h.log.yaw
 log.receiveShadow=true;root.add(log)
 return log
}

// A single draw for all the impressions near the eye. Follow the actual
// steps of a fleeing herd, and use the past route for the first approach.
const size={deer:1,moose:1.42,bear:1.64,wolf:1.13,fox:.71}
export function signs(root,chart){
 let bed,shade,next=0
 const stamp=new T.Object3D()
 return (live,eye,now)=>{
  if(now<next&&now>next-1)return
  next=now+.18
  let n=0,m=0
  function hoof(p,side,big,split){
   const a=p.yaw,c=cos(a),s=sin(a),dx=side*.11*big
   const x=p.x+c*dx,z=p.z+s*dx,y=chart.height(x,z)
   if(y<=0||n>250)return
   if(!bed){
    const coat=new T.MeshBasicMaterial({color:0x31241c,transparent:true,opacity:.61,depthWrite:false})
    bed=new T.InstancedMesh(new T.CircleGeometry(1,9).rotateX(-Math.PI/2),coat,256)
    bed.frustumCulled=false;bed.name='Animal tracks';root.add(bed)
   }
   const slope=atan2(chart.height(x+s*.08,z-c*.08)-y,.08)
   const roll=atan2(chart.height(x+c*.08,z+s*.08)-y,.08)
   for(const j of split?[-1,1]:[0]){
    stamp.position.set(x+c*j*.026*big,y+.017,z+s*j*.026*big)
    stamp.rotation.set(slope,-a+j*.12,roll,'YXZ')
    stamp.scale.set((split?.021:.047)*big,1,.068*big)
    stamp.updateMatrix();bed.setMatrixAt(n++,stamp.matrix)
   }
  }
  function shadow(a){
   const {at,h,body}=a,r=quarry[h.kind]?.body
   if(!r||!at||at.d>30||a.fowl||h.log||h.trunk||h.perch||floats(h.kind)||!body.group.visible||m>=40)return
   const {x,z}=at,y=chart.height(x,z)
   if(at.y-y>.38||y<0)return
   if(!shade){
    const disk=new T.CircleGeometry(1,12).rotateX(-Math.PI/2)
    const colour=new Float32Array(disk.attributes.position.count*4)
    colour[3]=.53
    disk.setAttribute('color',new T.BufferAttribute(colour,4))
    shade=new T.InstancedMesh(disk,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}),40)
    shade.frustumCulled=false;root.add(shade)
   }
   const c=cos(a.yaw),s=sin(a.yaw)
   stamp.rotation.set(atan2(chart.height(x+s*.24,z-c*.24)-y,.24),-a.yaw,atan2(chart.height(x+c*.24,z+s*.24)-y,.24),'YXZ')
   stamp.position.set(x,y+.024,z)
   stamp.scale.set(r[0]*1.75,1,r[1]*1.48)
   stamp.updateMatrix();shade.setMatrixAt(m++,stamp.matrix)
  }
  for(const a of live.values()){
   shadow(a)
   const {h,k,at}=a,big=size[h.kind]
   if(!big||!at||at.d>60)continue
   if(!a.prints){
    a.prints=[]
    for(let i=32;i>=0;i--){
     const p=roam(chart,h,k,now-i*.75),prev=a.prints.at(-1)
     if(!prev||hypot(p.x-prev.x,p.z-prev.z)>.51)a.prints.push(p)
    }
    a.side=1
   }
   const list=a.prints,last=list.at(-1),gap=hypot(at.x-last.x,at.z-last.z)
   if(gap>.58){
    if(gap>3)list.length=0
    list.push({x:at.x,z:at.z,yaw:a.yaw})
    if(list.length>32){list.shift();a.side*=-1}
   }
   let side=a.side
   for(const p of list){
    side=-side
    if(abs(eye.x-p.x)<22&&abs(eye.z-p.z)<22)hoof(p,side,big,h.kind==='deer'||h.kind==='moose')
   }
  }
  if(shade){shade.count=m;shade.visible=m>0;shade.instanceMatrix.needsUpdate=!!m}
  if(bed){bed.count=n;bed.visible=n>0;bed.instanceMatrix.needsUpdate=!!n}
 }
}
