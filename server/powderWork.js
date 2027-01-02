import {build,outside,park} from './flotilla.js'
import {design,hulls} from '../shared/navy.js'
import {district} from '../shared/streets.js'
import {shores} from '../shared/harbors.js'
import {gun,proofJob,keelHulls} from '../shared/powderWork.js'
import {lakeDay} from '../shared/season.js'

// The proof ball is a range effect. A passing canoe cannot be hurt and
// neither the watch nor a ship's gun crew will return fire on the town.
function event({w,atlas},kind){
 const f=w.fleet,d=district(atlas,shores.elm),shot=kind==='gun'
 const muzzle={...d.world(gun.x,gun.z+(shot?2.1:78.1)),y:shot?gun.y+1.25:0,id:0}
 const data=shot?{yaw:Math.PI+d.yaw,weapon:'round',bank:'deck',i:0}:{kindOf:'round'}
 f.events.push({...muzzle,n:++f.seq,t:w.time,kind,proof:true,...data})
 if(f.events.length>60)f.events.shift()
}
export function prove(world){
 event(world,'gun')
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
  event(world,'splash')
 }
}

export function launch(world,p,id){
 const ws=world.w.workshop,owner=p.own||p.ship,name=p.jobs.done[id].e
 const proof=id===proofJob,hull=proof?'brig':keelHulls[name]
 if(proof){
  ws.blackPowder=true
  ws.known.locks=true
 }else ws.keelLaid=true
 // A returning owner keeps the exact vessel, hold and crew. Only
 // commission a fresh hull if there isn't one already in the fleet.
 const existing=owner.hull===hull?owner:p.ships.find(s=>s.hull===hull)
 if(existing){
  if(proof){
   existing.powder=true
   if(owner.plans?.[hull])owner.plans[hull].powder=true
  }
  world.msg('Your '+hulls[hull].name+' keeps her name and crew.','page',p.id)
  return
 }
 const port=world.atlas.ports.find(o=>o.id===(proof?'elm':'powder'))
 const s=build(p,{hull,name},port)
 if(proof)s.powder=true
 if(!outside(world,s,port))park(world,p,s,port)
 p.ships.push(s)
 if(!owner.owned.includes(hull))owner.owned.push(hull)
 if(!owner.known.includes(port.id))owner.known.push(port.id)
 ;(owner.plans??={})[hull]??=design(s)
 delete p.shipless
}
