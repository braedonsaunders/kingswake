import * as T from 'three'
import {clamp} from '../shared/angling.js'
import {seeded} from '../shared/rules.js'
const v=(...a)=>new T.Vector3(...a)
const {sin,cos,PI}=Math
const up=v(0,1,0),tau=2*PI
const dark=0x291514,oak=0x8f431e,brass=0xbb7835,gold=0xffcc72,iron=0x292e30
const group=parent=>{const a=new T.Group();parent.add(a);return a}
// Texture in handle space, so neighbouring seams and knuckles share the
// same grain scale. A smaller fibre pattern breaks up the uninterrupted cane.
function surface(){
 const d=new Uint8Array(256*256*4),rng=seeded(867)
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const k=(i+j*256)*4
  const u=tau*i/256,v=tau*j/256
  const pores=sin(u*43+2*sin(v*17))*sin(v*51+sin(u*21))
  const grain=sin(18*u+1.5*sin(3*v)+sin(7*u+2*v))
  const f=183+rng()*43+15*pores+17*grain+10*sin(5*u+cos(4*v))
  d[k]=d[k+1]=d[k+2]=f;d[k+3]=255
 }
 const map=new T.DataTexture(d,256,256)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=map.needsUpdate=true
 map.minFilter=T.LinearMipmapLinearFilter
 map.magFilter=T.LinearFilter
 return map
}
const leather=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,bumpScale:.00036})
const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.48,roughness:.34})
// Bake ferrules, bindings, padded fingers and rivets once per moving part.
function workshop(parent){
 const batches=new Map()
 function add(geo,color,position,orientation,mat=leather){
  if(!batches.has(mat))batches.set(mat,{p:[],c:[],n:[],i:[],uv:[]})
  const {p,c,n,i,uv}=batches.get(mat),base=p.length/3
  if(orientation)geo.applyQuaternion(orientation)
  geo.translate(...position)
  const {position:pos,normal}=geo.attributes,tint=new T.Color(color)
  for(let j=0;j<pos.count;j++){
   p.push(pos.getX(j),pos.getY(j),pos.getZ(j))
   uv.push(6*pos.getX(j)+3*pos.getZ(j),6*pos.getY(j)+1.3*pos.getZ(j))
   n.push(normal.getX(j),normal.getY(j),normal.getZ(j))
   c.push(tint.r,tint.g,tint.b)
  }
  for(const id of geo.index.array)i.push(base+id)
  geo.dispose()
 }
 function spindle(a,b,r,s,color,mat){
  const d=v(...b).sub(v(...a))
  add(new T.CylinderGeometry(s,r,d.length(),18),color,v(...a).lerp(v(...b),.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()),mat)
 }
 function ring(p,r,w,c,axis='y'){
  const geo=new T.TorusGeometry(r,w,7,32)
  if(axis==='y')geo.rotateX(PI/2)
  if(axis==='x')geo.rotateY(PI/2)
  add(geo,c,p,null,metal)
 }
 function oval(a,b,rx,rz,c,mat){
  const d=v(...b).sub(v(...a))
  add(new T.SphereGeometry(1,14,10).scale(rx,d.length()/2,rz),c,v(...a).lerp(v(...b),.5),new T.Quaternion().setFromUnitVectors(up,d.normalize()),mat)
 }
 function finish(){
  for(const [mat,b] of batches){
   const geo=new T.BufferGeometry()
   geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
   for(const [k,arr] of [['position',b.p],['normal',b.n],['color',b.c]])geo.setAttribute(k,new T.Float32BufferAttribute(arr,3))
   geo.setIndex(b.i);parent.add(new T.Mesh(geo,mat))
  }
 }
 return {spindle,ring,oval,finish}
}
function grip(parent,level){
 const {spindle,ring,oval,finish}=workshop(parent)
 const rod=[0xa96634,0xbb6531,0xcc8231,0x246462][level]
 spindle([0,-.31,0],[0,.19,0],.021,.016,oak)
 for(let i=0;i<29;i++){
  const y=.188-.016*i
  const r=.019+.002*sin(i*.32)
  spindle([0,y-.0154,0],[0,y,0],r,r,i%4===1?0xb57542:0xc98a51)
 }
 for(const y of [-.235,-.14,-.103,.057,.123,.182]){
  spindle([0,y-.011,0],[0,y+.009,0],.0218,.0218,iron,metal)
  for(const k of [-.01,.01])ring([0,y+k,0],.021,.0017,gold)
 }
 spindle([0,.182,0],[0,.42,0],.014,.011,rod)
 for(const y of [.196,.227,.358,.388]){
  spindle([0,y,0],[0,y+.016,0],.014,.014,level===3?0x193e3d:dark)
  for(let i=0;i<4;i++)ring([0,y+.004*i,0],.014,.0013,i%3===0?gold:brass)
 }
 spindle([0,.105,0],[-.036,.104,-.087],.008,.012,brass,metal)
 finish()
}
function buildReel(parent,level){
 const body=group(parent)
 body.position.set(-.044,.107,-.087);body.rotation.y=.47
 const drum=group(body),handle=group(drum),kit=workshop(body),rotor=workshop(drum),knob=workshop(handle)
 const size=.068,patina=[0x813d22,0x8b591e,0x25393b,0x174944][level]
 kit.spindle([-.033,0,0],[.027,0,0],.043,.043,0xc69b60)
 for(let i=0;i<18;i++)kit.ring([-.021+i*.0023,0,0],.0429,.0012,i%3?0xc8b57c:gold,'x')
 for(const x of [-.027,.025]){
  kit.spindle([x,0,0],[x+.005,0,0],size,size,patina,metal)
  kit.ring([x,0,0],size,.0036,brass,'x')
  kit.ring([x-.003,0,0],size-.004,.0014,gold,'x')
 }
 for(let i=0;i<10;i++){
  const a=i*tau/10,y=cos(a)*.046,z=sin(a)*.046
  rotor.spindle([-.027,y,z],[-.031,y,z],.009,.01,iron,metal)
  rotor.ring([-.032,y,z],.009,.0014,brass,'x')
  rotor.spindle([-.035,y*.63,z*.63],[-.035,y*1.32,z*1.32],.002,.0014,gold,metal)
 }
 rotor.spindle([-.033,0,0],[-.038,0,0],.029,.029,iron,metal)
 rotor.ring([-.039,0,0],.027,.002,gold,'x')
 rotor.spindle([-.038,0,0],[-.049,0,0],.016,.012,brass,metal)
 rotor.spindle([-.047,-.021,0],[-.047,.053,0],.009,.006,gold,metal)
 rotor.spindle([-.05,.053,0],[-.107,.053,0],.005,.005,brass,metal)
 handle.position.set(-.08,.053,0)
 knob.oval([-.031,0,0],[.028,0,0],.011,.011,dark)
 knob.ring([-.018,0,0],.008,.0016,gold,'x')
 kit.finish();rotor.finish();knob.finish()
 return {drum,handle}
}
// The same two gauntlets that swing the axe, one round the cork and one on the
// reel. They are made ten times life size and stand on a floor a tenth of it.
function gauntlets(scene,arm){
 const small=group(scene);small.scale.setScalar(.1)
 const both=[1,-1].map(e=>{
  const a=arm('grip'),fist=group(small),cock=a.hand.userData.yaw
  a.hand.scale.x=e;a.hand.rotation.y=e*cock;fist.add(a.hand);small.add(a.sleeve)
  return {e,a,fist,heel:a.heel.clone().applyAxisAngle(up,cock).multiply(v(e,1,1))}
 }),heel=v(),in_=v(),back=v(),over=v(),frame=new T.Matrix4()
 function put({e,a,fist,heel:h},x,y,z,wearer){heel.copy(h).applyQuaternion(fist.quaternion).add(fist.position);a.reach(a.sleeve,heel,x,y,z,fist.quaternion,e,1.15);a.dress?.(wearer)}
 return {
  // Round the haft of the rod, whichever way it points.
  hold(angle,wearer){const r=both[0];r.fist.position.copy(angle.position).multiplyScalar(10);r.fist.quaternion.copy(angle.quaternion);r.fist.translateY(-.3);put(r,r.fist.position.x+2.1,-5.6,-.7,wearer)},
  // On the knob of the reel, going round with it.
  wind(at,axis,wearer){const l=both[1];in_.copy(axis);back.set(-.35,-.75,1);back.addScaledVector(in_,-back.dot(in_)).normalize();over.crossVectors(in_,back);l.fist.quaternion.setFromRotationMatrix(frame.makeBasis(over,in_,back));l.fist.position.copy(at).multiplyScalar(10);put(l,l.fist.position.x-2.3,-7.2,-2.6,wearer)},
  show(l){both[1].fist.visible=both[1].a.sleeve.visible=l}
 }
}
export function cord(parent,count,color){
 const pos=new T.BufferAttribute(new Float32Array((count+1)*3),3)
 const geo=new T.BufferGeometry().setAttribute('position',pos)
 const obj=new T.Line(geo,new T.LineBasicMaterial({color,transparent:true,opacity:.87,toneMapped:false}))
 obj.frustumCulled=false;parent.add(obj)
 return {obj,at(i,p){pos.setXYZ(i,p.x,p.y,p.z)},finish(){pos.needsUpdate=true},
  stretch(a,b,sag,wind=0){
   for(let i=0;i<=count;i++){
    const k=i/count,h=4*k*(1-k)
    pos.setXYZ(i,a.x+(b.x-a.x)*k+h*wind,a.y+(b.y-a.y)*k-h*sag,a.z+(b.z-a.z)*k)
   }
   pos.needsUpdate=true
  }}
}
function newRod(scene,level,own){
 const angle=group(scene)
 const base=group(angle)
 grip(base,level)
 const {drum,handle}=buildReel(base,level)
 const spine=group(base),parts=[]
 spine.position.y=.405
 const length=.139,count=12
 let last=spine
 const cane=[0xb57032,0x8a3821,0xe4a735,0x237873][level]
 const thread=cord(base,7,0xffebbe)
 thread.at(0,v(-.053,.131,-.051))
 for(let i=0;i<count;i++){
  const joint=group(last),{spindle,ring,finish}=workshop(joint)
  if(i)joint.position.y=length
  parts.push(joint)
  const r=.011-.007*i/count,end=r-.007/count
  spindle([0,0,0],[0,length+.002,0],r,end,cane)
  if(i%2||i===0){
   spindle([0,length-.024,0],[0,length,0],r+.001,r+.001,dark)
   ring([0,length-.02,0],r+.001,.0016,gold)
   ring([0,length-.004,0],r+.001,.0015,brass)
   const R=.017-i*.0009
   const point=v(-R*.7,length,-R*1.26)
   spindle([0,length-.014,0],point,.0019,.0014,gold,metal)
   ring(point,R,.0021,gold)
   joint.userData.eye=point
  }
  finish()
  last=joint
 }
 const leader=cord(scene,32,0xf7ead0),tip=v(),end=v(),tow=v(),knob=v(),axis=v()
 let bend=0,lift=0,net=0,cast=0,rotation=0
 function update(m,t,dt,aspect,projected,wearer){
  const f=m.f,playing=m.phase==='fight',landing=m.phase==='net'
  const age=(m.now-m.transition)*.001
  const tension=playing?f.tension:landing?.65:0
  const release=m.cast>0?(m.now-m.cast)/1000:99
  cast=T.MathUtils.damp(cast,m.phase==='wind'?1:0,16,dt)
  lift=T.MathUtils.damp(lift,playing?1:0,9,dt)
  net=T.MathUtils.damp(net,landing?1:0,8,dt)
  bend=T.MathUtils.damp(bend,tension,11,dt)
  const flick=release<.58?sin(10.83*release)*Math.exp(-release*4):0
  const strike=playing?Math.exp(-age*6):0
  const shake=sin(t*26)*bend*(f?.run?1:.16)
  const breath=sin(t*1.86)
  const tug=f?.tug==null?0:sin(PI*clamp((m.time-f.tug)/.46))
  const wind=cast*.17+strike*.35-.46*flick+tug*.124
  angle.position.set(.128*aspect+.023*m.tilt+.017*cast,
    -.142+.003*breath+.012*lift+.002*shake+.016*net,-.506+.027*cast-.04*flick)
  angle.rotation.set(-1.215+wind+lift*.14+net*.19+.009*breath+.006*shake,
   -.072-m.tilt*.245-.016*cos(t*1.38)+net*.13+cast*.08,-.18+.21*m.tilt+.04*sin(t*1.34),'YXZ')
  rotation+=(playing&&f.payout?-4*f.payout:playing&&m.held?10:m.phase==='flight'?-14:0)*dt
  drum.rotation.x=rotation
  let j=1
  for(let i=0;i<count;i++){
   const u=(i+1)/count
   parts[i].rotation.x=(-.014-.66*bend*1.5*u+.64*flick*u+.055*shake*u)/count
   parts[i].rotation.z=(.28*m.tilt*bend-.045*sin(t*4)*u)/count
   parts[i].updateMatrix()
   const eye=parts[i].userData.eye
   if(!eye)continue
   tip.copy(eye)
   for(let k=i;k>=0;k--)tip.applyMatrix4(parts[k].matrix)
   tip.y+=.405
   thread.at(j++,tip)
  }
  thread.finish()
  angle.updateMatrixWorld(true)
  // The hands may have been set down in front of an eye far out on the lake.
  scene.worldToLocal(handle.getWorldPosition(knob))
  own.hold(angle,wearer);own.show(playing||landing)
  knob.y-=.29*(1-Math.max(lift,net));own.wind(knob,axis.set(1,0,0).applyQuaternion(drum.parent.quaternion).applyQuaternion(angle.quaternion),wearer)
  scene.worldToLocal(tip.applyMatrix4(base.matrixWorld))
  const free=!projected||!Number.isFinite(projected.x+projected.y)||['ready','wind','lost'].includes(m.phase)
  if(free)end.set(tip.x+.042*sin(t*2),tip.y-.47,tip.z+.08)
  else{
   // Match the world-space float through the independent viewmodel lens.
   // Bound the distance so a float passing the eye never clips this pass.
   const d=clamp(m.range||5,2.4,14)
   tow.set(projected.x,projected.y,.5).unproject(camera)
   end.copy(tow).multiplyScalar(-d/tow.z)
  }
  leader.stretch(tip,end,free?.018:playing?.036*(1-bend)+.27*clamp(1-bend/.26):.14,.03*sin(t*1.7))
  lure.visible=free
  lure.position.copy(end)
  lure.rotation.z=.23*sin(t*2)
 }
 const lure=group(scene),tackle=workshop(lure)
 tackle.ring([0,-.022,0],.011,.0018,brass,'z')
 tackle.oval([0,.013,0],[0,-.022,0],.008,.007,0xca331b)
 tackle.finish()
 const camera=new T.PerspectiveCamera(52,1,.01,20)
 return {angle,lure,leader,camera,update}
}
export function makeRod(arm){
 leather.map=leather.bumpMap=surface()
 const scene=new T.Scene()
 const rods=new Map(),own=gauntlets(scene,arm)
 return (m,g,dt,projected)=>{
  const aspect=innerWidth/innerHeight
  if(!rods.has(m.level))rods.set(m.level,newRod(scene,m.level,own))
  for(const [level,r] of rods){
   r.angle.visible=r.lure.visible=r.leader.obj.visible=level===m.level
  }
  const rod=rods.get(m.level),{camera}=rod
  if(camera.aspect!==aspect){camera.aspect=aspect;camera.updateProjectionMatrix()}
  rod.update(m,g.clock,dt,aspect,projected,g.p)
  return {scene,camera,unit:1}
 }
}
