import {charted} from '../shared/barges.js'
import {footpaths} from '../server/footpaths.js'
// A working settlement built through the survey rules. Only the construction
// and arrival waits are shortened. The crews still have to walk every load.
import assert from 'node:assert/strict'
import {outpostError} from '../shared/lakeside.js'
import {tickHolds} from '../server/holds.js'
import {resourcesAt} from '../shared/industry.js'
import {moorage} from '../shared/works.js'
import {yearStartFor} from '../shared/season.js'
const {sin,cos,PI,hypot,round}=Math
export function run(world,seconds,until){
 for(let i=0;i<10*seconds;i++){
  world.w.time=round((world.w.time+.1)*10)/10
  tickHolds(world)
  if(until?.())return true
 }
 return false
}
// The nickel ridge, clear of the houses along the West Arm road.
export const ridgeTown=[-39710,-234]
export function industryTown(world,p,ridge=false){
 const {w,atlas:H}=world,V=w.province,[X,Z]=ridge?ridgeTown:[-18321,2187]
 w.time=300;w.yearStart=yearStartFor(w.time,7,5);p.shipless=false
 p.ship.active=false;p.goods.wood=20
 const put=({kind,x,z,r=0})=>{
  p.travel={x:x+5,y:H.height(x+5,z+6),z:z+6,yaw:0,pitch:0,steps:0}
  const n=V.builds.length
  world.action(p,{type:'expedition',op:'plan',kind,x,z,r})
  assert.ok(V.builds.length>n,kind+' at '+x+', '+z)
  const b=V.builds.at(-1)
  b.done=true;b.count=b.total;b.paid={...b.cost}
  return b
 }
 put({kind:'camp',x:X,z:Z})
 const h=V.holds.at(-1),d=V.hearths[h.id]
 h.grade=3;h.name=ridge?'West Arm Ridge':'Iron Harbour'
 Object.assign(d.stock,{wood:450,stone:240,ore:90,food:98,gold:60})
 function yard(kind){
  for(let q=9;q<75;q+=2)for(let i=0;i<20;i++){
   const b={kind,x:round(X+q*sin(i*PI/10)),z:round(Z+q*cos(i*PI/10)),r:0}
   if(!outpostError(V,H,b)&&(kind!=='mine'||resourcesAt(H,b,h,V,w.time).ready.nickel))return put(b)
  }
  assert.fail('No site for '+kind)
 }
 function dock(){
  const spots=[]
  for(let x=X-108;x<X+108;x+=2)for(let z=Z-108;z<Z+108;z+=2)if(hypot(x-X,z-Z)<108&&H.height(x,z)>.05&&H.height(x,z)<1.7)for(let r=0;r<4;r++){
   const b={kind:'wharf',x,z,r}
   if(!outpostError(V,H,b))spots.push({...b,...moorage(b,H)})
  }
  // A cove cuts into some of these shores. The carriers have to walk there.
  const walk=footpaths(H,V,{x:X,z:Z})
  return put(spots.sort((a,b)=>a.jetty-b.jetty).find(q=>walk.way({x:X,z:Z+3},q,3)&&charted(H.source||H,q,H.ports.find(p=>p.id==='elm'))))
 }
 const wharf=!ridge&&dock(),mine=yard('mine'),foundry=yard('smelter'),lumber=yard('woodyard')
 yard('store');yard('cabin');yard('cabin')
 run(world,400,()=>{d.next=0;if(d.boat){d.boat.in=Math.min(d.boat.in,w.time);d.boat.stay=0}return d.folk.length>=4})
 assert.ok(d.folk.length>=4,'settlers')
 d.next=1e9
 const order=(op,a,who=p)=>world.action(who,{type:'hold',op,hold:h.id,...a})
 const crew=[mine,foundry,wharf,lumber]
 d.folk.forEach((q,i)=>order('assign',{id:q.id,to:crew[i]?.id||0}))
 w.time=500;run(world,1)
 return {h,d,mine,foundry,lumber,wharf,order,yard}
}
