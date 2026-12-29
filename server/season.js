import {iceFor,under,bearingIce} from '../shared/ice.js'
import {yearStartFor,calendar} from '../shared/season.js'
import {plot} from '../shared/navy.js'
import {safeThaw,settleRide} from './ice.js'

// Whoever would like to see January in July is shown it, and stands in it: what
// bears them is the ice they see. It is theirs alone. The date of the lake, its
// crops, its prices and everybody else's shore stay as they are.
const views=new WeakMap()
export function viewOf(world,p){
 const month=p?.preview;if(!month)return
 let all=views.get(world.atlas);if(!all)views.set(world.atlas,all={})
 const {w}=world,seen=all[month]??={w:{},ice:undefined,year:0}
 seen.w.time=w.time;seen.w.province=w.province;seen.w.yearStart=seen.year=yearStartFor(w.time,month,7)
 seen.ice=iceFor(world.atlas,seen.w,plot)
 return seen
}
export const seenBy=(world,p,fn)=>p?.preview?under(viewOf(world,p),fn):under(null,fn)
export function seasonAction(world,p,a){
 if(a.op!=='preview'||!Number.isInteger(a.month)||a.month<0||a.month>12||(p.preview||0)===a.month)return
 p.preview=a.month
 const q=p.travel,c=calendar(world.w)
 seenBy(world,p,()=>{
  settleRide(world,p)
  // Whoever was swimming where there is ice now is stood on top of it.
  if(q?.swim&&bearingIce(world.atlas,q.x,q.z))p.onIce=true
  safeThaw(world,p,true,'You were standing on ice in the preview. You have been put ashore.')
 })
 if(!a.month)world.msg(`Preview ended. It is ${c.day} ${c.name} again.`,'success',p.id)
}
