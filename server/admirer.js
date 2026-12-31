import {absent} from '../shared/citizens.js'
import {roadThreat} from '../shared/marches.js'
import {admirer} from '../shared/admirer.js'
import {townAt,nearbyGround,inDig} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'

// Keep the trail out of the save and the packet. Only the companion's
// current footfall belongs with the existing follow order.
const trails=new WeakMap()
export function walkAdmirers(world){
 for(const p of world.active.values()){
  const f=p.fan
  // Whoever has been buried stays away for days, and comes back as they came the
  // first time: in a town, on the street.
  if(f&&world.w.province.casualties?.['fan.'+p.id]?.hp===0){delete p.fan;p.fanAt=world.w.time+admirer.rest;continue}
  if(!f||f.state!=='follow'){trails.delete(p);continue}
  const q=p.travel,key='fan.'+p.id
  if(!q||p.flight||p.soar){trails.delete(p);delete f.foot;continue}
  if(absent(world.w,key)||world.w.province.casualties?.[key]?.alarm>world.w.time)continue
  // Nobody follows anybody down a shaft. They wait at the top of it.
  if(inDig(world.atlas,q,1.9)){trails.delete(p);if(f.foot)f.foot.walk=0;continue}
  let path=trails.get(p)
  if(!path){path=[];trails.set(p,path)}
  const last=path.at(-1),gap=last?Math.hypot(q.x-last.x,q.z-last.z):Infinity
  if(!q.swim&&gap>.55){
   if(gap>7)path.length=0
   path.push({x:q.x,y:q.y,z:q.z})
   if(path.length>70)path.shift()
  }
  if(f.foot&&!q.swim&&Math.hypot(f.foot.x-q.x,f.foot.z-q.z)>admirer.afar)delete f.foot
  if(!f.foot){
   if(path.length<18)continue
   f.foot=path.shift()
  }
  const a=f.foot,d=Math.hypot(a.x-q.x,a.z-q.z)
  const left=d-(roadThreat(world.w,q)?8.8:2.3)
  let budget=Math.min(left,d>7.5?.92:d>4.2?.64:.47)
  a.walk=0
  while(path.length&&budget>.001){
   const b=path[0],dx=b.x-a.x,dz=b.z-a.z,r=Math.hypot(dx,dz)
   if(r<.001){path.shift();continue}
   const step=Math.min(budget,r)
   a.x+=dx*step/r;a.z+=dz*step/r;a.y+=(b.y-a.y)*step/r
   a.yaw=Math.atan2(dx,-dz);a.walk+=step*10;budget-=step
   if(step===r)path.shift()
  }
 }
}
const send=(world,p,op)=>world.emit({type:'fan',id:p.id,op})
// One win, or one title, and there is somebody on the street who saw it.
export function tickAdmirer(world,p){
 const {w}=world,f=p.fan,q=p.travel
 if(f?.state==='dunk'&&w.time>f.at+admirer.wet){p.fan={state:'follow',wet:w.time+60};send(world,p,'wet');return}
 if(f||p.fanAt>w.time||!q||p.flight||q.swim||p.hp<=0||p.justice?.level>0||!(p.beat?.length||p.honor))return
 const town=townAt(world.atlas,q.x,q.z)
 if(!town){p.famous=0;return}
 // Not in the same breath as the title itself.
 p.famous=(p.famous||0)+1
 if(p.famous<14)return
 delete p.famous
 p.fan={state:'follow'};send(world,p,'arrive')
}
export function admirerAction(world,p,a){
 const {w,atlas}=world,q=p.travel,f=p.fan
 if(!f||!q||p.hp<=0||f.state==='dunk'||absent(w,'fan.'+p.id))return
 if(a.op==='come'){p.fan={state:'follow'}
  if(f.state==='wait'&&Math.hypot(f.x-q.x,f.z-q.z)<30)p.fan.foot={x:f.x,y:f.y,z:f.z,yaw:f.yaw}
  return send(world,p,'come')}
 if(a.op==='wait'){
  if(q.swim)return
  const near=Number.isFinite(a.x)&&Number.isFinite(a.z)&&Math.hypot(a.x-q.x,a.z-q.z)<6?a:q,y=nearbyGround(atlas,q,near.x,near.z,w.province)
  const at=y>-.4&&Math.abs(y-q.y)<1.6?{x:near.x,y,z:near.z}:{x:q.x,y:q.y,z:q.z}
  p.fan={state:'wait',...at,yaw:q.yaw};return send(world,p,'wait')
 }
 if(a.op==='home'){
  const port=atlas.ports.find(k=>k.id===admirer.home),at=district(atlas.source,port).spawn,s=p.id%5
  p.fan={state:'wait',x:at.x+Math.sin(s*2.4)*2.2,z:at.z+Math.cos(s*2.4)*2.2,y:at.y,yaw:at.yaw||0,home:true};return send(world,p,'home')
 }
 if(a.op==='view'){
  // It has to be a real edge with real water under it.
  if(f.state!=='follow'||![a.x,a.z,a.fx,a.fz].every(Number.isFinite)||Math.hypot(a.x-q.x,a.z-q.z)>14||Math.hypot(a.fx-q.x,a.fz-q.z)>12||atlas.height(a.x,a.z)>-.35)return
  const from=f.foot||{x:q.x,y:q.y,z:q.z},edge=nearbyGround(atlas,from,a.fx,a.fz,w.province)
  p.fan={state:'dunk',at:w.time,x:a.x,z:a.z,fx:a.fx,fz:a.fz,from,edge};return send(world,p,'view')
 }
}
