import {offset,bearing,range,wrap} from './navy.js'
import {isNight} from './talk.js'
import {rovers} from './rovers.js'
import {day} from './traffic.js'

// A straight run each way, with a half circle at either end. These reaches
// were sounded on both sides of the shipping lanes, including the turns.
export const hunts=[
 ['night','Wick’s Lantern','heron',-20700,715,-15100,887,10,28,'Hail Wick’s Lantern after dusk between Still Water and Narrow Port. Follow the wake. Hook the bell rope astern.'],
 ['raid','Jacob Pike','brig',-2586,-7790,-5478,310,7,50,'Hail Pike’s Pardon at dawn on the Crown Shore. Answer the trader before you shoot the copied colours.'],
 ['gold','Grubb’s Payroll','barge',18399,4966,27257,8536,3.2,115,'Grubb pays his crews in silver. Two escorts guard the pay barge off Valnairia.'],
 ['toll','Martha Gate','schooner',36616,3447,37255,3433,5,65,'A longship blocks the narrows west of Lothalen. Run past her guns or take her.'],
 ['queen','Captain Hester Crow','frigate',32707,-7198,27774,6464,8,150,'Hail Crow’s Widow before dusk on the eastern crossing. Slip under the slack end of the burning chain.'],
 ['warden','The Warden','twodeck',15100,-4500,23400,-4500,6,245,'Dangerous. Captain Abel Flint commands a two-decker and two armed cogs. Fire along her deck from the bow or stern.']
].map(([id,name,hull,x,z,X,Z,speed,bounty,story],i)=>{
 const end={x:X,z:Z},start={x,z},len=range(start,end),yaw=bearing(start,end)
 return {id,name,hull,x,z,len,yaw,speed,bounty,story,phase:(i+1)*367}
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
export const courseOf=(fleet,r,time)=>fleet.enemies.find(e=>e.hunt===r.id&&!e.post)||(fleet.battle?.roster.some(o=>o.hunt===r.id)?fleet.battle:null)||fleet.hunts?.[r.id]?.course||(r.stops?r:patrolAt(r,time))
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
