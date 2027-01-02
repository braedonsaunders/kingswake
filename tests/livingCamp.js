// The raid card supplies a real hearth, houses, jobs, kin and six arrivals.
// Bring a shepherd's household to that very same fire.
import {starts,placePlayer} from '../server/starts.js'
import {checkIce} from '../server/ice.js'
import {yearStartFor} from '../shared/season.js'
import {vehicle} from '../shared/transport.js'
import {keptAnimal} from '../shared/keptAnimals.js'
import {nestAt} from '../shared/campHens.js'
import {tickHolds} from '../server/holds.js'
import {tickCompanions} from '../server/companions.js'
import {tickFlocks} from '../server/flocks.js'
import {tickTransport} from '../server/transport.js'

export function evening(world,p,r){
 const {w,atlas}=world,v=w.province,start=starts.get('raid')
 w.time=1440;w.yearStart=yearStartFor(w.time,7,9);checkIce(world)
 placePlayer(world,p,0,start);placePlayer(world,r,1,start)
 const h=v.holds[0],d=v.hearths[h.id],b=v.builds.find(o=>o.kind==='camp'),n=nestAt(b)
 const spot=(dx,dz,yaw=0)=>({x:h.x+dx,z:h.z+dz,y:atlas.height(h.x+dx,h.z+dz),yaw,pitch:-.28,steps:0})
 d.raidAt=d.next=d.callAt=1e8
 p.travel=spot(n.x-h.x,n.z-h.z+2.46)
 r.travel=spot(.12,4.84,-.5)
 p.goods.grain=r.goods.grain=4
 world.action(p,{type:'livestock',op:'hens',id:b.id})
 b.roost.eggs=4
 const horse=vehicle(++w.serial,'horse',p.id,spot(1.85,3.46,-Math.PI/2))
 v.vehicles[horse.id]=horse
 world.action(p,{type:'transport',op:'nameHorse',id:horse.id,name:'Sorrel'})
 p.companion={...keptAnimal(++w.serial,p,'dog',0,spot(-2.87,3.98,2)),wait:true}
 p.flock={heads:[[3.6,-3.75],[4.95,-3.9],[6.3,-3.8]].map(([x,z],i)=>({...keptAnimal(++w.serial,p,'sheep',.15+i*.3,spot(x,z)),r:.4}))}
 return {h,b,d,v,n,horse}
}
export function advanceCamp(world,seconds,visit){
 const {w}=world
 for(let i=0;i<seconds*10;i++){
  w.time=Math.round(10*w.time+1)/10
  tickTransport(world);tickHolds(world);tickCompanions(world);tickFlocks(world)
  visit?.(w.time)
 }
}
