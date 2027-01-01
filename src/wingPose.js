import {makeBeast} from './beasts.js'
import * as T from 'three/webgpu'
const {max,sin,cos,exp}=Math
const feathers=new T.MeshStandardMaterial({vertexColors:true,roughness:.8,side:T.DoubleSide})
const dark=new T.MeshBasicMaterial({color:0x292430,side:T.DoubleSide})
const mix=(x,y,t)=>x+(y-x)*t

// Above the tree line a pair of bent wings and the tail still read against
// the sky. No skeleton, tailor order, shadows or attachments at this range.
let distant
export function silhouette(){
 if(!distant){
  distant=new T.BufferGeometry()
  const xyz=[]
  for(const s of [-1,1]){
   const a=[0,1.26,-.48],b=[s*.96,1.5,-.36],c=[s*2,1.42,.33],d=[s*.9,1.24,.57],e=[0,1.12,.45]
   xyz.push(...a,...b,...d,...d,...e,...a,...b,...c,...d,...a,s*.29,1,1.04,...e)
  }
  distant.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 }
 const group=new T.Mesh(distant,dark)
 return {group,far:true}
}

// The elbow lifts the wrist. The wrist turns the outer fan a little later,
// spilling air on the return stroke. Use the open cut for the joint weights
// so the long feathers still belong to the wrist when tucked across the back.
export function beatWing(out,[fold,open],spread,phase,stroke){
 const lift=stroke*.57*sin(phase)-.16,elbow=stroke*.42*sin(phase-.86),wrist=stroke*.58*sin(phase-1.47)
 const a=lift*spread,b=(lift+elbow)*spread,c=(lift+elbow+wrist)*spread
 const A=cos(a),B=sin(a),C=cos(b),D=sin(b),E=cos(c),F=sin(c)
 for(let i=0;i<out.length;i+=3){
  const s=open[i]<0?-1:1,x=mix(fold[i],open[i],spread)*s,y=mix(fold[i+1],open[i+1],spread)
  const fore=max(0,x-.5),tip=max(0,x-1.04),u=x-fore,v=fore-tip
  out[i]=s*(A*u+C*v+E*tip-B*y)
  out[i+1]=B*u+D*v+F*tip+A*y
  out[i+2]=mix(fold[i+2],open[i+2],spread)+tip*stroke*.12*cos(phase)
 }
}

export function wingPose(a,e,dt,time){
 const f=e.flight,k=1-exp(-dt*13),s=a.air??={spread:f?.spread||0,bank:0,stroke:0,pitch:0}
 s.spread=mix(s.spread,f?.spread||0,k)
 s.bank=mix(s.bank,f?.bank||0,k)
 s.stroke=mix(s.stroke,f?.stroke||0,k)
 s.pitch=mix(s.pitch,!f||f.pose==='run'?0:f.pose==='stoop'?1.23:f.pose==='land'?.19:.71,k)
 if(a.far){
  a.group.rotation.order='YXZ'
  a.group.rotation.z=s.bank
  return
 }
 const {hips,head,chest}=a.bones,t=time*9+e.id
 if(s.spread>.001){
  hips.rotation.x-=s.pitch
  hips.rotation.z+=s.bank
  head.rotation.x+=s.pitch*.74
  for(const side of [-1,1]){
   a.bones['thigh'+side].rotation.x-=.34*s.spread
   a.bones['calf'+side].rotation.x-=.62*s.spread
   a.bones['arm'+side].rotation.z+=side*.41*s.spread
  }
 }
 const fans=a.group.children[0].material.userData.cut?.marks?.fans
 if(!fans)return
 if(!a.fan){
  const g=a.fan=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(fans.index,1))
  g.setAttribute('position',new T.BufferAttribute(fans.cuts[0].slice(),3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('color',new T.BufferAttribute(fans.colour,3))
  g.boundingSphere=new T.Sphere(new T.Vector3(),2.7)
  const mesh=new T.Mesh(g,feathers)
  mesh.position.y=.32;mesh.castShadow=mesh.receiveShadow=true
  chest.add(mesh)
  const release=a.dispose
  a.dispose=()=>{g.dispose();release?.()}
 }else if(s.spread<.001&&!s.open)return
 s.open=s.spread>=.001
 const pos=a.fan.attributes.position
 beatWing(pos.array,fans.cuts,s.spread,t,s.stroke)
 pos.needsUpdate=true
 a.fan.computeVertexNormals()
}

// The ridge hunter uses the same wrists, hide and distant meshes as
// the Gale-Breaker. The server still owns its warning and attack timing.
export function wyvern(){
 const {group,dispose,update}=makeBeast('galebreaker',{scale:1})
 group.rotation.order='YXZ'
 return {group,dispose,soar(e,dt,t,range){
  const f=e.flight,dive=f?.pose==='stoop'
  update(t,dt,0,{air:true,dive,wind:f?.pose==='warn'?1:0},range)
  group.rotation.z=f?.bank||0
  group.rotation.x=dive?-.48:0
 }}
}
