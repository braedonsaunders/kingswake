import {campPoint} from './combat.js'
import {isNight} from './talk.js'
import {DAY} from './skies.js'

const {sin,cos,PI,atan2,floor,min,max,hypot}=Math

const hash=s=>[...String(s||'')].reduce((a,c)=>(a*31+c.charCodeAt(0))%10007,17)

// Transform a local point inside a placed tent (u0,v0,rot) into camp-local (u,v).
export const inTent=(t,u,v)=>({
 u:t.u+cos(t.rot)*u+sin(t.rot)*v,
 v:t.v-sin(t.rot)*u+cos(t.rot)*v
})

// Every ridge tent in the camp: the built-in tent (when !open && !fort) plus any 'tent' objects.
export function tentSlots(c){
 const list=[]
 if(!c.open&&!c.fort)list.push({u:0,v:0,rot:0})
 for(const o of c.objects||[])if(o[0]==='tent')list.push({u:o[1],v:o[2],rot:o[5]||0})
 return list
}

// Two straw ticks per ridge tent. Head lies toward the pillow (-2.29), feet toward the doorway (-0.77).
export function campBunks(c){
 const bunks=[]
 for(const t of tentSlots(c)){
  for(const s of [-.52,.52]){
   const bed=inTent(t,s,-1.55),entry=inTent(t,0,.38),mid=inTent(t,0,-.45)
   bunks.push({u:bed.u,v:bed.v,eu:entry.u,ev:entry.v,mu:mid.u,mv:mid.v,rot:t.rot,angle:c.facing+t.rot+PI})
  }
 }
 return bunks
}

export function faceLocal(c,u1,v1,u2,v2){
 const a=campPoint(c,u1,v1),b=campPoint(c,u2,v2)
 return atan2(a.x-b.x,a.z-b.z)
}

// Candidate cover points behind solid camp props on the far side from threat p.
const coverKinds=new Set(['cover','logs','wall','ruin','rock','ale','cart','still','kennel'])
export function coverSpots(c,p){
 if(!c?.objects?.length||!p)return []
 const out=[]
 for(const o of c.objects){
  if(!coverKinds.has(o[0]))continue
  const at=campPoint(c,o[1],o[2])
  const dx=at.x-p.x,dz=at.z-p.z,d=hypot(dx,dz)
  if(d<.6)continue
  const pad=max(o[3]||1.4,o[4]||1.2)*.5+.88
  out.push({x:at.x+dx/d*pad,z:at.z+dz/d*pad})
 }
 return out
}

export function prisonerPoint(c){
 if(!c?.prisoner)return null
 const [u,v,name,line]=c.prisoner
 const at=campPoint(c,u,v)
 return {...at,u,v,name,line,angle:(c.facing||0)+PI}
}

const layouts=new WeakMap()

export function campLayout(c){
 let lay=layouts.get(c)
 if(lay)return lay
 const objs=c.objects||[]
 const find=k=>objs.find(o=>o[0]===k)
 const bunks=campBunks(c)
 const fire=c.fort?{u:2.4,v:1.2}:{u:.45,v:.84}
 // Seats around the fire (matching the authored log at [1.52,1.12] plus crate/barrel seats).
 const seats=c.fort
  ?[{u:3.6,v:1.4,f:fire},{u:3.3,v:2.3,f:fire},{u:1.2,v:2.2,f:fire}]
  :[{u:1.48,v:1.34,f:fire},{u:1.72,v:.82,f:fire},{u:-.65,v:2.05,f:fire},{u:.85,v:2.35,f:fire}]
 // Cooking station: kettle side and supply barrel step so cook moves every ~18s.
 const cook=c.fort
  ?[{u:1.75,v:1.65,f:fire},{u:.6,v:2.4,f:{u:.2,v:2.8}}]
  :[{u:-.28,v:1.42,f:fire},{u:-1.45,v:1.28,f:{u:-1.95,v:.95}}]
 // Card table: real card table if present, otherwise barrel table.
 const cardObj=find('cards')
 const aleObj=find('ale')
 const cards=cardObj
  ?[{u:cardObj[1]-.94,v:cardObj[2]-.33,f:{u:cardObj[1],v:cardObj[2]}},{u:cardObj[1]+.94,v:cardObj[2]+.33,f:{u:cardObj[1],v:cardObj[2]}}]
  :aleObj
   ?[{u:aleObj[1]-.9,v:aleObj[2]+.9,f:{u:aleObj[1],v:aleObj[2]}},{u:aleObj[1]+.9,v:aleObj[2]+.9,f:{u:aleObj[1],v:aleObj[2]}}]
   :c.fort
    ?[{u:4.8,v:-.6,f:{u:5.6,v:-.6}},{u:6.4,v:-.6,f:{u:5.6,v:-.6}}]
    :[{u:-1.45,v:2.45,f:{u:-1.95,v:2.45}},{u:-2.45,v:2.45,f:{u:-1.95,v:2.45}}]
 // Chopping block: beside logs if present, else camp firewood spot.
 const logObj=find('logs')
 const chop=logObj
  ?[{u:logObj[1],v:logObj[2]+1.15,f:{u:logObj[1],v:logObj[2]}},{u:logObj[1]+1.1,v:logObj[2]+1.15,f:{u:logObj[1],v:logObj[2]}}]
  :c.fort
   ?[{u:5.2,v:3.4,f:{u:5.9,v:3.4}},{u:4.3,v:3.6,f:{u:5.2,v:3.4}}]
   :[{u:2.55,v:2.35,f:{u:3.1,v:2.35}},{u:2.1,v:2.95,f:{u:2.55,v:2.35}}]
 // Quarrel pair facing one another in open yard.
 const quarrel=c.fort
  ?[{u:.8,v:-2.4,f:{u:2.2,v:-2.4}},{u:2.2,v:-2.4,f:{u:.8,v:-2.4}}]
  :c.size===2
   ?[{u:-2.8,v:2.8,f:{u:-1.4,v:2.8}},{u:-1.4,v:2.8,f:{u:-2.8,v:2.8}}]
   :[{u:-1.6,v:3.3,f:{u:-.2,v:3.3}},{u:-.2,v:3.3,f:{u:-1.6,v:3.3}}]
 // Loot carrying endpoints (cart/awning/skiff -> stores/chest).
 const storeA=find('cart')||find('awning')||find('skiff')
 const carryA=storeA?{u:storeA[1],v:storeA[2]+1.4}:c.fort?{u:4.8,v:4.6}:{u:-2.3,v:1.5}
 const carryB=c.chest?{u:c.chest[0],v:c.chest[1]+2.8}:c.fort?{u:-4.2,v:-1.5}:{u:1.8,v:3.4}
 // Water fetch: bucket to shore/water edge or camp water barrel.
 const waterA=c.fort?{u:1.8,v:1.8}:find('still')?{u:find('still')[1]+1.2,v:find('still')[2]+1.5}:{u:1.15,v:1.85}
 const waterB=c.berths?{u:0,v:c.fort?-6.4:5.4}:{u:3.4,v:4.2}
 // Sentry perimeter rounds (uses camp posts if authored, else clean outer loop).
 let rounds=[]
 if(c.posts?.length){
  for(const p of c.posts){
   if(p[4]==='cards'||p[4]==='coward')continue
   rounds.push({u:p[0],v:p[1]})
   if(p[2]!=null&&(p[2]!==p[0]||p[3]!==p[1]))rounds.push({u:p[2],v:p[3]})
  }
 }
 if(rounds.length<2){
  rounds=c.fort
   ?[{u:-4.5,v:-6.5},{u:4.5,v:-5.5},{u:6.5,v:2.5},{u:-1.5,v:5.2}]
   :c.berths
    ?[{u:-3.8,v:3.6},{u:3.8,v:3.6},{u:4.2,v:-1.6},{u:-3.8,v:-1.6}]
    :[{u:-3.6,v:3.8},{u:3.6,v:3.8},{u:4.2,v:-.6},{u:-3.6,v:-.6}]
 }
 lay={bunks,fire,seats,cook,cards,chop,quarrel,carry:[carryA,carryB],water:[waterA,waterB],rounds}
 layouts.set(c,lay)
 return lay
}

// Deterministic camp schedule from the lake clock (DAY = 2400).
// Nobody stands on one spot > ~24s unless on guard, sleeping, or sitting at something.
export function campTask(c,index,count,time,task,round=0,squad){
 const lay=campLayout(c)
 const seed=(c.seed||hash(c.id))+round*13
 const dayTime=((time%DAY)+DAY)%DAY
 const night=isNight(time)
 const shift2=dayTime>=1860&&dayTime<2280
 const meal=dayTime<220||dayTime>=660&&dayTime<780||dayTime>=1260&&dayTime<1410
 const nap=!night&&dayTime>=960&&dayTime<1180
 // Sub-slot flips every 22s so standing tasks always move before 30s.
 const sub=floor(time/22)
 const slot=floor(time/24)
 // Dedicated card players at The Last Hand sit at the card table by day.
 if(c.kind==='cards'&&!night&&index<2){
  const s=lay.cards[index%lay.cards.length]
  return {act:'cards',u:s.u,v:s.v,angle:faceLocal(c,s.u,s.v,s.f.u,s.f.v),lamp:false,load:false,speed:1.25}
 }
 // Stronghold vault captain stays near vault/strongroom; cleans blade or inspects stores.
 if(c.size===2&&index===0&&squad==='vault'){
  if(meal){
   const u=-2.4,v=-7.5
   return {act:'eat',u,v,angle:faceLocal(c,u,v,0,-9),lamp:false,load:false,speed:1.25}
  }
  const legs=[{u:0,v:-8.2},{u:2.6,v:-7.4},{u:-2.6,v:-7.4},{u:0,v:-6.2}]
  const w=legs[(slot+seed)%legs.length]
  const clean=(slot+seed)%3===0
  return {act:clean?'clean':'sentry',u:w.u,v:w.v,angle:clean?c.facing+PI:faceLocal(c,w.u,w.v,0,-4),lamp:false,load:false,speed:1.15}
 }
 // Choose who is on sentry duty: always at least 1 awake guard (lookout, or rotating sentry).
 const sentryIdx=night?(shift2?0:min(1,count-1)):0
 const secondSentry=count>=5?(night?(shift2?2:3):min(count-1,4)):-1
 const isSentry=task==='lookout'||index===sentryIdx||index===secondSentry
 if(isSentry){
  // Walk perimeter rounds continuously (new waypoint every 14s).
  const step=floor(time/14)
  const r=lay.rounds
  const pt=r[(step+index*2+seed)%r.length]
  const nxt=r[(step+1+index*2+seed)%r.length]
  // At t~700 on small camps, look toward camp front (+v) when paused.
  const lookAngle=c.posts?.length&&!night&&index===0?c.facing+PI:faceLocal(c,pt.u,pt.v,nxt.u,nxt.v)
  return {act:'sentry',u:pt.u,v:pt.v,angle:lookAngle,lamp:night,load:false,speed:1.28}
 }
 // Sleeping shifts in tents: night shifts (~half the off-duty gang) + afternoon nap in larger camps.
 if(lay.bunks.length){
  const sleepers=[]
  if(night){
   const off=[]
   for(let i=0;i<count;i++)if(i!==sentryIdx&&i!==secondSentry)off.push(i)
   for(let k=0;k<off.length;k++)if(off.length<=2||(k%2===0)===shift2)sleepers.push(off[k])
  }else if(nap&&count>=4){
   sleepers.push((floor(time/DAY)+seed+1)%count)
   if(count>=8)sleepers.push((floor(time/DAY)+seed+3)%count)
  }
  const slotBunk=sleepers.indexOf(index)
  if(slotBunk>=0&&slotBunk<lay.bunks.length){
   const b=lay.bunks[slotBunk]
   return {act:'sleep',u:b.u,v:b.v,angle:b.angle,bunk:b,lamp:false,load:false,speed:1.25}
  }
 }
 // Night awake off-sentry gang: warm by the fire, cook/tend, clean gear, or fetch water.
 if(night){
  const k=(slot+index+seed)%4
  if(k===0){
   const s=lay.seats[index%lay.seats.length]
   return {act:'warm',u:s.u,v:s.v,angle:faceLocal(c,s.u,s.v,lay.fire.u,lay.fire.v),lamp:false,load:false,speed:1.15}
  }
  if(k===1){
   const s=lay.seats[(index+1)%lay.seats.length]
   return {act:'clean',u:s.u,v:s.v,angle:faceLocal(c,s.u,s.v,lay.fire.u,lay.fire.v),lamp:false,load:false,speed:1.15}
  }
  if(k===2){
   const c0=lay.cook[sub%2]
   return {act:'cook',u:c0.u,v:c0.v,angle:faceLocal(c,c0.u,c0.v,c0.f.u,c0.f.v),lamp:false,load:false,speed:1.15}
  }
  const leg=sub%2,w=lay.water[leg]
  return {act:'water',u:w.u,v:w.v,angle:faceLocal(c,w.u,w.v,lay.water[1-leg].u,lay.water[1-leg].v),lamp:false,load:false,speed:1.22}
 }
 // Meal times: 1 cook + seated eaters together + cards/chop/carry/water for larger gangs.
 if(meal){
  const rank=(index+seed)%max(1,count)
  if(rank===1||count===2){
   const c0=lay.cook[sub%2]
   return {act:'cook',u:c0.u,v:c0.v,angle:faceLocal(c,c0.u,c0.v,c0.f.u,c0.f.v),lamp:false,load:false,speed:1.2}
  }
  if(rank===2||rank===3){
   const s=lay.seats[(rank-2)%lay.seats.length]
   return {act:'eat',u:s.u,v:s.v,angle:faceLocal(c,s.u,s.v,s.f.u,s.f.v),lamp:false,load:false,speed:1.2}
  }
 }
 // Daytime chores rotating every 24s slot: cards, chop, clean, quarrel, carry, water, cook, eat.
 const roles=['cook','chop','clean','carry','water','cards','cards','quarrel','quarrel']
 const pick=roles[(index+slot+seed)%roles.length]
 if(pick==='cards'){
  const side=(index+seed)%2,s=lay.cards[side]
  return {act:'cards',u:s.u,v:s.v,angle:faceLocal(c,s.u,s.v,s.f.u,s.f.v),lamp:false,load:false,speed:1.22}
 }
 if(pick==='quarrel'){
  const side=(index+seed)%2,q=lay.quarrel[side]
  return {act:'quarrel',u:q.u,v:q.v,angle:faceLocal(c,q.u,q.v,q.f.u,q.f.v),lamp:false,load:false,speed:1.25}
 }
 if(pick==='chop'){
  const ch=lay.chop[sub%2]
  return {act:'chop',u:ch.u,v:ch.v,angle:faceLocal(c,ch.u,ch.v,ch.f.u,ch.f.v),lamp:false,load:false,speed:1.2}
 }
 if(pick==='clean'){
  const s=lay.seats[(index+seed)%lay.seats.length]
  return {act:'clean',u:s.u,v:s.v,angle:faceLocal(c,s.u,s.v,s.f.u,s.f.v),lamp:false,load:false,speed:1.18}
 }
 if(pick==='carry'){
  const leg=(sub+index)%2,a=lay.carry[leg],b=lay.carry[1-leg]
  return {act:'carry',u:a.u,v:a.v,angle:faceLocal(c,a.u,a.v,b.u,b.v),lamp:false,load:leg===1,speed:1.26}
 }
 if(pick==='water'){
  const leg=(sub+index)%2,a=lay.water[leg],b=lay.water[1-leg]
  return {act:'water',u:a.u,v:a.v,angle:faceLocal(c,a.u,a.v,b.u,b.v),lamp:false,load:false,speed:1.24}
 }
 const c0=lay.cook[sub%2]
 return {act:'cook',u:c0.u,v:c0.v,angle:faceLocal(c,c0.u,c0.v,c0.f.u,c0.f.v),lamp:false,load:false,speed:1.2}
}

// Rough map and notice strength description for any bandit camp, hideout, stronghold or anchorage.
export function campStrength(c,state){
 if(c.berths){
  const ships=c.berths.filter((_,i)=>!state?.lost?.[i]).length||c.berths.length
  return `Pirate anchorage, ${ships} ${ships===1?'ship':'ships'}`
 }
 const n=c.members?.length||c.guards||3
 if(c.size===2)return `Stronghold, about ${n}`
 if(c.size===1)return `Hideout, about ${n}`
 return `Bandit camp, about ${n}`
}
