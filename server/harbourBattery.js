import {gunAt,silent} from '../shared/harbourBattery.js'
import {range,bearing} from '../shared/navy.js'
import {reportCrime} from './reputation.js'

export function strikeBattery(world,b){
 if(b.alt>4||!world.atlas.source)return false
 const {w,atlas}=world
 for(const port of atlas.ports){
  if(Math.abs(port.x-b.x)>130||Math.abs(port.z-b.z)>130)continue
  const at=gunAt(atlas,port)
  if(!at||range(b,at)>2.8)continue
  const all=w.fleet.batteries??={},o=all[port.id]??={}
  if(silent(o,w.time))return false
  const p=world.active.get(b.gunner||b.id)
  if(!(o.hit>w.time-90)){
   o.damage=0
   if(p)reportCrime(world,p,port,'piracy',12,2)
  }
  o.hit=w.time;o.damage+=b.dmg
  if(o.damage>=58){
   o.until=w.time+300
   world.msg(port.name+' battery silenced for five minutes.','hull',b.id)
  }
  return true
 }
}
export function train(world,port,to){
 const {w}=world,at=gunAt(world.atlas,port)
 if(!at)return
 const all=w.fleet.batteries??={},o=all[port.id]??={}
 if(silent(o,w.time)||o.reload>w.time)return
 o.yaw=bearing(at,to);o.reload=w.time+3.6
 return {x:at.x,z:at.z,y:at.y+1.45,battery:true}
}
