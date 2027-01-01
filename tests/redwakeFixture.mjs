// Reposition a single visitor on a disposable lake. All footing, ice,
// target selection, controls and checks still run in the game.
import {World} from '../server/world.js'
import {tendHouse} from '../server/redwake.js'
import {iceClock} from '../shared/ice.js'
import {housePose} from '../shared/driftingHouse.js'
import {movingToWorld,syncMovingSiteRide} from '../shared/movingSites.js'
import {siteFloor} from '../shared/sites.js'
import {yearStartFor} from '../shared/season.js'
import {plot} from '../shared/navy.js'
import {orders} from '../shared/orders.js'
import {readJob,stepTarget} from '../shared/jobs.js'

export function visitor(world,p,{time,month=7,x,z,u=0,v=0,pitch=0,completed=6,job,s=0,b=[],pier=false,port='elm',height}){
 const {w,atlas}=world,book=p.jobs,state=w.province.sites.state
 w.time=time
 w.yearStart=yearStartFor(time,month,8)
 iceClock(atlas,w,plot)
 tendHouse(world)
 if(job)completed=orders.redwake.quests.indexOf(job)
 book.orders={redwake:{state:'joined',standing:completed}}
 for(const id of orders.redwake.quests)delete book.done[id]
 for(const id of orders.redwake.quests.slice(0,completed))book.done[id]={b:[]}
 if(completed>=3)w.province.jobs.changes['red.wake']={place:'drifting-house'}
 else delete w.province.jobs.changes['red.wake']
 book.track=job||''
 book.open=job?{[job]:{s,b,t:time,n:0}}:{}
 book.rev++
 const pose=housePose(time,state)
 const dest=pier&&stepTarget(readJob(job,book),time,w,p.id)
 const point=(x,z)=>pier?{x:dest.x+x,z:dest.z+z}:movingToWorld(x,z,pose)
 const from=point(x,z),look=point(u,v)
 const yaw=Math.atan2(look.x-from.x,from.z-look.z)
 let y=height??(pier?1.29:siteFloor(from.x,from.z,2,1,time,state))
 if(!Number.isFinite(y))y=month===1?.075:-.59
 p.district=pier?port:''
 p.ship.active=false;p.atYard=false
 p.travel={...from,y,yaw,steps:0,pitch,...y<0?{swim:true,depth:0}:{}}
 syncMovingSiteRide(p.travel,time,state)
}
let lake
const add=World.prototype.add
World.prototype.add=function(...args){lake=this;return add.apply(this,args)}
process.on('message',({red})=>{
 if(!red||!lake)return
 for(const p of lake.active.values()){
  visitor(lake,p,red)
  lake.emit({type:'expedition',only:p.id,travel:p.travel,atYard:false,district:p.district})
 }
})
