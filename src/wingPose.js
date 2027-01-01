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

// The ridge drake has the marsh drake's sculpt and spine. A scalloped
// membrane replaces the forefeet, driven by the same shoulder and wrist
// as the sentries. Both wings share a single coloured surface.
export function wyvern(){
 const {group,bones,dispose,update,mesh}=makeBeast('marshdrake',{scale:1.4})
 const points=[],colours=[],index=[]
 for(const side of [-1,1]){
  const base=points.length/3
  for(let i=0;i<=48;i++){
   const u=i/48,rib=Math.abs(sin(u*Math.PI*6)),x=.09+2.22*u
   const front=-.11-.38*sin(u*Math.PI)+.1*u
   const rear=front+(.9+.17*sin(u*Math.PI)-.15*rib)*(1-u**3)
   for(let j=0;j<=8;j++){
    const v=j/8
    points.push(x*side,.21*sin(u*Math.PI)+.1*rib*sin(v*Math.PI),mix(front,rear,v))
    colours.push(...(!j||rib<.02?[.16,.085,.043]:[.38-.25*u,.089+.032*v,.042+.027*v]))
    if(i&&j){const n=base+9*i+j;index.push(n-10,n-9,n,n-10,n,n-1)}
   }
  }
  bones['fu'+side].scale.setScalar(.08)
 }
 const wing=new T.BufferGeometry(),out=new T.Float32BufferAttribute(points,3)
 wing.setAttribute('position',out);wing.setIndex(index)
 wing.setAttribute('color',new T.Float32BufferAttribute(colours,3))
 const web=new T.Mesh(wing,feathers)
 web.position.set(0,.48,-.24);web.scale.set(1.88,1.88,1.56)
 web.frustumCulled=false;group.add(web)
 return {group,dispose(){wing.dispose();dispose()},soar(e,dt,t,range){
  update(t,dt,0,{},range)
  web.visible=mesh.visible
  for(const side of [-1,1])bones['bu'+side].rotation.x=-.81
  const f=e.flight,phase=t*5+e.id
  beatWing(out.array,[points,points],1,phase,f?.stroke||.08)
  out.needsUpdate=true;wing.computeVertexNormals()
  group.rotation.order='YXZ';group.rotation.z=f?.bank||0
  group.rotation.x=f?.pose==='stoop'?-.48:0
  bones.head.rotation.x=-group.rotation.x+.13
  for(let i=0;i<4;i++)bones['tail'+i].rotation.y=.16*sin(phase*.56-i*.65)
 }}
}
