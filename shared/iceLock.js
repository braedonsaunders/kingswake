import {freezeAt,iceState} from './ice.js'
import {dayOfYear,lakeDay,yearDays} from './season.js'
import {hulls,windAt} from './navy.js'
import {holdLimit,shipLoad,crateSize} from './goods.js'

// The bilge stays at the line where it froze, even as the crew eats
// through the stores. A freight bill displaces its own weight in crates.
export function iceTrim(s,now){
 const room=holdLimit({...s,bill:null})
 const load=Math.min(1,(shipLoad(s)+(s.bill?.cargo||0)*crateSize)/Math.max(1,room))
 const sink=Math.min(.26,hulls[s.hull].H*.21)*load
 return {sink,wind:Math.sin(windAt(now).yaw-s.yaw)>0?-1:1}
}

// Invert the very same smoothstep as seasonAt. A galley keeps her track
// open, but the last winter moorings close with the surrounding deep water.
const crossing=t=>.5-Math.sin(Math.asin(1-2*t)/3)
export function freezeWatch(t,w,s){
 const ice=iceState(t)
 if(!ice||w.yearStart==null)return
 const d=dayOfYear(w),start=w.time-(d<72?d+yearDays:d)*lakeDay
 const level=Math.min(.71,Math.max(.29,freezeAt(t,ice,s.x,s.z)+.055))
 return {at:Math.round(start+(129+22*crossing(level))*lakeDay),until:Math.round(start+(192-20*crossing(level-.055))*lakeDay)}
}
export const breakerFare=s=>12+Math.round(68*(hulls[s.hull].L-6.6)/43.4)
export const watchSeconds=240
export function winterLine(s,time){
 const c=s.winterCamp
 if(c?.tow)return 'Ice-breaker due in '+Math.max(0,Math.ceil(c.tow.at-time))+' s'
 if(c)return c.cutting?'Saw and burn · '+Math.ceil(c.work/watchSeconds)+' watches left':'Winter aboard · '+Math.ceil(c.work/60)+' min to cut free'
 const f=s.freezeWatch
 if(f)return 'Freeze in '+Math.max(1,Math.ceil((f.at-time)/60))+' min · '+(f.stay?'Staying out':f.port)
 return ''
}
