import {armedTool} from './arms.js'
import {rounds,way} from './rounds.js'
import {weatherAt} from './skies.js'
import {hourOf} from './attend.js'
const {hypot,atan2,min,max}=Math
const cache=new WeakMap()
// One destination per leg. Paths are rebuilt from endpoints, so a late
// arrival needs only the current leg, even when the dog has been following.
export function dogAt(d,leg,time){
 if(!leg)return rounds(d).ok.find(p=>p.act!=='knock')||{x:0,z:0,a:0}
 let r=cache.get(d)
 if(r?.at!==leg.at||r.u!==leg.u||r.v!==leg.v){
  const path=way(rounds(d).map,leg,{x:leg.u,z:leg.v})
  cache.set(d,r={at:leg.at,u:leg.u,v:leg.v,path})
 }
 const {path}=r,run=max(0,time-leg.at)*leg.speed
 if(!path||run>=path.length)return {x:leg.u,z:leg.v,a:leg.a,v:0,mode:leg.mode}
 let i=1
 while(i<path.run.length-1&&path.run[i]<run)i++
 const [x,z]=path.points[i-1],[u,v]=path.points[i],k=min(1,(run-path.run[i-1])/max(.001,path.run[i]-path.run[i-1]))
 return {x:x+(u-x)*k,z:z+(v-z)*k,a:atan2(x-u,z-v),v:leg.speed,mode:'go'}
}
export function walkDog(d,law,time,people,pet,alarm){
 const id=d.port.id,old=law.dogs?.[id]
 if(!pet&&!alarm&&old?.next>time&&(!people.length||old.scared>time||old.pet>time))return
 const pos=dogAt(d,old,time),spots=rounds(d).ok
 let owner=pet||people.find(p=>p.id===old?.by&&old.heel>time)
 let threat,visitor,nearest=6.5
 if(!pet){
  const consider=(point,r,scary)=>{
   if(!point)return
   const q=d.local(point.x,point.z),gap=hypot(q.x-pos.x,q.z-pos.z)
   if(gap>=r)return
   if(scary)threat=q
   else if(gap<nearest){visitor=q;nearest=gap}
  }
  consider(alarm,32,true)
  for(const person of people)if(!person.travel?.swim&&!person.flight)consider(person.travel,7,armedTool(person.tool))
  if(threat)owner=null
  if(!threat&&(owner||!visitor||old?.met>time||old?.mode==='lie')&&old?.next>time)return
 }
 const p=owner?.travel
 if(p&&old?.pet>time&&!pet)return
 let to,speed=1.25,mode='sit',rest=9
 if(p){
  const me=d.local(p.x,p.z),x=pos.x-me.x,z=pos.z-me.z,l=hypot(x,z)||.01
  if(l<26){
   const k=(pet?.9:1.45)/l
   if(!pet&&l<2.1)return
   to={x:me.x+x*k,z:me.z+z*k,a:atan2(x,z)}
   speed=pet?1.7:min(6,max(2,l));rest=pet?4.2:0
  }else owner=null
 }
 const n=Math.abs(Math.floor(time)+d.seed)
 if(threat){
  const farther=s=>hypot(s.x-threat.x,s.z-threat.z)
  for(const s of spots){
   const r=hypot(s.x-pos.x,s.z-pos.z)
   if(r>7&&r<16&&(!to||farther(s)>farther(to)))to=s
  }
  speed=4;mode='stand';rest=3
 }else if(!owner&&visitor&&!(old?.met>time)&&old?.mode!=='lie'){
  const x=pos.x-visitor.x,z=pos.z-visitor.z,k=1.35/max(.1,nearest)
  to={x:visitor.x+x*k,z:visitor.z+z*k,a:atan2(x,z)}
  speed=2.1;mode='meet';rest=9
 }
 if(!to){
  const wet=weatherAt(time,d.port.landX,d.port.landZ).rain>.3,h=hourOf(time)
  const near=spots.filter(s=>{const l=hypot(s.x-pos.x,s.z-pos.z);return l>6&&l<34})
  if(wet||h>1430||h< -60){to=spots.find(s=>s.act==='knock');mode='lie';rest=35}
  else mode=['sit','sniff','stand','lie'][n%4]
  to??=near[n%near.length]||spots[n%spots.length]||pos
 }
 const path=way(rounds(d).map,pos,to)
 if(!path){if(old)old.next=time+2;return}
 const leg={x:pos.x,z:pos.z,u:to.x,v:to.z,a:to.a||0,at:time,speed,mode,next:time+path.length/speed+rest}
 if(mode==='meet')leg.met=time+75
 else if(old?.met>time)leg.met=old.met
 if(threat)leg.scared=time+3
 if(owner)Object.assign(leg,{by:owner.id,heel:pet?time+150:old.heel,pet:pet?time+4.2:old.pet})
 ;(law.dogs??={})[id]=leg
}
