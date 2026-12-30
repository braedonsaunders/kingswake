import {followActor} from './webgpu/livingBatches.js'
import {instanceIndex,float,positionPrevious,uniform,smoothstep,mix,vec3} from 'three/tsl'
import * as T from 'three'
import {band,norm} from './timbers.js'
import {Mason} from './portsMason.js'

// Ring-billed gulls. One modelled bird, drawn many times, whose wings bend at
// the wrist and elbow in the vertex shader. They beat in bursts and then glide.
const {sin,cos,PI,max,min}=Math
let bird
function shape(){
 if(bird)return bird
 const b=new Mason(),pearl=0xf7f3ea,mantle=0x9fabb5,coal=0x1d2127,n=10
 // Bill to rump along z: distance, height, half width, half depth.
 const rows=[[-.335,.05,.006,.008],[-.322,.052,.026,.03],[-.29,.058,.043,.046],[-.25,.056,.046,.048],[-.205,.036,.042,.045],[-.15,.012,.06,.06],[-.07,0,.084,.078],[.03,-.004,.085,.076],[.13,.006,.062,.052],[.21,.02,.036,.028],[.27,.03,.016,.012]]
 for(let j=1;j<rows.length;j++)band(b,'plain',n,(i,e)=>{
  const [z,h,w,d]=rows[j-1+e],a=i/n*2*PI,s=sin(a),c=cos(a),[z0,,w0]=rows[max(0,j-2+e)],[z1,,w1]=rows[min(rows.length-1,j+e)]
  return [[w*s,h+d*c,z],norm([s*d,c*w,-(w1-w0)/(z1-z0)*.05]),0,0,c>.3&&z>-.17?mantle:pearl,c<-.4?.86:1]
 })
 for(const f of [-1,1]){
  // Bill in two halves with its dark ring, and an eye.
  b.face('plain',0xe0a32a,[f*.012,.056,-.325],[0,.064,-.335],[0,.05,-.392],[f*.005,.048,-.38])
  b.face('plain',0xd79a24,[0,.04,-.33],[f*.012,.056,-.325],[f*.005,.048,-.38],[0,.043,-.385])
  b.face('plain',coal,[f*.0095,.053,-.352],[0,.06,-.355],[0,.055,-.366],[f*.008,.05,-.364])
  b.face('plain',0x101014,[f*.0405,.066,-.288],[f*.0425,.072,-.281],[f*.041,.076,-.288],[f*.039,.071,-.295])
  // Tail, a shallow fan.
  for(let k=0;k<3;k++){const p=k/3*.13,q=(k+1)/3*.13;for(const up of [1,-1]){const v=[[f*p*.35,.03,.2],[f*q*.35,.03,.2],[f*q,.032-.02*q,.41-.35*q*q*3],[f*p,.032-.02*p,.41-.35*p*p*3]];b.face('plain',pearl,...((up>0)===(f>0)?[v[0],v[3],v[2],v[1]]:v),up>0?1:.8)}}
 }
 // Wings: span, height, leading edge, trailing edge and thickness.
 const wing=[[.05,.045,-.13,.12,.02],[.17,.07,-.15,.13,.018],[.32,.095,-.155,.125,.014],[.46,.105,-.13,.125,.011],[.58,.1,-.085,.13,.008],[.7,.085,-.03,.145,.006],[.8,.068,.03,.165,.004]]
 for(const f of [-1,1])for(const up of [1,-1])for(let k=0;k<3;k++)band(b,'plain',wing.length-1,(i,e)=>{
  const [x,h,a,c,t]=wing[i],u=[0,.18,.62,1][k+e],edge=u===0||u===1?0:t
  const colour=up>0?(u===1?pearl:i>5||i>4&&u<.5?coal:mantle):i>5?0x3a3e46:pearl
  return [[f*x,h+up*edge*(1-u*.5)-.012*u,a+(c-a)*u],norm([-f*.12,up,u===0?-.8:.15]),0,0,colour,up>0?1:.84]
 })
 // Five loose primaries at each wing tip.
 for(const f of [-1,1])for(let q=0;q<5;q++){
  const u=q/4,z=.03+.13*u,x=.79-.01*q,l=.25-.045*q,a=.62+.2*u,w=.017
  const p=[[x,.066,z-w],[x,.066,z+w],[x+l*cos(a)*.97,.05,z+l*sin(a)*.9+w*.6],[x+l*cos(a),.048,z+l*sin(a)*.9-w*.2]].map(([X,Y,Z])=>[f*X,Y,Z])
  for(const up of [1,-1])b.face('plain',up>0?coal:0x34383f,...((up>0)===(f>0)?p:[p[3],p[2],p[1],p[0]]))
 }
 bird=b.batches.plain.geometry()
 bird.userData.shared=true
 return bird
}
export function flock(count,clock){
 const material=new T.MeshStandardMaterial({name:'Gull',vertexColors:true,roughness:.78})
 const now=uniform(clock.value),last=uniform(clock.value)
 material.kw={key:'gull',place:({position:p})=>{
  const gull=float(instanceIndex).mul(12.9898).sin().mul(43758.5).fract().mul(6.283)
  const reach=p.x.abs().sub(.05).max(0),hand=p.x.abs().sub(.46).max(0)
  const flap=time=>{
   const beat=smoothstep(-.25,.45,time.mul(gull.sin().mul(.05).add(.42)).add(gull.mul(2.3)).sin())
   const phase=time.mul(gull.mul(3).sin().mul(1.6).add(12.5)).add(gull)
   // The wrist lags the shoulder, and the hand folds in on the way up.
   const arm=phase.sin().mul(.58,beat).add(.12),tip=mix(time.mul(2).add(gull).sin().mul(.03).sub(.16),phase.sub(1.05).sin().mul(.75).sub(.1),beat)
   const fold=hand.mul(beat,phase.cos().max(0)),dip=p.x.abs().lessThan(.09).and(p.z.lessThan(.42)).select(beat.mul(.028,phase.sin()),0)
   return p.add(vec3(p.x.sign().negate().mul(reach.mul(arm,arm,.42).add(fold.mul(.3))),reach.mul(arm).add(hand.mul(tip)).sub(dip),fold.mul(.35)))
  }
  positionPrevious.assign(flap(last))
  return flap(now)
 }}
 const mesh=new T.InstancedMesh(shape(),material,count)
 followActor(mesh,6,{clock:now})
 mesh.name='Ring-billed gulls'
 mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 const p=new T.Object3D()
 return {
  mesh,
  // Heading is where the bill points, bank the lean into a turn.
  place(i,x,y,z,heading,climb,bank,size=1){
   p.position.set(x,y,z);p.rotation.set(climb,heading,bank,'YXZ');p.scale.setScalar(size);p.updateMatrix()
   mesh.setMatrixAt(i,p.matrix)
  },
  done(){last.value=now.value;now.value=clock.value;mesh.instanceMatrix.needsUpdate=true},
  dispose(){mesh.removeFromParent();material.dispose();mesh.dispose()}
 }
}
