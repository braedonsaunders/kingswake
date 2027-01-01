import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
const {min,sin,cos,PI}=Math

// Pass wire right through both faces of the old sail. The last two
// stitches pull away where the joint flexes.
let seam
function darn(){
 if(seam)return seam.clone()
 const b=new Mason()
 for(const a of [3.63,4.97])for(let j=0;j<14;j++){
  const z=-.818+j*.109,x=a+.27*z,y=1.68+.151*cos((z-.26)*2)
  const path=[[x-.07,y,z],[x-.069,y+.082,z],[x+.06,y+.081,z+.06],[x+.068,y,z+.06],[x+.05,y-.088,z+.061],[x-.07,y-.085,z+.018]]
  b.tube('gilt',j%3?0x65442b:0x937447,path.map(([u,v,w])=>[2.67-u,v-1.71,1.22-w]),.012,5)
 }
 seam=b.finish(yard())
 seam.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return seam.clone()
}
// Narrow the upper rim under the shallow bone above each eye.
let eyes
function stare(){
 if(eyes)return eyes.clone()
 const m=new Mason()
 for(const s of [-1,1]){
  function at(i,k){
   const a=i*PI/16,u=cos(a)*.086*k,h=sin(a)*.08*k
   const r=.071-.027*k*k
   return [s*(.328+.76*u+.65*r),.14+h-.21*u-.32*Math.max(0,h),-.524+.65*u-.76*r]
  }
  for(let i=0;i<32;i++)for(let j=0;j<7;j++){
   const r=j/7,t=(j+1)/7
   const tint=j<3?0x130f0c:j===6?0x271911:[0xaa7027,0x96611e,0xa26317,0xd1962d][(i*7+j)%4]
   const face=[at(i,r),at(i,t),at(i+1,t),at(i+1,r)]
   m.face('plain',tint,...(s>0?face.reverse():face))
  }
  m.tube('plain',0x33211b,Array.from({length:17},(_,i)=>at(i,1)),.013,7)
  m.tube('plain',0xfff6dc,[at(6,.36),at(7,.3)],.006,7)
 }
 eyes=m.finish(yard())
 eyes.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return eyes.clone()
}
export function cragPose(mesh,b,skin){
 const gaze=stare()
 b.head.add(gaze)
 const wire=darn()
 b.wrist1.add(wire)
 mesh.boundingSphere.radius=8
 let flap=0,step=0,flight
 return (t,dt,speed=0,w={},d=0)=>{
  gaze.visible=d<32
  wire.visible=d<52
  mesh.geometry=skin.levels[d<44?0:d<168?1:2]
  mesh.visible=skin.ready
  const air=w.air?1:0,snap=w.swing||0,load=w.wind||0,fall=w.fall||0
  flight=flight==null?air:flight+(air-flight)*min(1,dt*5)
  step+=dt*speed*2.14
  flap+=dt*(w.dive?1.24:3.83)
  const f=flight*(1-fall),walk=min(1,speed*.55)*(1-f),breath=sin(t*1.77)
  b.hips.position.y=1.46+.028*breath+.089*f*sin(flap-.48)+.048*walk*cos(2*step)-fall*.81
  b.hips.rotation.set(.08*load-.37*snap+.13*f,.07*walk*sin(step),fall*1.16)
  b.neck.rotation.set(.14*breath+.21*load-.38*f-.43*snap,(w.look||0)*.54,.068*sin(t*.89))
  b.head.rotation.set(-.105*breath-.11*load+.16*f+.062*sin(t*1.17),.115*sin(t*.79),.084*sin(t*1.76))
  b.jaw.rotation.x=-.04-.33*load-.54*snap
  for(let i=0;i<3;i++)b['tail'+i].rotation.y=.11*sin(t*1.6-.51*i)
  for(const s of [-1,1]){
   const stride=walk*s*sin(step),sweep=(w.move==='sweep'?snap:0)
   const wing=b['wing'+s],wrist=b['wrist'+s],tip=b['tip'+s]
   const beat=w.dive?.12:.51*sin(flap)
   wing.rotation.set(0,.24*s*stride,s*((.787+.04*breath-.12*stride-.51*load)*(1-f)+f*beat-.7*sweep))
   wrist.rotation.set(0,s*(.85*(1-f)-.74*sweep),s*(-1.18*(1-f)+.31*sin(flap-.82)*f))
   tip.rotation.z=s*(.21*sin(flap-1.3)*f-.19*(1-f))
   b['leg'+s].rotation.x=-.73*f+.49*stride
   b['foot'+s].rotation.x=.43*f-.32*stride
  }
 }
}
