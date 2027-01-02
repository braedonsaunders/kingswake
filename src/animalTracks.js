import {warmLayout} from './webgpu/warmLayout.js'
import {animalSpec} from '../shared/hunt.js'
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

// A single draw for all animal prints in mud, loam and snow. Longer persistent
// trails follow the animal's real route and flee path right up to where it is.
const size={skunk:.55,raccoon:.63,porcupine:.61,chipmunk:.27,squirrel:.32,frog:.19,grouse:.42,rattlesnake:.34,turtle:.46,mink:.39,marten:.47,fisher:.64,elk:1.4,coyote:.87,lynx:1.11,wolverine:1,deer:1.12,moose:1.58,bear:1.72,wolf:1.18,fox:.82,hare:.74}
const colMud=new T.Color(0x281c14),colSnow=new T.Color(0x4d6078),colMix=new T.Color()
export function signs(root,chart){
 const coat=new T.MeshBasicMaterial({color:0x281c14,transparent:true,opacity:.68,depthWrite:false})
 const disk=()=>new T.CircleGeometry(1,9).rotateX(-Math.PI/2)
 warmLayout(root,new T.InstancedMesh(disk(),coat,1))
 let bed,shade,next=0,nearTrack=null
 const trails=new Map()
 const stamp=new T.Object3D(),country=chart.source?.country||chart.country
 const update=(live,eye,now,snow=0)=>{
  if(now<next&&now>next-1)return
  next=now+.18
  let n=0,m=0,bestD=3.2
  nearTrack=null
  const boost=snow>.25?1.45:1.12,lift=snow>.25?.045:.022
  if(bed){
   colMix.copy(colMud).lerp(colSnow,Math.min(1,snow*1.4))
   bed.material.color.copy(colMix)
   bed.material.opacity=snow>.25?.84:.72
  }
  function hoof(p,side,big,kind){
   const a=p.yaw,c=cos(a),s=sin(a),dx=side*.115*big
   const x=p.x+c*dx,z=p.z+s*dx,y=chart.height(x,z)
   if(y<=0||n>756)return
   if(!bed){
    bed=new T.InstancedMesh(disk(),coat,768)
    bed.frustumCulled=false;bed.name='Animal tracks';root.add(bed)
   }
   const slope=atan2(chart.height(x+s*.08,z-c*.08)-y,.08)
   const roll=atan2(chart.height(x+c*.08,z+s*.08)-y,.08)
   const split=kind==='elk'||kind==='deer'||kind==='moose',hare=kind==='hare'
   if(kind==='rattlesnake'){
    for(let i=0;i<7;i++){
     const u=(i-3)*.09,w=sin(u*10)*.062*side
     stamp.position.set(p.x+c*w+s*u,y+lift,p.z+s*w-c*u)
     stamp.rotation.set(slope,-a-.51*side*cos(u*10),roll,'YXZ')
     stamp.scale.set(.016*boost,1,.064*boost)
     stamp.updateMatrix();bed.setMatrixAt(n++,stamp.matrix)
    }
    return
   }
   if(hare){
    // Snowshoe hare: twin wide hind prints ahead of staggered foreprints.
    for(const j of [-1,1]){
     stamp.position.set(p.x+c*j*.075+s*.08,y+lift,p.z+s*j*.075-c*.08)
     stamp.rotation.set(slope,-a+j*.14,roll,'YXZ')
     stamp.scale.set(.034*boost,1,.082*boost)
     stamp.updateMatrix();bed.setMatrixAt(n++,stamp.matrix)
    }
    stamp.position.set(p.x-s*.06,y+lift,p.z+c*.06)
    stamp.rotation.set(slope,-a,roll,'YXZ')
    stamp.scale.set(.026*boost,1,.042*boost)
    stamp.updateMatrix();bed.setMatrixAt(n++,stamp.matrix)
    return
   }
   if(!split&&abs(eye.x-x)<10&&abs(eye.z-z)<10){
    const wide=kind==='lynx'||kind==='bear',five=kind==='bear'||kind==='raccoon'||kind==='wolverine'
    for(let i=0;i<(five?5:4);i++){
     const j=i-(five?2:1.5),out=j*(wide?.033:.026)*big,fwd=(.084-.008*j*j)*big
     stamp.position.set(x+c*out+s*fwd,y+lift+sin(slope)*fwd+sin(roll)*out,z+s*out-c*fwd)
     stamp.rotation.set(slope,-a+j*.16,roll,'YXZ')
     stamp.scale.set(.011*big*boost,1,(wide?.015:.021)*big*boost)
     stamp.updateMatrix();bed.setMatrixAt(n++,stamp.matrix)
    }
   }
   for(const j of split?[-1,1]:[0]){
    stamp.position.set(x+c*j*.03*big,y+lift,z+s*j*.03*big)
    stamp.rotation.set(slope,-a+j*.16,roll,'YXZ')
    stamp.scale.set((split?.026:.056)*big*boost,1,(split?.082:.048)*big*boost)
    stamp.updateMatrix();bed.setMatrixAt(n++,stamp.matrix)
   }
  }
  function shadow(a){
   const {at,h,body}=a,r=animalSpec(h.kind)?.body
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
  for(const [id,a] of live){
   shadow(a)
   const {h,k,at}=a,big=size[h.kind]
   if(!big||!at||at.d>105||h.log&&hypot(at.x-h.x,at.z-h.z)<1.6||h.trunk||h.perch||h.den||!a.body.group.visible||at.y-chart.height(at.x,at.z)>.39)continue
   if(!a.prints){
    a.prints=[]
    for(let i=h.log?-1:72;i>=0;i--){
     const p=roam(chart,h,k,now-i*.85),prev=a.prints.at(-1)
     if(!prev||hypot(p.x-prev.x,p.z-prev.z)>.62)a.prints.push(p)
    }
    a.side=1
   }
   const list=a.prints,last=list.at(-1),gap=last?hypot(at.x-last.x,at.z-last.z):9
   if(gap>.62){
    if(gap>4)list.length=0
    list.push({x:at.x,z:at.z,yaw:a.yaw})
    if(list.length>72){list.shift();a.side*=-1}
   }
   trails.set(id,{id,list,side:a.side,until:now+95,young:k===h.n,kind:h.kind,herdId:h.id,index:k,big:big*(k===h.n&&h.brood?h.brood[2]:1)})
  }
  // A chase may leave the camera, or end in a kill. The trail remains
  // readable even after the mesh has been returned to the pool.
  for(const [key,t] of trails){
   const {id,kind,herdId,index,big,young,list}=t
   if(now>t.until||now<t.until-96||!list.length||hypot(eye.x-list.at(-1).x,eye.z-list.at(-1).z)>175){trails.delete(key);continue}
   let side=t.side
   for(const p of list){
    side=-side
    const dx=abs(eye.x-p.x),dz=abs(eye.z-p.z)
    if(dx<34&&dz<34){
     const start=n
     hoof(p,side,big,kind)
     if(n===start)continue
     const d=hypot(dx,dz)
     if(d<bestD){
      bestD=d
      const mud=country?country.nearWater(p.x,p.z)<14||country.kind(p.x,p.z)<=3:false
      nearTrack={type:'tracks',kind,herdId,index,id,young,x:p.x,y:chart.height(p.x,p.z),z:p.z,yaw:p.yaw,mud}
     }
    }
   }
  }
  if(shade){shade.count=m;shade.visible=m>0;shade.instanceMatrix.needsUpdate=!!m}
  if(bed){bed.count=n;bed.visible=n>0;bed.instanceMatrix.needsUpdate=!!n}
 }
 update.near=()=>nearTrack
 return update
}
