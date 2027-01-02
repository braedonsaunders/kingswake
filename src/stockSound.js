import {ANIMAL_KINDS} from '../shared/animals.js'
import {offset} from '../shared/navy.js'
import {partOf} from '../shared/holds.js'

export function stockAsleep(p,h,t,night){
 return night&&!(h.balk>t)&&!(h.v>.16)&&!(p.flock.feed>t)&&!(p.companion?.bark>t-14)
}

// At most one collar, one set of feet and one voice in the foreground.
// The deck hands see the same stalls as their captain. Count those once.
export function hearFlock(d,players,ear,time,snow){
 let near=32,walk=22,voice,call,feet,steps,boards=false
 const night=partOf(time)==='night'
 for(const p of players||[]){
  const ship=p.ship,deck=ship?.stalls&&!p.mate
  if(!p.flock&&!deck)continue
  for(const aboard of [false,true]){
   const animals=aboard?deck&&ship.stalls:p.flock
   if(!animals)continue
   for(const h of animals.heads){
    if(!aboard&&stockAsleep(p,h,time,night))continue
    const q=aboard?offset(ship,h.x,h.z):h
    const r=Math.hypot(q.x-ear.x,q.z-ear.z)
    if(r<near){near=r;call=ANIMAL_KINDS[h.kind];voice={x:q.x,z:q.z,y:h.y+call.head[1]}}
    if(h.v>.16&&r<walk){walk=r;steps=h.kind;feet={x:q.x,z:q.z,y:h.y+.1};boards=aboard}
   }
  }
 }
 if(!voice)return
 const s=d.sound,v=s.talking?.4:1
 if(d.turn('ewe',time,10.9)!==null)s.emit(call.sound,{at:voice,v:.5*v,r:38})
 if(!feet)return
 if(steps==='sheep'&&d.turn('collar',time,1.97)!==null)s.emit('collar',{at:{...feet,y:feet.y+.64},v:.48*v,rate:1.78})
 if(d.turn('trot',time,.51)!==null)s.emit(steps==='hen'?'step-grass':boards?'hoof-board':snow>.3?'hoof-snow':'hoof',{at:feet,v:(steps==='hen'?.09:.26)*v,r:25,rate:1.35})
}
