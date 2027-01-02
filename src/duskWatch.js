import {ridgeLamp,lampSeat,lampJob} from '../shared/corkLine.js'
import {grove,firstFire,guestSpot} from '../shared/firstFire.js'
import {logsOf,logRing} from '../shared/works.js'
import {untilEvening} from '../shared/season.js'
import {smoothstep} from 'three/src/math/MathUtils.js'

export function makeEvening(g,api,sendOp){
 let phase,seat,start,fade,site,light=0
 const ready=()=>phase==='ready'&&site===lampJob
 const vote=()=>sendOp(grove,phase==='voted'?'stand':'waitDusk')
 const waiting=()=>site===grove&&phase==='voted'
 function event(m){
  phase=m.phase;site=m.id
  if(phase==='sit'){
   start=m.at
   const fire=site===grove&&firstFire(g.p)
   const target=fire||ridgeLamp
   let x,z,top
   if(fire){
    // Use the actual ring of logs, including when the camp is rotated.
    const logs=logsOf(fire),a=logs[(1+Math.floor(m.seat/2))%logs.length]
    const offset=m.count===1?0:m.seat%2?.39:-.39
    x=fire.x+logRing*Math.sin(a)+offset*Math.cos(a)
    z=fire.z+logRing*Math.cos(a)-offset*Math.sin(a)
    top=api.chart().height(x,z)+.37
   }else{
    x=lampSeat.x;z=lampSeat.z+.76*(m.seat-(m.count-1)/2)
    top=api.chart().height(lampSeat.x,lampSeat.z)+.48
   }
   const yaw=Math.atan2(target.x-x,z-target.z)
   g.stowTool?.()
   if(g.sitting.sit({x,z,top,yaw,stand:()=>{
    if(phase==='sit')sendOp(site,'stand')
   }})){
    seat=g.sitting.seat
    seat.look=fire?guestSpot(fire):ridgeLamp
   }else sendOp(site,'stand')
  }
  if(phase==='ready'&&m.at!=null)start=m.at-5.6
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
  if(start!=null)light=phase==='ready'?1:smoothstep(g.w.time-start,0,5.6)
  else if(fade){
   light=fade.k*(1-smoothstep(g.clock-fade.at,0,5))
   if(!light)fade=null
  }
  return light
 }
 function offer(q){
  if(site===grove&&phase!=='end')return
  if(q.swim||q.aboard||q.row||ready()||phase==='sit')return
  if(phase!=='invite'&&phase!=='voted'&&g.p.jobs?.open?.[lampJob]?.s!==1)return
  if(Math.hypot(q.x-ridgeLamp.x,q.z-ridgeLamp.z)>3.8||!untilEvening(g.w,40))return
  const voted=phase==='voted'
  return {at:lampSeat,urgent:true,focus:true,text:voted?'Waiting for the others · Cancel':phase==='invite'?'Join the watch · Wait for dusk':'Wait for dusk · Sit by the lamp',go:()=>sendOp(lampJob,voted?'stand':'waitDusk')}
 }
 const clock=()=>phase==='ready'?site===grove?'West Bay · Nightfall':'Haddo · Dusk':phase==='sit'?'The sun goes down':''
 return {event,sun,offer,ready,clock,vote,waiting,night:()=>site===grove}
}
