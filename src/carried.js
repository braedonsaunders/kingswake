// The light somebody carries through a street at night: a shine round the glass
// and a round of the paving brought up out of the dark. The ground is not
// painted over but multiplied, so cobbles stay cobbles.
import * as T from 'three/webgpu'
import {Fn,attribute,vec3,vec4,uv,positionGeometry as p,positionPrevious,cameraViewMatrix,cameraWorldMatrix,length,max} from 'three/tsl'
const {cos,sin}=Math,cap=40
export function makeCarried(root,glow){
 const base=new T.PlaneGeometry(1,1),set=()=>new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage)
 const site=set(),last=set(),seen=new WeakMap()
 const here=attribute('site','vec4'),was=attribute('last','vec4'),disk=uv().mul(2).sub(1),r=disk.dot(disk)
 function layer(name,place,colour,options){
  const g=new T.InstancedBufferGeometry();g.index=base.index;Object.assign(g.attributes,base.attributes)
  g.setAttribute('site',site);g.setAttribute('last',last);g.instanceCount=0
  const mat=new T.MeshBasicNodeMaterial({name,transparent:true,depthWrite:false,fog:false,...options})
  mat.positionNode=Fn(()=>{positionPrevious.assign(place(was.xyz));return place(here.xyz)})()
  mat.outputNode=Fn(colour)()
  const m=new T.Mesh(g,mat);m.name=name;m.frustumCulled=false;m.visible=false;root.add(m);return m
 }
 const pool=layer('Lantern light',at=>at.add(vec3(p.x.mul(6.4),.035,p.y.mul(-6.4))),()=>{
  const d=r.mul(10.2),a=d.mul(d,.3).add(1,d).reciprocal().sub(.0072).mul(here.w)
  a.lessThan(.002).discard()
  return vec4(vec3(4,2,.65).mul(a),1)
 },{blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6})
 const shine=layer('Lantern shine',at=>{
  const centre=at.add(vec3(0,was.w,0)),eye=cameraViewMatrix.mul(vec4(centre,1))
  return centre.add(cameraWorldMatrix.mul(vec4(p.xy.mul(length(eye.xyz).mul(.012).add(1.05)),.22,0)).xyz)
 },()=>{
  const a=max(0,r.add(.04).reciprocal().mul(.04).sub(.0385)).mul(here.w)
  a.lessThan(.003).discard()
  return vec4(vec3(1,.57,.21).mul(a,2.1),1)
 },{blending:T.AdditiveBlending})
 pool.renderOrder=2;shine.renderOrder=6;let n=0
 return {
  start(){n=0},
  // Held low in the right hand, and never quite steady.
  add(q,t,glass){
   if(n>=cap)return
   const c=cos(q.a),s=sin(q.a),i=q.offset*7
   const x=glass?.x??q.x+c*.46*q.size-s*.06,z=glass?.z??q.z-s*.46*q.size-c*.06,y=glass?.y??q.y+.6
   const k=(.92+.08*sin(t*7.3+i)*sin(t*3.1+i*2))*Math.min(1,(q.since||0)+.4)
   let v=seen.get(q)
   if(!v){v=new T.Vector3(x,q.y,z);seen.set(q,v)}
   // The pool stays on the paving. Use the spare component for the glass above it.
   last.setXYZW(n,v.x,v.y,v.z,y-q.y);v.set(x,q.y,z)
   site.setXYZW(n++,x,q.y,z,k);glow?.(x,y,z,k*8)
  },
  done(){for(const m of [pool,shine]){m.visible=n>0;m.geometry.instanceCount=n}if(n)last.needsUpdate=site.needsUpdate=true},
  dispose(){for(const m of [pool,shine]){m.removeFromParent();m.geometry.dispose();m.material.dispose()}},
 }
}
