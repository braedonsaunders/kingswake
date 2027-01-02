// The room, the feet in it and the stair opening use the same local metres.
// +Z looks out through the door. Keep these queries independent of sheet loading.
const {sin,cos,abs,min,max}=Math
const types={shop:'store',workshop:'store',market:'store',hall:'chapel',row:'house',farm:'house',warehouse:'depot',bath:'bunkhouse'}
const publicRooms=new Set(['store','inn','smithy','chapel','school','bunkhouse','mill','stable','boathouse','barn'])
const plans=new WeakMap()
export function lotPlan(lot){
 let plan=plans.get(lot)
 if(plan)return plan
 const {w,d,floors}=lot,type=types[lot.kind]||lot.kind,h=3.3
 const enter=publicRooms.has(type)||type==='house'&&(lot.seed&3)<2
 const stairs=enter&&floors>1&&w>=8.2&&d>=7?{x:w/2-.8,z:0,w:1.05,d:4.2}:null
 const offset=stairs?-.675:0,room={w:w+2*offset,d,h}
 plan={type,w,d,h,a:lot.yaw,enter,door:1.6,lintel:2.35,stairs,room,offset,ramp:{w:2.1,d:min(1.4,max(0,lot.set))}}
 plans.set(lot,plan)
 return plan
}
export function lotWorld(lot,x,z){
 const c=cos(lot.yaw),s=sin(lot.yaw)
 return {x:lot.x+c*x+s*z,z:lot.z-s*x+c*z}
}
export function lotLocal(lot,x,z){
 const c=cos(lot.yaw),s=sin(lot.yaw),dx=x-lot.x,dz=z-lot.z
 return {x:c*dx-s*dz,z:s*dx+c*dz}
}
export function lotInside(lot,x,z){
 const p=lotLocal(lot,x,z)
 return abs(p.x)<lot.w/2&&abs(p.z)<lot.d/2
}
// A missing laser sheet may be replaced underneath a standing house.
// Re-evaluate against the source heights on each rebuild.
export function lotBase(chart,lot){
 const t=chart.source||chart,X=lot.w/2-.2,Z=lot.d/2-.2
 let y=t.height(lot.x,lot.z)
 for(const i of [-X,X])for(const j of [-Z,Z]){
  const p=lotWorld(lot,i,j)
  y=max(y,t.height(p.x,p.z))
 }
 return y+.12
}

// Same work surfaces as furnishRoom and placesIn. At the anvil the smith
// faces the back wall, so the signed reach points into the room.
export function lotCounter(lot){
 const {type,room,offset:x}=lotPlan(lot),{w,d}=room,Z=d/2-.42
 if(type==='store')return {x,z:-Z*.28,w:min(w*.62,4.4),d:.8,reach:.76}
 if(type==='inn')return {x:x-(w/2-.42)*.35,z:-Z+1.29,w:w*.42,d:.82,reach:.82}
 if(type==='smithy')return {x:x+.3,z:-Z+1.28,w:1.04,d:.57,reach:-.72}
 return null
}

export const stairGap=plan=>({z:min(plan.d/2-.81,max(2.87,plan.d*.4)),w:1.3})
