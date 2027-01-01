import {build,outside,park} from './flotilla.js'
import {design} from '../shared/navy.js'
import {gun,mark} from '../shared/powderWork.js'
import {lakeDay} from '../shared/season.js'

// The proof ball is a range effect. A passing canoe cannot be hurt and
// neither the watch nor a ship's gun crew will return fire on the town.
const muzzle={...mark(gun.x,gun.z+2.1),y:gun.y+1.25,id:0}
function event({w},kind,data){
 const f=w.fleet
 f.events.push({...muzzle,n:++f.seq,t:w.time,kind,proof:true,...data})
 if(f.events.length>60)f.events.shift()
}
export function prove(world){
 event(world,'gun',{yaw:Math.PI,weapon:'round',bank:'deck',i:0})
 ;(world.proofs??=[]).push(world.w.time+1.4)
}
export function proofClock(world){
 const t=world.w.time,day=t%lakeDay
 // 06:12 at time zero. The clock ticks in tenths, including during sleep.
 if((day>=380&&day<380.1||day>=980&&day<980.1)&&world.lastProof!==Math.floor(t)){
  world.lastProof=Math.floor(t)
  prove(world)
 }
 while(world.proofs?.[0]<=t){
  world.proofs.shift()
  event(world,'splash',{z:muzzle.z+76,kindOf:'round'})
 }
}

export function launchBrig(world,p,name){
 const ws=world.w.workshop,owner=p.own||p.ship
 ws.blackPowder=true
 ws.known.locks=true
 delete ws.needsKeel
 // Never swap out a selected ship, a passenger's captain, or a brig which
 // already has a crew or cargo. Like a prize she goes into Ships at once.
 if(owner.hull==='brig'||p.ships.some(s=>s.hull==='brig')){
  world.msg('Your brig keeps her name and crew. Rusk takes the new one for the yard.','page',p.id)
  return
 }
 const port=world.atlas.ports.find(o=>o.id==='powder')
 const s=build(p,{hull:'brig',name},port)
 s.powder=true
 if(!outside(world,s,port))park(world,p,s,port)
 p.ships.push(s)
 if(!owner.owned.includes(s.hull))owner.owned.push(s.hull)
 if(!owner.known.includes(port.id))owner.known.push(port.id)
 ;(owner.plans??={})[s.hull]=design(s)
 delete p.shipless
}
