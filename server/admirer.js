import {admirer} from '../shared/admirer.js'
import {townAt,nearbyGround} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'

const send=(world,p,op)=>world.emit({type:'fan',id:p.id,op})
// One win, or one title, and there is somebody on the street who saw it.
export function tickAdmirer(world,p){
 const {w}=world,f=p.fan,q=p.travel
 if(f?.state==='dunk'&&w.time>f.at+admirer.wet){p.fan={state:'follow',wet:w.time+60};send(world,p,'wet');return}
 if(f||!q||p.flight||q.swim||p.hp<=0||p.justice?.level>0||!(p.beat?.length||p.honor))return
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
 if(!f||!q||p.hp<=0||f.state==='dunk')return
 if(a.op==='come'){p.fan={state:'follow'};return send(world,p,'come')}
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
  p.fan={state:'dunk',at:w.time,x:a.x,z:a.z,fx:a.fx,fz:a.fz};return send(world,p,'view')
 }
}
