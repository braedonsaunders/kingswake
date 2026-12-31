import {admirerAt} from './admirer.js'
import {netYaw} from './lakeHazards.js'
import {meetingAt} from './waterMeetings.js'
import {crossings} from './roads.js'

const {sin,cos,hypot,PI,max,min}=Math
const ease=x=>{const k=max(0,min(1,x));return k*k*(3-2*k)}
function station(key,as,p,a,x,y,z,turn=0){
 return {key,as,saved:true,mobile:true,x:p.x+cos(a)*x+sin(a)*z,y,z:p.z-sin(a)*x+cos(a)*z,angle:a+turn}
}
export function bridgeKeeper(o){
 const b=o.booth
 return station(o.id+'.keeper','docker',b,b.a,-.17,b.y+.01,.54,PI/2)
}
// The server uses the calm-water position. The page adds the same small
// roll and heave as the boat under each person.
export function meetingPerson(m,t,at=meetingAt(m,t)){
 if(!at.left)return
 const key='meeting.'+m.id
 if(m.kind==='net'){
  const age=m.state==='safe'?t-m.actAt:0
  return station(key,'sailor',at,-netYaw(m,t),m.side*12,0,-max(4,42-age*4.6)-.55,PI)
 }
 if(m.kind==='wagon'&&m.state==='safe')return station(key,'merchant',at,-m.yaw,0,.3,1.4,PI)
 if(m.kind==='hat'&&!at.hidden&&at.phase!=='hat')return station(key,'villager',at,-at.yaw,0,-.02,.55)
 if(m.kind==='sofa'){
  const up=at.pose==='sleep'?0:ease(at.since/(at.pose==='landed'?1.7:.8))
  const edge=at.pose==='woke'?ease((at.since-3.2)/.8):0
  // Centre of the upper body as the sleeper sits up from the bolster.
  return station(key,'villager',at,-at.yaw,-.06-.47*(1-up)+.28*edge,-.26+.16*up,.16-.12*up-.22*edge,-.05*(1-up)-.38*edge)
 }
}
export function eventPeople(world,q,reach){
 const out=[]
 for(const player of world.active?.values()||[]){
  const fan=admirerAt(player,world.w.time)
  if(fan&&hypot(fan.x-q.x,fan.z-q.z)<=reach)out.push(fan)
 }
 for(const o of crossings)if(hypot(o.booth.x-q.x,o.booth.z-q.z)<reach+1)out.push(bridgeKeeper(o))
 for(const m of world.waterMeetings?.live?.values()||[]){
  if(!['net','wagon','hat','sofa'].includes(m.kind))continue
  const p=meetingPerson(m,world.w.time)
  if(p&&hypot(p.x-q.x,p.z-q.z)<=reach)out.push(p)
 }
 return out
}
