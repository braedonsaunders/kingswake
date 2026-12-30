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
 // The elbow trails the shoulder. Sweep the wrist forward, then
 // narrow the hand to a point. The outer feathers overlap in flight.
 const wing=[[.05,.038,-.121,.11,.029],[.135,.046,-.104,.147,.025],[.235,.064,-.093,.165,.023],[.33,.082,-.113,.141,.021],[.425,.092,-.162,.124,.018],[.49,.084,-.159,.122,.016],[.58,.061,-.106,.135,.013],[.66,.038,-.049,.156,.01],[.73,.022,.018,.169,.007],[.79,.012,.082,.187,.004],[.852,.002,.156,.195,.002],[.89,0,.204,.207,0]]
 for(const f of [-1,1])for(const up of [1,-1])for(let k=0;k<4;k++)band(b,'plain',wing.length-1,(i,e)=>{
  const [x,h,a,c,t]=wing[i],j=k+e,u=[0,.16,.48,.82,1][j]
  const colour=i>=10?pearl:i>=8||i===7&&j>1?coal:up<0||j===4?pearl:j===3?0x84919e:mantle
  const y=h+t*([0,.82,1,.48,0][j]*up+.31*sin(u*PI))-.017*u
  const slope=i<4?-.15:i<8?.23:.09
  return [[f*x,y,a+(c-a)*u],norm([f*slope*up,up,[-.8,-.23,.04,.23,.42][j]]),0,0,colour,up>0?1:.91]
 })
 // A scalloped fringe to the secondaries and separate tapered tips.
 for(const f of [-1,1])for(let i=1;i<9;i++)for(let j=0;j<2;j++){
  const [x,h,,c]=wing[i],[x1,h1,,c1]=wing[i+1],dark=i>=6
  const length=dark?.044+.011*(i-6):.029
  for(const up of [1,-1])band(b,'plain',2,(k,e)=>{
   const u=(j+.5+(e-.5)*[1.03,.97,.12][k])*.5,t=k*.5
   const y=h+(h1-h)*u-.016-.009*t*t
   return [[f*(x+(x1-x)*u+length*t*(dark?1:.28)),y,c+(c1-c)*u-.019+length*t],norm([f*.15*up,up,.18*up]),0,0,dark&&k<2?coal:pearl,j?.92:1]
  })
 }
 bird=b.batches.plain.geometry()
 bird.userData.shared=true
 return bird
}
export function flock(count,clock){
 const material=new T.MeshStandardMaterial({name:'Gull',vertexColors:true,roughness:.78})
 const now=uniform(clock.value),last=uniform(clock.value)
 material.kw={key:'gull',place:({position:p,normal})=>{
  const gull=float(instanceIndex).mul(12.9898).sin().mul(43758.5).fract().mul(6.283)
  const reach=p.x.abs().sub(.077).max(0),hand=reach.sub(.26).clamp(0,.2)
  // Spread the bend either side of the wrist. Rotate both sections
  // through the beat so the tips never stretch on the downstroke.
  const outer=reach.sub(.46).max(0).add(hand.mul(hand,2.5)),inner=reach.sub(outer)
  const flap=(time,n)=>{
   const beat=smoothstep(-.25,.45,time.mul(gull.sin().mul(.05).add(.42)).add(gull.mul(2.3)).sin())
   const phase=time.mul(gull.mul(3).sin().mul(1.6).add(12.5)).add(gull)
   const arm=phase.sin().mul(.57,beat).add(.08),fold=phase.cos().max(0).mul(beat)
   const tip=arm.add(mix(time.mul(2).add(gull).sin().mul(.04).sub(.13),phase.sub(1.1).sin().mul(.49).sub(.1),beat))
   const span=outer.mul(fold.mul(.25).oneMinus())
   if(n){
    const a=mix(arm,tip,hand.mul(5)).mul(p.x.sign(),smoothstep(0,.08,reach))
    n.assign(vec3(n.x.mul(a.cos()).sub(n.y.mul(a.sin())),n.y.mul(a.cos()).add(n.x.mul(a.sin())),n.z))
   }
   return p.add(vec3(p.x.sign().mul(inner.mul(arm.cos()).add(span.mul(tip.cos())).sub(reach)),inner.mul(arm.sin()).add(span.mul(tip.sin())).sub(phase.sin().mul(.022,beat)),outer.mul(fold,.46)))
  }
  positionPrevious.assign(flap(last))
  return flap(now,normal)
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
