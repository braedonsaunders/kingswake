// Each half of the boom swings on its own chain. The flags and the
// boat hook use the same end of the same log on both sides of the wire.
const {min,max,cos,sin,hypot}=Math
export const hazards={
 net:{id:'net',ttl:150,nightOnly:true,reach:8,shipReach:32,ask:'Cut the loose net',warn:'Trap net! Slow down or go outside the lamps.'},
 wagon:{id:'wagon',ttl:170,reach:7,shipReach:28,stormSafe:true,ask:'Take the axle line',warn:'Three knocks! Someone’s under that wagon. Slow down to save the mail.'},
 boom:{id:'boom',ttl:200,reach:8,shipReach:26,stormSafe:true,ask:'Hook the flagged end',warn:'Loose timber! Slow down or go round the flags.'}
}
export function boomArm(m,side,t){
 const caught=m.held===side?m.holdAt:m.state==='safe'?m.actAt:null
 const age=(caught??t)-m.t0
 const swing=.41*sin(age*.26+m.seed+side)+.15*side
 const yaw=m.yaw+swing*side
 const dx=side*cos(yaw),dz=side*sin(yaw)
 return {x:m.x0+dx*25,z:m.z0+dz*25,dx,dz,yaw,side}
}
export function hazardPoint(m,pos,t){
 if(m.kind!=='boom')return {x:m.x0,z:m.z0}
 if(m.held)return boomArm(m,-m.held,t)
 const a=boomArm(m,-1,t),b=boomArm(m,1,t)
 return hypot(pos.x-a.x,pos.z-a.z)<hypot(pos.x-b.x,pos.z-b.z)?a:b
}
export function hazardPrompt(m,t){
 if(m.state==='safe')return ''
 if(m.kind==='wagon'&&m.state==='lifting')return t>=m.lift+3.2?'Lift the canvas and pull them out':''
 if(m.held)return 'Secure the other end'
 return hazards[m.kind].ask
}
export function canHelp(m,pos,t,ship){
 if(t<m.t0||m.t0+m.ttl-t<4||!hazardPrompt(m,t))return false
 const def=hazards[m.kind],at=hazardPoint(m,pos,t)
 if(m.kind==='boom'&&((pos.x-m.x0)*at.dx+(pos.z-m.z0)*at.dz)<4)return false
 return hypot(pos.x-at.x,pos.z-at.z)<=(ship?def.shipReach:def.reach)
}
export function meetsTimber(m,s,h,t){
 const x=s.x-m.x0,z=s.z-m.z0
 if(x*x+z*z>55*55)return false
 for(const side of [-1,1]){
  if(m.held===side)continue
  const {dx,dz}=boomArm(m,side,t)
  for(const k of [0,.22,.44]){
   const u=x+sin(s.yaw)*h.L*k,v=z-cos(s.yaw)*h.L*k
   const d=min(26,max(0,u*dx+v*dz))
   if(hypot(u-d*dx,v-d*dz)<h.B*.46+1.35)return true
  }
 }
 return false
}

// The short line joins two lights 32 metres apart across the course.
export const netYaw=(m,t)=>m.yaw+.16*sin((t-m.t0)*.27+m.seed)
export function crossesNet(m,s,h,t){
 const x=s.x-m.x0,z=s.z-m.z0
 if(x*x+z*z>52*52)return false
 const u=x+sin(s.yaw)*h.L*.43,v=z-cos(s.yaw)*h.L*.43
 const yaw=netYaw(m,t),c=cos(yaw),a=sin(yaw)
 return Math.abs(u*c+v*a)<16+h.B*.4&&Math.abs(v*c-u*a)<h.B*.5+1.4
}
