import {schoolPath,honeyPath} from './settle/reedPath.js'
import {rounds,callsAt,stay,fare,shipOf} from './steamers.js'
import {district} from './streets.js'
import {worth} from './transport.js'

// A town keeps the rubbing, the route and the reply. Somebody else
// can take up the next leg if the first captain goes home.
export const passages=[
 {at:'boat',title:'Under the seat',action:'Take a rubbing of the brass plate',hint:'Look under the stern seat of the little boat.'},
 {at:'quay',title:'Passenger No. 7',action:'Match the rubbing to the ferry book',hint:'Try the old ferry book at the head of the pier.'},
 {at:'school',title:'One letter each way',action:'Pin the rubbing beside the school bell',hint:'Find the little school west of the lake. The ferryman is in the first form.'},
 {at:'hives',title:'The last lesson',action:'Unwrap the packet under the bench',hint:'Anselme’s cousin keeps the Ottawa post under the bench at the Tuned Hives.'},
 {at:'boat',title:'A letter from Ottawa',action:'Fit the brass plate the other way up',hint:'Take the letter back to the boat. Bring the rubbing.'},
 {at:'fire',title:'The fare',action:'Read Claire’s letter by the fire',hint:'Bring the letter to the town fire.'}
]
export const ends=[
 {action:'Give lessons in the boat',text:'They put a slate across the thwarts. The oldest pupil is the first one down to the water.'},
 {action:'Keep the crossing free',text:'The plate is up. No fare, either way. By supper a small dog has made six crossings.'}
]
export const letter='I paid the steamer to leave her at your landing. I had supposed they would tie her up. Put her to work. If the pupil is grown, let him sit in the bow.'
export const lesson=[
 'Somebody has written the name of the town. It goes right over the edge of the slate.',
 'A letter went out on the morning boat. For once the person who wrote it knew every word.',
 'They got as far as Q tonight. Somebody had brought a piece of string for the tail.'
]
export const ferry=[
 'The first passenger brought the oars back, and a pie.',
 'Somebody has put a cushion in the bow. The dog went straight to it.',
 'They have taken down the timetable. The boat goes when somebody waves.'
]
export const chapter=r=>r&&passages[r.step]
export const destination=r=>r?.[chapter(r)?.at]
export const nearReeds=(r,q)=>{const t=destination(r);return !!(t&&q&&(t!==r.quay||!q.swim)&&Math.hypot(t.x-q.x,t.z-q.z)<(t.reach||4.5))}

// One ticket lasts until you change ships. Find the fewest changes
// first, then prefer a short ride over going right round the lake.
export function crossings(from,to){
 const todo=[{port:from,legs:[],stops:0}],seen=new Set()
 while(todo.length){
  todo.sort((a,b)=>a.legs.length-b.legs.length||a.stops-b.stops)
  const {port,legs,stops}=todo.shift()
  if(port===to)return legs
  if(seen.has(port))continue
  seen.add(port)
  for(const line of rounds){
   const l=line.stops,i=l.indexOf(port)
   if(i<0)continue
   for(let k=1;k<l.length;k++){
    const dest=l[(i+k)%l.length]
    if(!seen.has(dest))todo.push({port:dest,stops:stops+k,legs:[...legs,{from:port,to:dest,via:l[(i+1)%l.length],line}]})
   }
  }
 }
 return []
}
export const bond=worth.horse,hire=2
const gates=new WeakMap()
export function connection(r,chart){
 if(!r||r.step!==2||r.pony)return
 return schoolGate(chart)
}
function schoolGate(chart){
 if(gates.has(chart))return gates.get(chart)
 const port=chart.ports.find(p=>p.id==='thorn')
 if(!port)return
 const D=district(chart,port)
 const gate={...D.world(0,3),y:D.level(0,3),yaw:D.yaw,name:'Thornweir gate'}
 gates.set(chart,gate)
 return gate
}
// Turning back at the gate costs the hire, never the deposit.
export function ponyReturn(r,chart,q){
 if(!r?.pony||!q)return
 const near=at=>at&&Math.hypot(q.x-at.x,q.z-at.z)<9
 if(r.step>=4&&near(r.hives))return 'The beekeeper'
 const gate=schoolGate(chart)
 if(near(gate)&&Math.abs(q.y-gate.y)<3)return 'The groom'
}
// Offer only the next halt still ahead. Nobody has to visit either of them.
export function wayside(r,q){
 const stops=r?.step===2?schoolPath:r?.step===3?honeyPath:null
 if(!stops||!q||q.deck)return
 const b=destination(r),dist=a=>Math.hypot(a.x-b.x,a.z-b.z)
 const left=dist(q)
 return stops.find(a=>dist(a)+40<left&&Math.hypot(q.x-a.x,q.z-a.z)<6500)
}
const minutes=seconds=>Math.max(1,Math.ceil(seconds/60))+' min'
const leg=(a,b)=>(Math.hypot(a.x-b.x,a.z-b.z)/1000).toFixed(1)+' km'
export function travelNote(r,chart,w,p){
 const hint=chapter(r)?.hint
 if(!r||![2,3,4].includes(r.step))return hint
 const q=p?.travel,gate=schoolGate(chart)
 if(!gate)return hint
 if(r.step===3||r.step===2&&r.pony)return hint+(q?' '+leg(q,destination(r))+' from here.':'')
 const home=r.step===4,quay=chart.ports.find(p=>p.name+' pier'===r.quay.name)?.id
 const from=home?'thorn':quay,to=home?quay:'thorn'
 const onward=home?hint:'Miss Pell’s School is '+leg(gate,r.school)+' from Thornweir gate. Hire a horse there for '+hire+' crowns plus '+bond+' back at the gate or hives.'
 const prefix=home&&!r.bill?'The wrapper is stamped Thornweir. Try the freight book on the pier, or go straight home. ':''
 if(home&&!q?.deck&&p?.district!=='thorn')return prefix||hint
 if(!from||!to||from===to||p?.district===to)return onward
 const name=id=>chart.ports.find(p=>p.id===id)?.name
 const time=w.time,state=w.province.steam,ship=shipOf.get(q?.deck?.id)
 const legs=crossings(from,to)
 if(ship){
  const stop=legs.find(l=>l.line===ship.round)?.to
  if(!stop)return 'This steamer is off the route. '+onward
  const call=callsAt(stop,time,state,30).find(c=>c.ship===ship)
  if(!call)return onward
  const next=stop===to?onward:'Change there for '+name(to)+'.'
  return (call.at<=time?'Go ashore at '+name(stop)+' now. ':'Stay aboard '+ship.name+' to '+name(stop)+', about '+minutes(call.at-time)+'. ')+next
 }
 const first=legs[0],boat=first&&callsAt(from,time,state,30).find(c=>c.ship.round===first.line&&c.at+stay>time+5)
 const arrive=boat&&callsAt(first.to,time,state,30).find(c=>c.ship===boat.ship&&c.at>boat.at)
 const line=legs.map((l,i)=>(i?'Change for ':'Take '+(boat?.ship.name||l.line.name)+' for ')+name(l.via)+(l.to!==l.via?', stay aboard to '+name(l.to):'')+'.').join(' ')
 const board=boat?(boat.at<=time?' Board now.':' Board in '+minutes(boat.at-time)+'.'):''
 const wait=arrive?' About '+minutes(arrive.at-time)+' from now to '+name(first.to)+'.':''
 return prefix+(line?line+' '+legs.length*fare+' crowns.'+board+wait+' ':'')+onward
}

// The freight copy is optional. Someone who has guessed the owner
// can turn the plate over without making the detour.
export function freight(r,chart){
 if(r?.step!==4||r.bill)return
 const port=chart.ports.find(p=>p.id==='thorn')
 if(!port)return
 const {x,z}=district(chart,port).spawn
 return {x,z,name:'Thornweir freight book'}
}
