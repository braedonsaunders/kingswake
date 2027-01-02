// Whatever a person is at when they are not on their feet, so that whoever is
// with them sees it too. A place on a bench takes one.
import {untie,crossLine} from './wonders.js'
import {leavePair,tickPair,treadCartInput,sawInput,diveInput,churnInput} from './pair.js'
import {tell} from './places.js'
const {hypot}=Math,kinds=new Set(['sit'])
export function doingAction(world,p,a){
 if(!a.k){leavePair(world,p,'step');untie(world,p);delete p.doing;return}
 if(a.k==='pump'&&p.doing?.k==='dive'){diveInput(world,p,'pump',tell);return}
 if(a.k==='haul'&&p.doing?.k==='dive'){diveInput(world,p,'haul',tell);return}
 if(a.k==='salvage'&&p.doing?.k==='dive'){diveInput(world,p,'salvage',tell);return}
 if(a.k==='pump'||a.k==='brake'){treadCartInput(world,p,a.k,a.on);return}
 if(a.k==='pull'){sawInput(world,p,tell);return}
 if(a.k==='pedal'&&p.doing?.k==='churn'){churnInput(world,p,tell);return}
 if(!kinds.has(a.k)||![a.x,a.y,a.z,a.yaw].every(Number.isFinite)||!p.travel||p.down||p.hp<=0||p.flight)return
 const q=p.travel;if(hypot(a.x-q.x,a.z-q.z)>3.2||Math.abs(a.y-q.y)>2.2)return
 const by=[...world.active.values()].find(o=>o!==p&&o.doing&&hypot(o.doing.x-a.x,o.doing.z-a.z)<.5&&Math.abs(o.doing.y-a.y)<.6)
 if(by){world.emit({type:'doing',op:'taken',only:p.id});return world.msg(by.name+' is sitting there','',p.id)}
 leavePair(world,p,'step')
 p.doing={k:a.k,x:a.x,y:a.y,z:a.z,yaw:a.yaw,...(a.table?{table:1}:{})}
}
export function tickDoing(world){
 tickPair(world,tell,crossLine)
 for(const p of world.active.values()){
  const d=p.doing;if(!d)continue
  const q=p.travel,lim=d.k==='dive'?6.5:3.4
  if(d.track?.skiff&&q?.row!==d.track.skiff||d.track&&world.w.time>=d.track.until||!q||p.down||p.hp<=0||p.flight||p.soar||hypot(d.x-q.x,d.z-q.z)>lim){leavePair(world,p,'walk');untie(world,p);delete p.doing}
 }
}
