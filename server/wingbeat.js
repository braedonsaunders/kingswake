import {reserveAt} from '../shared/reserves.js'

const {sin,cos,atan2,abs,hypot,min,max}=Math
const clamp=(x,d)=>max(-d,min(d,x))

// Fighters face local -Z. Positions, altitude, bank and the change of stroke
// all advance on the same tenth of a second as a running opponent.
export function fly(e,goal,mode,atlas,now){
 const f=e.flight??={since:now,speed:0,vy:0,bank:0,spread:0,stroke:0}
 const age=now-f.since,run=age<.6&&!f.drop,launch=age<1.65
 const circle=mode==='circle',land=mode==='land',stoop=mode==='stoop'
 const dx=goal.x-e.x,dz=goal.z-e.z,r=hypot(dx,dz),height=goal.y-e.y
 const radial=atan2(-dx,-dz)
 const yaw=radial+(circle?atan2(goal.radius*1.6,r-goal.radius):0)
 const delta=atan2(sin(yaw-e.angle),cos(yaw-e.angle))
 const turn=clamp(delta,run?.08:land||stoop?.4:.19)
 e.angle+=turn
 f.bank+=.28*(clamp(-turn*3.6,.83)-f.bank)
 const speed=run?5:land?min(13,r*1.55):stoop?(e.wyvern?37:26):launch?10:circle?(e.wyvern?21:14):18
 f.speed=max(0,f.speed+clamp(speed-f.speed,land?2.1:1.4))
 const step=min(f.speed*.1,circle?Infinity:r)
 const x=e.x-sin(e.angle)*step,z=e.z-cos(e.angle)*step
 if(reserveAt(x,z)){f.speed=0;e.angle+=Math.PI;return false}
 const floor=max(0,atlas.height(x,z))
 const vz=stoop?height*min(9,26/max(1,r)):land?height*1.62:height*.8
 f.vy+=clamp(clamp(vz,stoop?21:land?9:11)-f.vy,stoop?4:1.8)
 if(run)f.vy=0
 e.x=x;e.z=z
 e.y=run?floor:max(floor,e.y+f.vy*.1)
 f.stroke=run?0:stoop?.1:launch||f.vy>1||land&&r<6?1:circle&&age%7<1.5?.75:0
 f.pose=run?'run':launch?'lift':land?'land':stoop?'stoop':f.stroke?'flap':circle?'circle':'glide'
 f.spread+=clamp((run?age:land&&r<1&&abs(height)<.6?0:stoop?.57:1)-f.spread,.14)
 e.walk=run?1:0
 if(land&&r<.25&&abs(height)<.25&&f.spread<.01){
  Object.assign(e,{x:goal.x,y:goal.y,z:goal.z,walk:0})
  delete e.flight
  return true
 }
 return false
}
