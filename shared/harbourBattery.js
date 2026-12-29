import {headOf} from './ferries.js'
const plans=new WeakMap()
// The outside corner leaves the centre of the pier free for the gangplank.
export function gunAt(chart,port){
 if(!chart.source||!port||port.own)return
 let all=plans.get(chart)
 if(!all)plans.set(chart,all=new Map())
 if(!all.has(port.id)){
  const head=headOf(chart,port.id)
  if(!head)return
  const {D,front}=head,p=D.world(2.41,front-1.57),ahead=D.world(2.41,front)
  const yaw=Math.atan2(ahead.x-p.x,p.z-ahead.z)
  all.set(port.id,{...p,y:D.level(2.41,front-1.57),yaw,id:port.id})
 }
 return all.get(port.id)
}
export const silent=(b,time)=>b?.until>time
