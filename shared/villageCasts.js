import {hauling,snag} from './corkLine.js'
import {movingSiteById} from './movingSites.js'
import {roleOf,folkOf} from './settle/kit.js'
import {villagePoses,villageChildSpec,villageChildAt} from './villager.js'

const {atan2}=Math
export function villageCasts(sites,cast){
 for(const site of sites){
  const folk=folkOf(site.settle)
  if(!folk.length)continue
  const people=folk.map((person,i)=>({
   id:person.id,person,name:person.name,people:person.people||person.race||site.settle.race,as:person.as||(person.age<16?person.sex==='f'?'lass':'lad':roleOf(person)),role:person.heap||person.craft,seed:site.seed+i*193,
   hat:person.hat,voice:person.voice,kid:person.kid||person.age<16,size:person.size??(person.age<16?.7+(person.age-7)*.03:undefined),saved:true,yield:false,walk:!site.settle.floating
  }))
  const kid=villageChildSpec(site)
  if(kid)people.push({...kid,people:site.settle.race,role:'child',yield:false})
  const r=site.crawler?movingSiteById(site.id).trackRadius:Math.max(site.r,110,...(site.settle.paths||[]).map(([x,z,u,v])=>Math.max(Math.hypot(x,z),Math.hypot(u,v))+3))
  cast({...site,site,r,people,village:true,prepare(w,atlas,players){
   const poses=villagePoses(site,w)
   if(site.id==='corkwater'&&hauling(site,players))
    poses.set('nev',{x:snag.x-1.53,z:snag.z-.58,y:.17-site.y,elevated:true,a:1.14,pose:'mend'})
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
