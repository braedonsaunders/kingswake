import {streetClock} from './citizens.js'
import {seasonAt} from './season.js'
import {whereabouts,dash} from './streetLife.js'
import {streetTime,stopped} from './rounds.js'
import {sheltered} from './shelter.js'

const rooted=new Set(['sit','dangle','angle','lute','fiddle','row','paddle','paddler','dine','lean','steer','wheel','barrow','haul','peg','sup','knock'])
const slow=as=>as==='elder'||as==='crone'
function clock(w,key){
 const law=w.province?.justice
 return law?.flights?.[key]?.resume??streetTime(law,key,streetClock(w,key,w.time))
}
export function streetPose(d,w,key,q,n,until=Infinity){
 const time=Math.min(until,clock(w,key)),at=t=>whereabouts(q,t)
 if(q.winter)return seasonAt(w).ice>.5?at(time):null
 if(q.go)return dash(q,time)
 if(['water','lamps','wright','call'].includes(q.kind))return at(time)
 const p=sheltered(d,key,time,at,{key:n+q.x*3||n,slow:slow(q.as),own:q.lane&&q.home||null,
  brave:q.lane&&q.kind==='walk'?1:q.kind==='angler'?.6:q.kind==='champ'?1:q.job==='porter'?.4:q.kind==='scene'?.1:.16})
 const stop=stopped(w.province?.justice,key,w.time)
 return p&&stop&&!rooted.has(p.clip)?{...p,a:stop.a,walking:false,clip:p.thing?'idle':'chat',run:w.time-stop.at}:p
}
export function errandPose(d,w,key,day,k,i,as,guard=false){
 const time=clock(w,key),at=t=>day.at(k,t,w.shops,w.yearStart)
 const direct=at(time)
 if(guard||!direct)return direct
 // The taproom is already shelter. Don't send diners back out to an awning.
 let p=direct.indoors||direct.supper?direct:sheltered(d,key,time,t=>t===time?direct:at(t),{key:i*5.3+2,slow:slow(as)})
 if(p&&p.clip)p={...p,act:p.covered?'gaze':'',walk:p.covered?0:1,n:0}
 const stop=stopped(w.province?.justice,key,w.time)
 return p&&stop?{...p,a:stop.a,walk:0,act:'chat',since:w.time-stop.at}:p
}
