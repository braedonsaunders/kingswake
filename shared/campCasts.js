import {camps} from './marches.js'
import {campPoint} from './combat.js'
import {hollow} from './caves/ground.js'
import {gunAt,silent} from './harbourBattery.js'
import {ports} from './harbors.js'
import {offset} from './navy.js'
import {castaway} from './marine.js'
const {min,max,atan2,PI}=Math

export function campCasts(cast){
 for(const c of camps){
  const bound=c.prisoner||c.bellCaptive
  if(!bound&&c.id!=='den-mine')continue
  const people=(c.id==='den-mine'?[-1,1,0]:[]).map((side,i)=>({id:'shift'+i,as:'settler',role:'miner',seed:156+i,side,index:i+1}))
  if(bound)people.push({id:'captive',as:'settler',role:'prisoner',saved:true,walk:false,yield:false,seed:178})
  cast({id:'camp.'+c.id,x:c.x,z:c.z,yaw:c.facing,people,prepare(w,atlas){
   const state=w.province.encounters?.[c.id],list=new Map()
   if(bound&&(!state?.freed&&!(c.bellCaptive&&state?.cleared)||state?.freedAt>w.time-6)){
    const t=state?.freed?max(0,w.time-state.freedAt):0
    list.set('captive',{x:bound[0]+t*.6,z:bound[1]+.32+t*1.45,a:t?atan2(.6,1.45):PI,
     clip:t?'run':'crouch',run:t*Math.hypot(.6,1.45)})
   }
   if(state?.shift!=null)for(const p of people){
    if(!p.index)continue
    const age=w.time-state.shift-1.8*p.index
    if(age<0)continue
    const run=min(14,age*1.46),turn=max(0,run-10),x=p.side*(.38+.6*turn),z=-16+run-.18*turn
    const a=run===14?-p.side*1.6:turn?atan2(p.side*.6,.82):0
    const at={x,z,a,run,clip:run<14?'walk':'idle'}
    if(z< -11){
     const q=campPoint(c,x,z)
     at.y=hollow(q.x,atlas.height(c.x,c.z)+(11+z)*.45,q.z)?.lo
    }
    list.set(p.id,at)
   }
   return list
  },pose:prepared})
 }
 for(const port of ports)cast({id:'battery.'+port.id,x:port.x,z:port.z,r:230,people:[0,1].map(i=>({
  id:i,seed:169+i,role:'soldier',as:'sailor',walk:false,yield:false
 })),prepare(w,atlas){
  const b=w.fleet?.batteries?.[port.id],gun=gunAt(atlas,port),list=new Map()
  if(gun&&!silent(b,w.time))for(let i=0;i<2;i++){
   // Keep both crew on the plinth, clear of the gangplank and landing.
   const p=offset(gun,i?-.91:1.13,i?.51:-.95)
   list.set(i,{x:p.x-port.x,y:gun.y+.12,z:p.z-port.z,a:PI-gun.yaw+(i?-1.4:1.4),clip:b?.reload>w.time?'crouch':'gaze',run:w.time+i})
  }
  return list
 },pose:prepared})
}
function prepared(p,t,o){
 if(!p.at)return false
 Object.assign(o,p.at)
 return true
}
export function castaways(w,eye,reach){
 const people=[]
 for(const [key,d] of Object.entries(w.province?.damageAtSea||{})){
  if(d.sunk==null||w.time-d.sunk>85||d.rescued||d.drowned||Math.hypot(eye.x-d.x,eye.z-d.z)>reach+120)continue
  for(let i=0;i<d.crew;i++){
   const f=d.people?.[i],at=castaway(d,w.time,i)
   people.push({id:key+'.'+i,key:'rescue.'+key+'.'+i,role:'survivor',as:f?.as||'sailor',
    seed:f?f.seed%99991+1:i+3,walk:false,mobile:true,yield:false,
    at:{...at,a:PI-d.yaw-d.side*PI/2,run:w.time+i}})
  }
 }
 return people
}
