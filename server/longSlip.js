import {aimGrove} from '../shared/grove.js'
import {distance} from '../shared/rules.js'
import {slipOf} from '../shared/skiffs.js'
import {pine,punt,winch,sling} from '../shared/longSlip.js'
import {diveBed,portFinds} from '../shared/dives.js'
import {beside} from './together.js'

const onFoot=q=>q&&!q.swim&&!q.row&&!q.deck&&!q.ride&&!q.aboard
export const atRig=(q,which)=>onFoot(q)&&Math.abs(q.y+1.2)<.45&&distance(q,which)<=which.r
const callouts=new WeakMap()
export function inviteHand(world,p,id){
 if(!atRig(p.travel,winch))return
 const t=world.w.time
 let last=callouts.get(p)
 if(!last)callouts.set(p,last=new WeakMap())
 for(const o of beside(world,p,45)){
  if(last.get(o)>t)continue
  last.set(o,t+5)
  world.emit({type:'job',op:'sling',only:o.id,id,by:p.id,name:p.name,until:t+6})
 }
}
export function signalHand(world,p,other){
 world.msg(other.name+' set the sling. Drive the peg on your side of the keel.','page',p.id)
 world.msg('Sling fast. '+p.name+' can drive the peg at the west joint.','page',other.id)
}
export function yardWork(world,p,step){
 const q=p.travel,v=world.w.province
 if(!onFoot(q))return 'Step out onto the boards first.'
 if(step.floor!=null&&Math.abs(q.y-step.floor)>.55)return step.floor<0?'Go down the steps inside the dock.':'Go up the staging first.'
 if(step.pattern){
  if(v.felled?.[pine.id])return
  if(Math.sin(q.yaw)>-.72||aimGrove(world.atlas.source||world.atlas,q,v.felled)?.id!==pine.id)
   return 'Stand east of the white pine and look west at its trunk.'
 }
 if(step.launch){
  const id=step.launch
  if(v.damageAtSea?.['r'+id]?.sunk!=null)return 'The yard is bringing her back up. Try again in two minutes.'
  if([...world.active.values()].some(o=>o.travel?.row===id))return 'Another crew has the oars. Wait for them to step out.'
  const {x,z,yaw}=slipOf(world.atlas,id)
  ;(v.skiffs??={})[id]={x,z,yaw,y:0,at:world.w.time,v:0,l:0,r:0,...(id===punt&&{bilge:88})}
 }
}
const chest=portFinds.find(o=>o.id==='drift')
export function yardReach(world,p,step){
 const q=p.travel,v=world.w.province
 if(!q)return false
 if(step.row){
  const boat=v.skiffs?.[step.row]
  if(!boat||q.row!==step.row||distance(q,boat)>3.2||step.bail&&boat.bilge)return false
 }
 if(step.foot&&!onFoot(q)||step.floor!=null&&Math.abs(q.y-step.floor)>.44)return false
 if(step.surface&&(!q.swim||q.depth>.18))return false
 if(step.lamp&&p.tool!=='lantern'||step.inside&&(!onFoot(q)||q.y>2))return false
 if(step.fell&&!v.felled?.[pine.id])return false
 // The empty ring is a valid source after any crew has lifted the dues.
 // A buried chest must not require digging up another player's fill.
 if(step.dues&&!world.w.salvage?.drift&&diveBed(world.atlas,chest)!=null)return false
 return true
}
export {winch,sling}
