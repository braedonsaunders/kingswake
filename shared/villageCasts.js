import {movingSiteById} from './movingSites.js'
import {roleOf,folkOf} from './settle/kit.js'
import {villagePoses,villageChildSpec,villageChildAt} from './villager.js'
import {cecilTubPos,handcarRiderLocal,sawRiderLocal,diveRiderLocal} from './pair.js'
import {toWorld,toLocal,siteFloor,floatHeightAt} from './sites.js'
import {waltzPose} from './waltz.js'

const {PI,sin,atan2}=Math
// A solo activity borrows a resident. Move the contact with that resident,
// including the second person on a handcar or the other end of a saw.
function partners(site,w,players,poses,atlas){
 const state=w.province?.sites?.state,id=site.id,t=w.time
 for(const pl of players){
  const track=pl.doing?.track
  if(track?.site!==id||!track.solo)continue
  const d=site.marks.find(m=>m.id===track.mark)?.doing
  if(!d)continue
  let at
  if(d.do==='dance'){
   const a=waltzPose(site,d,track,t,1),q=toLocal(site,a.x,a.z)
   const base=poses.get(track.solo)
   const f=base&&!base.hidden?1-a.k:0
   if(f){q.x+=(base.x-q.x)*f;q.z+=(base.z-q.z)*f}
   at={...q,a:PI-a.yaw-site.yaw,y:a.y-site.y-floatHeightAt(site,q.x,q.z,t),pose:'dance'}
  }else switch(d.pair?.kind){
   case 'witness':at={x:-2.2,z:2.1,a:atan2(2.2,-1.3),pose:'clap'};break
   case 'duet':at={x:4.2,z:2,a:atan2(-4.2,-1.4),pose:'cheer'};break
   case 'signal':at={x:3.4,z:6.2,a:0,pose:'wave'};break
   case 'handcar':{
    const q=handcarRiderLocal(state?.[id+'.car'],t,1)
    at={...q,y:atlas.height(site.x,site.z)-site.y+q.y,a:PI,pose:'heave'};break
   }
   case 'saw':at={...sawRiderLocal(state?.[id+'.saw'],t,1),a:-PI/2,pose:'saw'};break
   case 'dive':at={...diveRiderLocal(state?.[id+'.dive'],t,1),a:PI,pose:'tend'};break
  }
  if(at)poses.set(track.solo,{...at,paired:true,elevated:at.y!=null})
 }
 if(id!=='bathtub-regatta')return
 const heat=state?.[id+'.heat'],waiting=players.some(p=>p.pair?.s===id&&p.pair.u>t)
 const boat=cecilTubPos(heat,t,site.marks.find(m=>m.doing?.do==='race')?.doing.to)
 if(boat.racing||waiting)poses.set('cecil',{x:boat.x,z:boat.z,y:-site.y-.14+.05*sin(t*2.4),elevated:true,a:boat.yaw+PI,pose:boat.racing?'row':'sit'})
 if(waiting||heat&&t>=heat.start&&t<heat.start+5){
  const p=toWorld(site,0,21.2),y=siteFloor(p.x,p.z,site.y+6)
  poses.set('winnie',{x:0,z:21.2,a:.65,pose:'cheer',y:y-site.y,elevated:Number.isFinite(y)})
 }
}
export function villageCasts(sites,cast){
 for(const site of sites){
  const folk=folkOf(site.settle)
  if(!folk.length)continue
  const people=folk.map((person,i)=>({
   id:person.id,person,name:person.name,as:person.as||roleOf(person),role:person.heap||person.craft,seed:site.seed+i*193,
   voice:person.voice,kid:person.kid,size:person.size,saved:true,yield:false,walk:!site.settle.floating
  }))
  const kid=villageChildSpec(site)
  if(kid)people.push({...kid,role:'child',yield:false})
  const r=site.crawler?(movingSiteById(site.id)?.trackRadius||1800):Math.max(site.r,110,...(site.settle.paths||[]).map(([x,z,u,v])=>Math.max(Math.hypot(x,z),Math.hypot(u,v))+3))
  cast({...site,site,r,people,village:true,prepare(w,atlas,players){
   const poses=villagePoses(site,w)
   if(kid)poses.set(kid.id,villageChildAt(site,w))
   // Somebody running from a shot has left their day, so their heading has to
   // be measured here. Everybody else comes already facing the way they go.
   if([...poses.values()].some(a=>a?.moving&&a.panic)){
    const next=villagePoses(site,{...w,time:w.time+.01})
    for(const [id,a] of poses){
     if(!a?.moving||!a.panic)continue
     const q=next.get(id)
     if(!q||q.hidden)continue
     const dx=q.x-a.x,dz=q.z-a.z,d=Math.hypot(dx,dz)
     if(d>.0001&&d<.12)a.a=atan2(dx,dz)
    }
   }
   partners(site,w,players,poses,atlas)
   return poses
  },pose(p,t,o){
   const q=p.at
   if(!q||q.hidden)return false
   o.x=q.x;o.z=q.z;o.a=q.a||0
   if(q.elevated||site.settle.floating)o.y=q.y??0
   o.clip=q.moving?p.kid||q.panic?'run':'walk':q.pose||'idle'
   o.prop=q.tool||null;o.run=q.moving?t*(q.speed||1.2):t
   return true
  }})
 }
}
