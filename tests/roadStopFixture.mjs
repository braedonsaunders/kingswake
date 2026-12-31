// Stop the procession long enough to walk up to the saddle from the side.
import {World} from '../server/world.js'
import {journeys} from '../shared/wayfarers.js'
import {start} from '../server/wayfarers.js'
const tick=World.prototype.tick
World.prototype.tick=function(...args){
 if(!this.stoppedForTest&&this.active.size){
  for(const p of this.active.values()){
   if(!p.travel)continue
   for(const j of journeys){
    if(!['doctor','pack'].includes(j.role))continue
    const a=start(j,605)
    if(Math.hypot(p.travel.x-a.v.x,p.travel.z-a.v.z)>4)continue
    a.v.v=0;a.pause=this.w.time+80
    this.stoppedForTest=true;this.traffic=new Map([[j.id,a]])
   }
  }
 }
 return tick.apply(this,args)
}
