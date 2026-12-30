// Whatever a person is at when they are not on their feet, so that whoever is
// with them sees it too. A place on a bench takes one.
import {untie} from './wonders.js'
const {hypot}=Math,kinds=new Set(['sit'])
export function doingAction(world,p,a){
 if(!a.k){untie(world,p);delete p.doing;return}
 if(!kinds.has(a.k)||![a.x,a.y,a.z,a.yaw].every(Number.isFinite)||!p.travel||p.down||p.hp<=0||p.flight)return
 const q=p.travel;if(hypot(a.x-q.x,a.z-q.z)>3.2||Math.abs(a.y-q.y)>2.2)return
 const by=[...world.active.values()].find(o=>o!==p&&o.doing&&hypot(o.doing.x-a.x,o.doing.z-a.z)<.5&&Math.abs(o.doing.y-a.y)<.6)
 if(by){world.emit({type:'doing',op:'taken',only:p.id});return world.msg(by.name+' is sitting there','',p.id)}
 p.doing={k:a.k,x:a.x,y:a.y,z:a.z,yaw:a.yaw,...(a.table?{table:1}:{})}
}
export function tickDoing(world){
 for(const p of world.active.values()){
  const d=p.doing;if(!d)continue
  const q=p.travel;if(d.track?.skiff&&q?.row!==d.track.skiff||d.track&&world.w.time>=d.track.until||!q||p.down||p.hp<=0||p.flight||p.soar||hypot(d.x-q.x,d.z-q.z)>3.4){untie(world,p);delete p.doing}
 }
}
