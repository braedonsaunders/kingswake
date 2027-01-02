import {offset,bearing,range,wrap} from './navy.js'
import {isNight} from './talk.js'
import {rovers} from './rovers.js'
import {day} from './traffic.js'

// A straight run each way, with a half circle at either end. These reaches
// were sounded on both sides of the shipping lanes, including the turns.
function course(x,z,X,Z){
 const start={x,z},end={x:X,z:Z}
 return {x,z,len:range(start,end),yaw:bearing(start,end)}
}
const pale=course(29400,-1720,36100,2190)
export const hunts=[
 ['night','Wick’s Lantern','heron',-20700,715,-15100,887,10,28,'Hail Wick’s Lantern after dusk between Still Water and Narrow Port. Follow the wake. Hook the bell rope astern.'],
 ['raid','The Iron-Ledger','brig',-2586,-7790,-5478,310,7,50,'Hail Pike on the Iron-Ledger at dawn on the Crown Shore. Answer the trader before you shoot the copied colours.'],
 ['gold','Grubb’s Payroll','barge',18399,4966,27257,8536,3.2,115,'Grubb pays his crews in silver. Two escorts guard the pay barge off Valnairia.'],
 ['toll','Martha Gate','schooner',36616,3447,37255,3433,5,65,'Martha collects a toll in the far eastern narrows. Pay, run her guns or take her.'],
 ['queen','The Black Wake','frigate',-22500,828,-19600,495,8,150,'Hail Hester Crow in West Bay before dusk. Duck under the slack chain. Her swivels can clear a deck.'],
 ['warden','The Keel-Ripper','twodeck',25091,-2448,33871,-2448,6,245,'Hail the Keel-Ripper off Drowned Reach at noon. Cut the two tows, then rake the open ends.']
].map(([id,name,hull,x,z,X,Z,speed,bounty,story],i)=>{
 const r={id,name,hull,...course(x,z,X,Z),speed,bounty,story,phase:(i+1)*367}
 if(id==='night')r.winter={...r,...pale,pale:true,name:'The Pale Lantern',story:'Wick sails over the ice towards Callander. Hail her after dusk. Her lamp parts fog.'}
 return r
})
export const formation=r=>r.id==='gold'||r.id==='warden'?3:1
export const captains=[...hunts,...rovers]
export const huntById=new Map(captains.map(r=>[r.id,r]))
// The hands in the tavern know who owes whom a favour. Follow the
// chain from any starting point, skipping ships already accounted for.
const watch=['needle','snip','match','tongs','gate','press','ox','bellows','assize']
const answers={
 needle:'My hooks are sharper.',
 snip:'I’ll cut your sails to ribbons.',
 match:'Come close. I’ve a light for you.',
 tongs:'You missed two of my friends.',
 gate:'No one slips my blockade.',
 press:'Your hands could use a new captain.',
 ox:'I’ll put my bow through your cabin.',
 bellows:'You’ll hear me before you see me.',
 assize:'Bring witnesses. I’ll be the judge.'
}
export function nextCaptain(w,p){
 const i=watch.indexOf(p?.lastCaptain)
 if(i<0)return
 for(let j=1;j<watch.length;j++){
  const id=watch[(i+j)%watch.length],r=huntById.get(id)
  if(p.seaFlags?.[id]==null&&!w.factions?.[r.faction]?.gone&&!w.fleet.hunts?.[id]?.lost?.[0])return r
 }
}
export const challengeFrom=r=>r.name+' · '+answers[r.id]
// Wick's old wake is still there in open water. Only her winter watch
// crosses the eastern ice. Notices, courses and sightings use the same log.
export const onWatch=(f,r)=>r.winter&&f.hunts?.[r.id]?.winter?r.winter:r
export const courseOf=(fleet,r,time)=>fleet.enemies.find(e=>e.hunt===r.id&&!e.post)||(fleet.battle?.roster.some(o=>o.hunt===r.id)?fleet.battle:null)||fleet.hunts?.[r.id]?.course||(r.stops?r:patrolAt(onWatch(fleet,r),time))
export function patrolAt(r,time,i=0){
 const night=r.id==='night',t=time%day,elapsed=night?Math.floor(time/day)*840+Math.min(840,Math.max(0,t-1440)):time
 const radius=43,arc=Math.PI*radius,half=arc+r.len
 const u=(elapsed*r.speed+r.phase)%(2*half),back=u>=half,d=back?u-half:u
 const a=Math.max(0,d-r.len)/radius,f=back?-1:1
 const q=offset(r,-f*radius*Math.cos(a),-(back?r.len:0)-f*(Math.min(r.len,d)+radius*Math.sin(a)))
 q.yaw=wrap(r.yaw+a+(back?Math.PI:0))
 const speed=night&&!isNight(time)?0:r.speed,turn=d>r.len?speed/radius:0
 const side=i===1?29:i===2?-29:0
 return {...offset(q,side,i?27:0),yaw:q.yaw,speed:speed-side*turn,turn,sway:i?-27*turn:0}
}
