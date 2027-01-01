import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {streetRandom} from '../shared/streets.js'
import {warmLayout} from './webgpu/warmLayout.js'
const {sin,cos,abs}=Math
let iron
// Four transverse plates. Each was beaten over the last, with a rolled
// lower edge and a pair of eyes for the chain that held the rider.
function forge(){
 if(iron)return iron
 const r=streetRandom(239)
 iron=[-1.05,-.55,.22,.61].map((z,i)=>{
  const b=new Mason(),h=[1.21,1.20,1.09,1.04][i]
  const p=(u,v,rise=0)=>{
   const a=u*([1.49,1.83,1.26,1.69][i]+.145*sin(6*u+i)-.24*(2*v-1)**4)
   const t=rise+.082*(1-v)+.047*cos(7*u+i)+.016*sin(51*u+14*v)+.013*sin(19*v-16*u+i)
   return [(1.03+t)*sin(a),2.08+(h+t)*cos(a)+.088*sin(4*u+i),z+v*[.6,.84,.52,.44][i]+.17*u*u+.033*sin(u*12+i)]
  }
  const line=(u,v,n=6)=>Array.from({length:n+1},(_,j)=>p(u,v+j*(.99-v)/n,.02))
  const rim=[]
  for(let j=0;j<=28;j++){
   const u=j/14-1,w=u+1/14
   rim.push(p(u,.015))
   if(j===28)break
   for(let k=0;k<4;k++){
    const v=k/4,d=v+.25
    if(i===2&&u>.035)continue
    b.face('plain',(r()<.16?0x342820:[0x44362e,0x443e38,0x302c27,0x433832][i]),p(u,v),p(u,d),p(w,d),p(w,v),.72+.27*r())
   }
   if(i===2&&u>.035)continue
   b.face('plain',0x291e1b,p(u,0,-.32),p(u,0),p(w,0),p(w,0,-.32))
   if(i>0&&sin(16*u+i)>-.54)for(let k=0;k<4;k++){
    const a=u+k/56,bite=r()*.064
    if(r()>.22)b.face('fire',r()>.76?0xc3631d:0x6e2309,p(a,-.024,-.093),p(a,-.025,-.093+bite),p(a+.016,-.025,-.058),p(a+.016,-.024,-.108))
   }
   if(i&&j%5!==0&&r()>.39){
    const line=[p(u,.06,.026),p(u+.029,.05,.028),p(w,.071,.019)]
    b.tube('fire',j%3?0xab3909:0xff8418,line,t=>.019*(.49+sin(t*3.14)),5)
   }
   if(j%3===1&&r()>.31)b.tube('gilt',0x988064,[p(u,.17),p(u,.17,.053)],t=>.053-.018*t,7)
  }
  b.tube(i===2?'oak':'gilt',i===2?0x4e2d20:0x604b3c,rim,.039,5)
  if(i===2){
   const leather=rim.slice(13).map(([x,y,z])=>[x-.045,y-.064,z+.14])
   b.tube('oak',0x4f3021,leather,.08,5)
   const [x,y,z]=leather.at(-1)
   b.tube('oak',0x492e23,[[x,y,z],[x+.088,y-.26,z+.12],[x+.06,y-.59,z+.15]],t=>.075-.039*t,5)
  }
  for(const s of [-1,1]){
   if(i===2&&s===1)continue
   for(const u of [.41,.91])b.tube('plain',0x605245,line(u*s,.07),.038,5)
   const [x,y,w]=p(s*.91,.45)
   const links=i===1?6:i===3?3:1
   for(let k=0;k<links;k++){
    const loop=[]
    for(let j=0;j<=10;j++){
     const a=.62832*j
     loop.push([x+s*(.025+.103*sin(a)*(k%2)),y-.229*k+.156*cos(a),w+.091*sin(a)*(1-k%2)+.046*k])
    }
    b.tube('gilt',0x664e3a,loop,.038,6)
   }
   // A broken row of teeth on the forward edge.
   if(i===0||i===3)for(const u of (s<0&&i===3?[.28]:[.14,.5])){
    b.tube('plain',0x4d4541,[p(u*s,.28),p(u*s,.15,.17),p(u*s,.02,.27+r()*.18)],t=>.134*(1-t*.94),5)
   }
  }
  const piece=b.finish(yard())
  piece.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
  return piece
 })
 return iron
}
export function prepareIron(root){
 for(const o of forge()[0].children){
  const m=o.clone()
  m.geometry=o.geometry.clone()
  warmLayout(root,m)
 }
}
export function siegeIron(bones){
 const jaw=new Mason(),nose=new Mason()
 for(const s of [-1,1]){
  const x=s*.148-.112,z=-2.129+s*.027
  jaw.tube('plain',0xc8ab77,[[x,2.28,z],[x+.035*s,2.204,z+.017],[x+.029*s,s<0?2.164:2.11,z+.085]],t=>.048*(1-(s<0?.58:.93)*t),8)
  for(let j=0;j<3;j++)nose.tube('plain',0x503328,[[x,2.39,z-.05*j],[x*.72,2.54-.025*j,z-.054*j],[-.097,2.628-j*.06,-2.1-.07*j]],t=>.009+.007*sin(t*3),6)
 }
 const tusks=jaw.finish(yard()),snarl=nose.finish(yard())
 for(const o of [tusks,snarl]){
  bones.head.add(o)
  o.position.copy(bones.hips.position).add(bones.chest.position).add(bones.neck.position).add(bones.head.position).negate()
 }
 const metal=yard().plain.clone(),coals=yard().fire.clone(),parts=forge().map((source,i)=>{
  const plate=source.clone()
  for(const o of plate.children)if(o.material===yard().fire)o.material=coals;else if(o.material===yard().plain)o.material=metal
  const hinge=i>1?bones.hips:bones.chest
  hinge.add(plate)
  plate.position.copy(bones.hips.position).negate()
  if(i<2)plate.position.sub(bones.chest.position)
  return plate
 })
 return {dispose(){metal.dispose();coals.dispose();for(const o of [tusks,snarl])for(const m of o.children)m.geometry.dispose()},update(t,d,want){
  tusks.visible=d<53
  snarl.visible=d<53&&!!want.wind
  metal.roughness=want.cooled?.2:.73
  metal.color.setScalar(want.cooled?.56:1)
  const heat=(want.heat??.25)*(1+.094*sin(13*t)+.073*cos(5*t))
  coals.color.copy(yard().fire.color).multiplyScalar(heat)
  parts.forEach((o,i)=>{o.visible=d<132&&i<4-(want.plates||0)})
 }}
}
