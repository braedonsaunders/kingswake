import {guard} from './ferryFare.js'
import {shopPoint} from './shops.js'
import {castMember} from './cast.js'
import {rivalAt} from './rivals.js'
import {keeperOf} from './keepers.js'

// Time allowed for two 10 Hz world snapshots to bracket a moving actor.
export const actorDelay=.14
export const talkReach=3.2
export const townKey=(port,i)=>'town.'+port+'.'+i
export const streetKey=(port,i)=>'street.'+port+'.'+i
export const workerKey=(hold,i)=>'worker.'+hold+'.'+i
export const child=q=>!!q.kid||q.size<.8||['lad','lass','cub'].includes(q.as||q.k)
// Somebody who walks with a stranger is not at home as well.
export function escorted(w,key){
 const all=w.province?.jobs?.escorts
 for(const id in all)if(all[id].who===key)return true
 return false
}
export const absent=(w,key)=>w.province?.casualties?.[key]?.back>w.time||escorted(w,key)||sparring(w,key)
// Somebody who has stepped out to show a stranger how to parry is not also at their post.
export const sparring=(w,key)=>!!w.province?.sparring?.[key]&&!!w.province.enemies?.some(e=>e.stand===key&&e.hp>0)
// Pause both the walk and any flight from the watch. After standing
// up, close the gap with the day's schedule gradually.
export function streetClock(w,key,time){
 const c=w?.province?.casualties?.[key]
 if(!c?.knockedUntil||time<c.knockedAt)return time
 if(time<c.knockedUntil)return c.knockedAt
 return time-Math.max(0,c.knockedUntil-c.knockedAt-(time-c.knockedUntil)*.32)
}
export function reactionAt(w,key){
 const c=w.province?.casualties?.[key]
 if(!c||c.back>w.time||!(c.alarm>w.time))return
 const now=streetClock(w,key,w.time),t=now-c.hit
 // Stopped by the sight of somebody dead: hands to the face, and no closer.
 if(c.grief){
  const stare={a:c.face,clip:t%8<3.5?'gaze':'huddle',run:t}
  return c.ox==null?{x:0,z:0,...stare}:{ox:c.ox,oz:c.oz,x:0,z:0,returning:Math.max(0,1-(c.alarm-now)/3),...stare}
 }
 if(c.ox==null&&(c.raised||c.brave))return {x:0,z:0,a:c.face,clip:c.brave?'shout':t<.28?'gaze':'surrender',run:t}
 if(c.ox!=null){
  const d=Math.hypot(c.dx,c.dz),step=Math.min(d,Math.max(0,t-.12)*4.3)
  const u=d?step/d:0,back=Math.max(0,1-(c.alarm-now)/3)
  const clip=c.brave?'shout':c.raised?t<.18?'gaze':'surrender':t<.12?'huddle':step<d?'run':'crouch'
  return {ox:c.ox,oz:c.oz,x:c.dx*u,z:c.dz*u,returning:back,
   a:clip==='run'?Math.atan2(-c.dx,-c.dz):c.face,clip,run:clip==='run'?step:t}
 }
 if(!c.dx&&!c.dz)return {x:0,z:0,a:c.face||0,clip:t<.35?'gaze':'crouch',run:t}
 const u=Math.min(1,Math.max(0,(t-.35)/1.9),(c.alarm-now)/3)
 return {x:c.dx*u,z:c.dz*u,a:Math.atan2(-c.dx,-c.dz)+(t>4?Math.PI:0),clip:t<.35?'gaze':t<2.25?'run':t>4?'walk':'idle',run:t}
}
// Who plays each named resident: court, market and local.
export const folk={
 west:'captain merchant goodwife',oak:'rover crone deckhand',veil:'goodwife clerk crone',
 thorn:'lord maid docker',cairn:'captain cook deckhand',elm:'lord goodwife merchant',
 lamp:'abbess sailor maid',saint:'abbess clerk smith',salt:'captain cook goodwife',
 kiln:'crone docker maid',rook:'captain clerk elder',white:'elder deckhand goodwife',
 crown:'abbess lord maid',bell:'captain smith crone',pine:'rover goodwife docker',
 tarn:'deckhand sailor maid',drift:'merchant sailor deckhand',ash:'captain elder deckhand',powder:'docker elder maid'
}
export const women=new Set(['captain','goodwife','crone','deckhand','maid','abbess'])
const roles=['court','market','local']
const crowds={settler:['goodwife','sailor','maid','docker','deckhand','clerk','crone','rover'],smith:['smith','docker','cook','sailor'],merchant:['merchant','clerk','lord','elder'],guard:['guard']}
const seen=new WeakMap()
export function profileOf(d,npc,kind,i,stall){
 if(npc){
  const at=castMember(d.port.id,npc.role)?.as||folk[d.port.id].split(' ')[roles.indexOf(npc.role)]||'sailor'
  return {name:castMember(d.port.id,npc.role).name,kind:'settler',as:at,size:women.has(at)?.95:1}
 }
 if(stall?.fare)return {...guard,kind:'guard',size:.98}
 if(stall?.bankGuard)return {kind:'guard',as:'guard',size:1}
 if(stall?.keeper)return {...stall.keeper,kind:'merchant',size:women.has(stall.keeper.as)?.97:1}
 const host=stall?.host&&keeperOf(d.port.id)
 if(host)return {name:host.name,kind:'merchant',as:host.as,size:women.has(host.as)?.97:1.02,dye:host.dye}
 if(stall?.rival)return {name:stall.rival.name,kind:'settler',as:stall.rival.as,size:stall.rival.id==='bell'?1.09:women.has(stall.rival.as)?.95:1,dye:stall.rival.dye}
 // Nobody in the street wears the face of somebody with a name here, and
 // nobody walks about with three brothers if there is anybody else to be.
 const known=folk[d.port.id].split(' '),pool=stall?.angler?['sailor','docker','deckhand','crone']:stall?.host?['cook','goodwife','merchant']:crowds[kind]
 let count=seen.get(d);if(!count)seen.set(d,count={by:{},of:new Map()})
 const free=pool.filter(w=>!known.includes(w)),k=Math.abs(d.seed+i),list=free.length?free:pool
 let at=count.of.get(i)
 if(!at){
  at=list.map((w,j)=>({w,n:(count.by[w]||0)*10+(j*7+k*3)%list.length})).sort((a,b)=>a.n-b.n)[0].w
  count.of.set(i,at);count.by[at]=(count.by[at]||0)+1
 }
 return {kind,as:at,size:(women.has(at)?.94:.99)+(k*7%5)*.014}
}
export function vendorsOf(d){
 const stands=d.lots.filter(p=>p.type==='stall').sort((a,b)=>Number(b.local)-Number(a.local))
 const vendors=stands.slice(0,2)
 const berth=d.piers.find(p=>p.x&&p.y===p.end)
 if(berth)vendors.unshift({angler:true,x:berth.x+.79*Math.sign(berth.x),z:berth.front-.58,y:berth.y,a:Math.PI})
 const inn=d.lots.find(p=>p.room)
 if(inn){
  vendors.push({x:inn.x+inn.room.host.x,y:inn.y,z:inn.z+inn.room.host.z,a:inn.room.host.a,host:true})
  const {table}=inn.room
  for(const side of table.w>2.81?[-1,1]:[-1]){
   vendors.push({guest:true,rival:side<0&&rivalAt(d.port.id),x:inn.x+table.x+side*table.w*.16,
    z:inn.z+table.z+side*.904,y:inn.y,a:side<0?Math.PI:0})
  }
  // The far ends of the benches fill for supper. Leave the middle
  // open so the player and a friend can still sit down.
  for(const side of [-1,1]){
   vendors.push({guest:true,supper:side,x:inn.x+table.x-side*(table.w/2-.38),
    z:inn.z+table.z+side*.904,y:inn.y,a:side<0?Math.PI:0})
  }
 }
 // Saved witness keys use the position in this list. Append new counters.
 for(const l of (d.shops||[]).filter(l=>!l.shop.bank).sort((a,b)=>Number(!!a.shop.people)-Number(!!b.shop.people)))for(const c of l.shop.counters){
  vendors.push({...c,...c.at,shop:l.shop.id})
 }
 if(d.port.id==='crown')vendors.push({fare:true,reach:0,x:-2,z:29,y:1.29,a:Math.PI/2})
 for(const l of d.shops||[])if(l.shop.guard){
  for(const c of l.shop.counters)vendors.push({...c,...c.at,shop:l.shop.id})
  const {x,z}=l.shop.guard
  vendors.push({...shopPoint(l,x,z),y:l.y,a:l.a-.55,shop:l.shop.id,bankGuard:true,reach:0})
 }
 // The first two have old witness keys. Staff the rest, including the
 // fish row on the stairs, after the last existing shop and guard.
 vendors.push(...stands.slice(2))
 for(const l of d.lots)if(l.type==='fishbench')vendors.push(l)
 return vendors
}
export function quayGuard(d,w,q){
 if(d?.port.id!=='crown'||!q||q.swim||Math.abs(q.y-1.29)>1.35)return
 const at=d.world(-2,29)
 if(Math.hypot(q.x-at.x,q.z-at.z)>talkReach)return
 const i=d.npc.length+d.paths.length+vendorsOf(d).findIndex(v=>v.fare)
 if(!absent(w,townKey('crown',i)))return {...at,y:1.29,i}
}
