import {ridgeLamp,lampSeat,lampJob} from '../shared/corkLine.js'
import {untilEvening} from '../shared/season.js'
import {smoothstep} from 'three/src/math/MathUtils.js'

export function makeEvening(g,api,sendOp){
 let phase,seat,start,fade,light=0
 const ready=()=>phase==='ready'
 function event(m){
  phase=m.phase
  if(phase==='sit'){
   start=m.at
   const x=lampSeat.x,z=lampSeat.z+.76*(m.seat-(m.count-1)/2)
   const top=api.chart().height(lampSeat.x,lampSeat.z)+.48
   const yaw=Math.atan2(ridgeLamp.x-x,z-ridgeLamp.z)
   g.stowTool?.()
   if(g.sitting.sit({x,z,top,yaw,stand:()=>{
    if(phase==='sit')sendOp(lampJob,'stand')
   }})){
    seat=g.sitting.seat
    seat.look=ridgeLamp
   }else sendOp(lampJob,'stand')
  }
  if(phase==='ready'||phase==='end'){
   if(seat)seat.up??=g.clock
   seat=null
   if(phase==='end'){
    start=null
    fade={at:g.clock,k:light}
   }
  }
 }
 function sun(){
  if(start!=null)light=ready()?1:smoothstep(g.w.time-start,0,5.6)
  else if(fade){
   light=fade.k*(1-smoothstep(g.clock-fade.at,0,5))
   if(!light)fade=null
  }
  return light
 }
 function offer(q){
  if(q.swim||q.aboard||q.row||ready()||phase==='sit')return
  if(phase!=='invite'&&phase!=='voted'&&g.p.jobs?.open?.[lampJob]?.s!==1)return
  if(Math.hypot(q.x-ridgeLamp.x,q.z-ridgeLamp.z)>3.8||!untilEvening(g.w,40))return
  const voted=phase==='voted'
  return {at:lampSeat,urgent:true,focus:true,text:voted?'Waiting for the others · Cancel':phase==='invite'?'Join the watch · Wait for dusk':'Wait for dusk · Sit by the lamp',go:()=>sendOp(lampJob,voted?'stand':'waitDusk')}
 }
 const clock=()=>ready()?'Haddo · Dusk':phase==='sit'?'The sun goes down':''
 return {event,sun,offer,ready,clock}
}
