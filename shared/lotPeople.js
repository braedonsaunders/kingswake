// The surveyed streets use the normal population driver, including the
// server's stops and witnesses. No second roll of people in a save or a
// simulation of the part of the city nobody can see.
import {gameScope} from './gameScope.js'
import {lotsNear,lotCuts,groveRevision} from './lots.js'
import {lotWorld} from './lotPlan.js'
import {lotKin} from './lotKeeper.js'
import {lotShop} from './lotShops.js'
import {track} from './roads.js'
import {dayRounds,streetPath,lotPose} from './lotRounds.js'

const {floor,hypot,min,imul}=Math
const dwelling=l=>l.kind==='house'||l.kind==='row'||l.kind==='farm'
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z)
const localPeople=new WeakMap()
const outfits=['docker','sailor','rover','clerk','smith','merchant']
const dresses=['goodwife','deckhand','maid']

function relation(lot,i){
 const seed=imul(lot.seed^(i+1)*0x9e3779b9,0x85ebca6b)>>>0
 const kid=i===2,old=i===1&&(seed>>>18)%5===0
 const female=kid?seed&32:!!(lot.seed&64)!==!!i
 const sex=female?'f':'m',age=kid?8+seed%6:old?61+seed%14:21+seed%35
 const as=kid?female?'lass':'lad':old?female?'crone':'elder':female?dresses[seed%dresses.length]:outfits[seed%outfits.length]
 const name=lotKin(lot,i,sex),key=lot.id+'.kin'+i
 return {key,id:key,home:lot,member:i,seed,kid,age,sex,as,people:lot.people,name,generated:true,
  role:kid?'child':old?'elder':lot.kind==='farm'?'farmer':seed&8?'porter':as,
  size:kid?.69+(age-8)*.018:(female?.92:.96)+(seed%9)*.012,armed:false}
}

// Reuse a small frontage survey across neighbouring doors. A delivery is
// never longer than a city block, or across an unbuilt stretch of country.
function block(lot,cache){
 const x=floor(lot.x/32)*32+16,z=floor(lot.z/32)*32+16,k=x+z*131072
 let list=cache.blocks.get(k)
 if(!list){
  list=lotsNear(x,z,89)
  if(cache.blocks.size>=200)cache.blocks.delete(cache.blocks.keys().next().value)
  cache.blocks.set(k,list)
 }
 return list
}
const d2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2
const trade=l=>l.kind==='market'||l.kind==='shop'||l.kind==='workshop'
// A table in the inn, two places at the counter, or a delivery on either
// side of a neighbour's path. Reserve the places from the far end, so
// two families meeting there never occupy the same spot.
function appointment(to,home,cache){
 let seats=cache.guests.get(to)
 if(!seats){
  seats=new Map()
  const homes=block(to,cache).filter(h=>h.id!==to.id&&dwelling(h)&&d2(h,to)<=66**2)
  homes.sort((a,b)=>d2(a,to)-d2(b,to)||(a.id<b.id?-1:1))
  for(const h of homes){
   if(!streetPath(h,to,0,track))continue
   seats.set(h.id,seats.size)
   if(seats.size===(trade(to)?8:4))break
  }
  cache.guests.set(to,seats)
 }
 return seats.get(home.id)
}

function neighbours(home,cache){
 const work=[],market=[],inn=[]
 if(distance(home,home.road)<=32)for(const to of block(home,cache)){
  if(to.id===home.id||d2(home,to)>66**2)continue
  if(to.kind==='inn')inn.push(to)
  else if(trade(to))market.push(to)
  else work.push(to)
 }
 const byId=(a,b)=>a.id<b.id?-1:1
 work.sort(byId);market.sort(byId);inn.sort(byId)
 return p=>{
  function choose(options){
   for(let i=0;i<options.length;i++){
    const index=((p.seed>>>7)+i)%options.length,to=options[index]
    const points=streetPath(home,to,(p.seed%7)*.09,track,p)
    if(!points)continue
    const seat=appointment(to,home,cache)
    if(seat==null)continue
    if(options===work){
     // Leave room at the gate for somebody coming the other way.
     const x=(seat&1?-1:1)*(seat<2?1.12:2.05)
     const stop=lotWorld(to,x,to.d/2+to.set+.38)
     if(!track(stop.x,stop.z,-.18))continue
     points[points.length-1]=stop
     work.splice(index,1)
    }
    return {to,seat,points}
   }
  }
  return {work:choose(work),market:p.member===0?choose(market):null,inn:p.member===0?choose(inn):null}
 }
}

function household(lot,cache){
 const people=[],shop=lotShop(lot)
 if(shop){
  const c=shop.counters[0],keeper=c.keeper
  people.push({...keeper,key:c.key,id:c.key,role:'vendor',walk:false,shop,home:lot,
   counter:{...lotWorld(lot,c.x,c.z-c.reach),floor:lot},armed:!!c.armed})
 }
 if(dwelling(lot)){
  const farm=lot.kind==='farm',family=neighbours(lot,cache)
  const count=farm?3:lot.tier===3?2:lot.seed%3?1:2
  for(let i=0;i<(count===2&&lot.seed%7===0?3:count);i++){
   const p=relation(lot,i)
   p.day=dayRounds(p,lot,family(p))
   // A window can exclude a whole family without posing them. Include
   // intermediate bends, the end of the approach and indoor seats.
   let x0=lot.x,x1=lot.x,z0=lot.z,z1=lot.z
   for(const slot of p.day)for(const {b} of slot.route.edges){
    x0=Math.min(x0,b.x);x1=Math.max(x1,b.x);z0=Math.min(z0,b.z);z1=Math.max(z1,b.z)
   }
   p.bounds={x0,x1,z0,z1}
   people.push(p)
  }
 }
 return people
}

// Use a small moving window. The longest errand is 66 m from home.
// Only the current neighbourhood, plus people who can walk into it, is
// considered for fights. Sleeping families need no per-frame allocation.
function neighbourhood(atlas){
 // Loading a distant immutable sheet must not restart every street on
 // the server. A replaced survey or a new clearing in this lake must.
 const scope=gameScope()||atlas,cuts=lotCuts()
 let cache=localPeople.get(scope)
 if(!cache||cache.revision!==groveRevision||cache.cuts!==cuts){
  cache={revision:groveRevision,cuts,blocks:new Map(),homes:new WeakMap(),guests:new WeakMap(),windows:new Map(),approach:new WeakMap()}
  localPeople.set(scope,cache)
 }
 return cache
}
function familyOf(lot,cache){
 let family=cache.homes.get(lot)
 if(!family)cache.homes.set(lot,family=household(lot,cache))
 return family
}

// Survey the next stretch a few doors at a time. Keep the synchronous
// lookup for a shot or a greeting on the very tick of arrival.
export function approachWard(atlas,player,q){
 const cache=neighbourhood(atlas)
 let job=cache.approach.get(player)
 if(!job||d2(job,q)>16**2){
  job={x:q.x,z:q.z,index:0,lots:lotsNear(q.x,q.z,198)}
  cache.approach.set(player,job)
  return
 }
 if(job.index===job.lots.length)return
 const end=performance.now()+.08
 do{
  familyOf(job.lots[job.index++],cache)
 }while(job.index<job.lots.length&&performance.now()<end)
}
function roster(w,atlas,q,reach){
 const cache=neighbourhood(atlas)
 const r=min(80,reach),x=floor(q.x/16)*16+8,z=floor(q.z/16)*16+8
 const key=x+','+z+','+r
 let group=cache.windows.get(key)
 if(!group){
  group=[]
  for(const lot of lotsNear(x,z,r+90)){
   for(const p of familyOf(lot,cache)){
    const b=p.bounds
    if(b?(Math.max(0,b.x0-x,x-b.x1)**2+Math.max(0,b.z0-z,z-b.z1)**2>(r+17)**2):distance(p.counter,{x,z})>r+12)continue
    group.push(p)
   }
  }
  if(cache.windows.size>=10)cache.windows.delete(cache.windows.keys().next().value)
  cache.windows.set(key,group)
 }
 return group
}

export const wardCast={id:'ward',range:80,yaw:0,x:0,z:0,y:0,c:1,s:0,people:[],roster,pose:lotPose}
