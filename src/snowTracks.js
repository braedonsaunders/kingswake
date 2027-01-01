import {rigOf} from '../shared/iceFleet.js'
import {attribute,uniform,smoothstep} from 'three/tsl'
import * as T from 'three'
import {iceHeight} from '../shared/ice.js'

// The wake map has 27 cm pixels on balanced, wider than a hoof. Use one
// small batch for every passing driver instead. Only upload new marks.
const life=24
export function snowTracks(scene,scuff=false,capacity=1024){
 const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const ink=new T.MeshBasicMaterial({color:scuff?0x190f0a:0x405064,transparent:true,depthWrite:false})
 const clock=uniform(0),marks=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(T.DynamicDrawUsage)
 plane.setAttribute('mark',marks)
 ink.kw={key:'footprint',cut:({uv})=>{
  const p=uv.mul(2).sub(1),mark=attribute('mark','vec3'),hoof=mark.y.greaterThan(.5)
  const fade=smoothstep(3,mark.y.lessThan(0).select(life,10),clock.sub(mark.x)).oneMinus()
  const arch=smoothstep(.25,.84,p.y).mul(.7,smoothstep(.22,.6,p.x.abs()).oneMinus()).oneMinus()
  const rim=hoof.select(p.length(),p.x.abs())
  return mark.z.mul(fade,hoof.select(arch,1),smoothstep(.55,1,rim).oneMinus())
 }}
 const mesh=new T.InstancedMesh(plane,ink,capacity),stamp=new T.Object3D()
 mesh.name=scuff?'Skid marks':'Tracks in snow'
 mesh.count=0;mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 let cursor=0,last=-Infinity,fades=-Infinity
 function put(x,z,yaw,w,d,hoof,alpha,t,y=iceHeight+.005,pitch=0){
  stamp.position.set(x,y,z);stamp.rotation.set(pitch,-yaw,0,'YXZ')
  stamp.scale.set(w,1,d);stamp.updateMatrix()
  mesh.setMatrixAt(cursor,stamp.matrix);mesh.instanceMatrix.addUpdateRange(cursor*16,16)
  marks.setXYZ(cursor,t,hoof,alpha);marks.addUpdateRange(cursor*3,3)
  mesh.count=Math.min(capacity,mesh.count+1);cursor=(cursor+1)%capacity
  last=t;fades=Math.max(fades,t+(hoof<0?life:10))
 }
 function pass(m,v,t){
  const {x,z}=m.root.position,a=m.yaw
  const p=m.track
  if(!p||Math.hypot(x-p.x,z-p.z)>4){m.track={x,z,a,pace:0,step:0};return}
  const d=Math.hypot(x-p.x,z-p.z)
  const runner=rigOf(v)
  if(d<(runner?.86:.25))return
  const wagon=v.kind==='wagon',horse=v.kind==='horse'
  if(!horse)for(const k of runner?[-1,0,1]:[-1,1]){
   const s=k*(runner?.blade||{wagon:.82,buggy:.72,carriage:.7}[v.kind]||.82)
   const X=p.x+s*Math.cos(p.a),Z=p.z+s*Math.sin(p.a)
   const u=x+s*Math.cos(a)-X,r=z+s*Math.sin(a)-Z
   put(X+u*.5,Z+r*.5,Math.atan2(u,-r),runner?.082:wagon?.17:.14,Math.hypot(u,r)+.012,runner?-1:0,runner?.51:.27,t)
  }
  if(!wagon&&!runner){
   const stride=Math.min(.72,.34+Math.abs(v.v)*.04)
   p.pace+=d
   while(p.pace>=stride){
    p.pace-=stride
    const s=(p.step++%2?1:-1)*.156,h=horse?0:v.kind==='buggy'?2.3:3.2
    put(x+(p.x-x)*p.pace/d+s*Math.cos(a)+h*Math.sin(a),z+(p.z-z)*p.pace/d+s*Math.sin(a)-h*Math.cos(a),a,.155,.216,1,.53,t)
   }
  }
  p.x=x;p.z=z;p.a=a
 }
 // Two short ribbons from the locked rear wheels, following the slope.
 function skid(m,t,side,x,y,z){
  const key=side<0?'leftMark':'rightMark',p=m[key]
  if(p){
   const u=x-p.x,v=z-p.z,h=y-p.y,d=Math.hypot(u,v)
   if(d<.14)return
   if(d<2.5&&Math.abs(h)<.45)put(x-u*.5,z-v*.5,Math.atan2(u,-v),.195,Math.hypot(d,h)+.035,0,.72,t,y-h*.5+.024,Math.atan2(h,d))
  }
  m[key]={x,y,z}
 }
 function finish(t){
  clock.value=t
  mesh.visible=t<fades
  if(!mesh.visible)mesh.count=cursor=0
  if(t===last)mesh.instanceMatrix.needsUpdate=marks.needsUpdate=true
 }
 let foot
 function walk(q,t,skating){
  if(q.swim||q.deck||q.aboard||q.row||q.rung||q.wade||q.cave||q.lift||q.gang){foot=null;return}
  const {x,y,z,yaw:a}=q,d=foot?Math.hypot(x-foot.x,z-foot.z):Infinity
  if(d<(skating?.32:.74))return
  const side=foot?.side===1?-1:1
  if(d<2&&Math.abs(y-foot.y)<.46){
   for(const s of skating?[-1,1]:[side]){
    const dx=skating?(x-foot.x)*.5:0,dz=skating?(z-foot.z)*.5:0
    put(x-dx+s*.12*Math.cos(a),z-dz+s*.12*Math.sin(a),skating?Math.atan2(dx,-dz):a+s*.08,skating?.024:.16,skating?d+.02:.34,skating?0:1,.48,t,y+.017)
   }
  }
  foot={x,y,z,side}
 }
 return {mesh,pass,skid,walk,finish,put}
}
