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
 iron=[-1.04,-.48,.09,.66].map((z,i)=>{
  const b=new Mason(),h=[1.21,1.20,1.09,1.04][i]
  const p=(u,v,rise=0)=>{
   const a=u*(1.74+.15*sin(i*4)-.24*(2*v-1)**4)
   const t=rise+.073*(1-v)+.045*cos(7*u+i)
   return [(1.03+t)*sin(a),2.08+(h+t)*cos(a)+.088*sin(4*u+i),z+v*.57+.17*u*u+.033*sin(u*12+i)]
  }
  const line=(u,v,n=6)=>Array.from({length:n+1},(_,j)=>p(u,v+j*(.99-v)/n,.02))
  const rim=[]
  for(let j=0;j<=28;j++){
   const u=j/14-1,w=u+1/14
   rim.push(p(u,.015))
   if(j===28)break
   for(let k=0;k<4;k++){
    const v=k/4,d=v+.25
    b.face('plain',[0x514942,0x423f3d,0x443f3c,0x4e4741][i],p(u,v),p(u,d),p(w,d),p(w,v),.72+.27*r())
   }
   b.face('plain',0x291e1b,p(u,0,-.32),p(u,0),p(w,0),p(w,0,-.32))
   for(let k=0;k<4;k++){
    const a=u+k/56,bite=r()*.064
    if(r()>.22)b.face('fire',r()>.76?0xc3631d:0x6e2309,p(a,-.024,-.093),p(a,-.025,-.093+bite),p(a+.016,-.025,-.058),p(a+.016,-.024,-.108))
   }
   if(j%2&&r()>.34){
    const nick=u+.058*r()
    b.tube('fire',0x691c07,[p(u,.181,.013),p(nick,.25,.016),p(u+.016,.39,.012),p(u+.046,.44+r()*.38,.009)],t=>.011*(1-t*.84),4)
   }
   if(j%3===1)b.tube('gilt',0x988064,[p(u,.17),p(u,.17,.053)],t=>.053-.018*t,7)
  }
  b.tube('gilt',0x765746,rim,.034,5)
  for(const s of [-1,1]){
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
   if(i===0||i===3)for(const u of [.14,.5]){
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
 const coals=yard().fire.clone(),parts=forge().map((source,i)=>{
  const plate=source.clone()
  for(const o of plate.children)if(o.material===yard().fire)o.material=coals
  const hinge=i>1?bones.hips:bones.chest
  hinge.add(plate)
  plate.position.copy(bones.hips.position).negate()
  if(i<2)plate.position.sub(bones.chest.position)
  return plate
 })
 return {dispose:()=>coals.dispose(),update(t,d,want){
  const heat=(want.heat??.25)*(1+.094*sin(13*t)+.073*cos(5*t))
  coals.color.copy(yard().fire.color).multiplyScalar(heat)
  parts.forEach((o,i)=>{o.visible=d<132&&i<4-(want.plates||0)})
 }}
}
