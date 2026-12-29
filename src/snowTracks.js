import * as T from 'three'
import {iceHeight} from '../shared/ice.js'

// The wake map has 27 cm pixels on balanced, wider than a hoof. Use one
// small batch for every passing driver instead. Only upload new marks.
const capacity=384,life=10
export function snowTracks(scene,rubber=false){
 const plane=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)
 const ink=new T.MeshBasicMaterial({color:rubber?0x190f0a:0x405064,transparent:true,depthWrite:false})
 const clock={value:0}
 ink.onBeforeCompile=s=>{
  s.uniforms.clock=clock
  s.vertexShader='varying vec2 footprint; varying vec3 mark;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n footprint=2.*uv-1.;mark=instanceColor;')
  s.fragmentShader='varying vec2 footprint; varying vec3 mark; uniform float clock;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   float fade=1.-smoothstep(3.,10.,clock-mark.x);
   vec2 p=footprint;
   float rim=abs(p.x);
   if(mark.y>.5){
    rim=length(p);
    fade*=1.-.7*smoothstep(.25,.84,p.y)*(1.-smoothstep(.22,.6,abs(p.x)));
   }
   diffuseColor.a*=mark.z*fade*(1.-smoothstep(.55,1.,rim));`)
 }
 const mesh=new T.InstancedMesh(plane,ink,capacity),stamp=new T.Object3D(),mark=new T.Color()
 mesh.name=rubber?'Skid marks':'Tracks in snow'
 mesh.count=0;mesh.frustumCulled=false
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 mesh.setColorAt(0,mark);mesh.instanceColor.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 let cursor=0,last=-Infinity
 function put(x,z,yaw,w,d,hoof,alpha,t,y=iceHeight+.005,pitch=0){
  stamp.position.set(x,y,z);stamp.rotation.set(pitch,-yaw,0,'YXZ')
  stamp.scale.set(w,1,d);stamp.updateMatrix()
  mesh.setMatrixAt(cursor,stamp.matrix);mesh.instanceMatrix.addUpdateRange(cursor*16,16)
  mesh.setColorAt(cursor,mark.setRGB(t,hoof,alpha));mesh.instanceColor.addUpdateRange(cursor*3,3)
  mesh.count=Math.min(capacity,mesh.count+1);cursor=(cursor+1)%capacity
  last=t
 }
 function pass(m,v,t){
  const {x,z}=m.root.position,a=m.yaw
  const p=m.track
  if(!p||Math.hypot(x-p.x,z-p.z)>4){m.track={x,z,a,pace:0,step:0};return}
  const d=Math.hypot(x-p.x,z-p.z)
  if(d<.25)return
  const plane=v.kind==='plane',car=v.kind==='car',horse=v.kind==='horse'
  if(!horse)for(const k of [-1,1]){
   const s=k*({plane:1.16,car:.82,buggy:.72,carriage:.7}[v.kind]||.82)
   const X=p.x+s*Math.cos(p.a),Z=p.z+s*Math.sin(p.a)
   const u=x+s*Math.cos(a)-X,r=z+s*Math.sin(a)-Z
   put(X+u*.5,Z+r*.5,Math.atan2(u,-r),plane?.32:car?.17:.14,Math.hypot(u,r)+.012,0,.27,t)
  }
  if(!car&&!plane){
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
  mesh.visible=t-last<life
  if(!mesh.visible)mesh.count=cursor=0
  if(t===last)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
 return {pass,skid,finish}
}
