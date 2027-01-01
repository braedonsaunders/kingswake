import {crowns} from '../shared/purse.js'
import {haulHere,endById,amount,regular} from '../shared/haulage.js'
import {roadThreat} from '../shared/marches.js'
import {ours} from '../shared/clans.js'
import {give} from './goods.js'
// Loads carried by road. The offer is worked out the same way on both sides, so
// all that is asked for is "this one".
const clear=(world,p)=>{for(const v of Object.values(world.w.province.vehicles||{}))if(v.load?.by===p.id)delete v.load}
export function haulAction(world,p,a){
 const {w,atlas}=world,q=p.travel,say=(text,sound='',id=p.id)=>world.msg(text,sound,id)
 if(!q||p.hp<=0||p.down||p.flight||p.soar)return
 // A little more room than the prompt has, for whoever is still walking.
 const o=haulHere(atlas,w,p,q,6);if(!o||o.op!==a.op)return
 if(roadThreat(w,q))return say('Not in the middle of a fight')
 if(o.op==='load'){
  clear(world,p)
  const {from,to,k,n,pay}=o.haul,end=endById.get(to)
  p.haul={from,to,k,n,pay,ride:o.cart.id};o.cart.load={by:p.id,k,n}
  p.waypoint={x:end.x,z:end.z,name:amount(k,n)+' for '+end.name}
  return say('Loaded '+amount(k,n)+'. '+end.name+' pays '+crowns(pay),'barrel')
 }
 const {from,to,k,n,pay}=p.haul,end=o.end
 clear(world,p);delete p.haul
 if(p.waypoint&&Math.hypot(p.waypoint.x-end.x,p.waypoint.z-end.z)<1)p.waypoint=null
 p.hauls={...p.hauls,[to]:(p.hauls?.[to]||0)+1};p.hauled={from,to}
 // Whoever of the clan came along did half of the lifting, and is paid like the driver.
 const crew=[p,...[...world.active.values()].filter(f=>f!==p&&ours(f.id,p)&&f.hp>0&&f.travel&&Math.hypot(f.travel.x-end.x,f.travel.z-end.z)<45)]
 for(const f of crew){give(f,{gold:pay});say('Delivered '+amount(k,n)+' to '+end.name+'. '+crowns(pay)+(crew.length>1?' each':''),'coin',f.id)}
 const more=Math.round(regular(p,to)*100)
 say(end.name+' pays you '+more+'% more from now on','')
}
