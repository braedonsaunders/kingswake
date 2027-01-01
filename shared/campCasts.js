import {iceHeight} from './ice.js'
import {witness,boatman} from './millwright.js'
import {haul,netter} from './lastHaul.js'
import {dens} from './greatBeasts.js'
import {camps} from './marches.js'
import {campPoint} from './combat.js'
import {hollow} from './caves/ground.js'
import {gunAt,silent} from './harbourBattery.js'
import {ports} from './harbors.js'
import {offset} from './navy.js'
import {castaway} from './marine.js'
const {min,max,atan2,PI}=Math

export const bowmen=[
 {id:'orr',name:'Orr',seed:2,voice:'folk-1',side:-1,
  before:'Wet the iron. I’ll keep his head turned.',after:'My brother made that last plate. He’d be glad to see it off.'},
 {id:'ved',name:'Ved',seed:41,voice:'folk-2',side:1,
  before:'Set your spear. Give him a reason to run.',after:'Counted my arrows twice. Still one short.'}
].map(p=>({...p,as:'sailor',role:'hunter',people:'orc',friend:true,saved:true,yield:false,bow:true}))

export function campCasts(cast){
 cast({id:'millwright',x:witness.x,z:witness.z,r:140,people:[boatman],pose:prepared,prepare(w){
  const s=w.province?.encounters?.millwright,list=new Map()
  if(s?.here)list.set(boatman.id,{x:0,z:0,a:2.16,clip:s.open?'gaze':s.home?'chat':'hear',run:w.time})
  return list
 }})
 cast({id:'lasthaul',x:haul.x,z:haul.z,r:140,people:[netter],pose:prepared,prepare(w){
  const s=w.province?.encounters?.lasthaul,list=new Map()
  if(s?.here)list.set(netter.id,{x:0,y:iceHeight,z:0,a:0,clip:s.home?'gaze':s.pull?'heave':'warm',run:w.time})
  return list
 }})
 const ridge=dens.cinderback
 cast({id:'siege',x:ridge.x,z:ridge.z,r:134,people:bowmen,pose:prepared,prepare(w){
  const v=w.province,e=v?.tracks?.['den:cinderback/0'],list=new Map()
  // Past the ends of the burnt fence, then east along the ridge towards Pine.
  const age=w.time+98-v?.taken?.['siege.home']
  for(const p of bowmen){
   const s=p.side,h=e?.hunters?.[p.id]
   let x=s*8.7,z=s*5,a=atan2(-x,-z),clip='idle',run=w.time,draw
   if(h&&e.hp>0){
    a=atan2(e.x-ridge.x-x,e.z-ridge.z-z)
    if(e.target&&h.ready>w.time&&h.ready<w.time+1.45)
     draw={aimX:e.x,aimY:e.y+1.45,aimZ:e.z,wind:h.ready}
   }else if(age>=0&&age<98){
    run=max(0,age-8-s)*1.48
    if(run){
     clip='walk'
     z+=s*min(7,run)
     x+=max(0,run-7)
     a=run<7?s<0?PI:0:PI/2
    }
   }else continue
   list.set(p.id,{x,z,a,clip,run,draw,answer:h&&e.hp>0?p.before:p.after})
  }
  return list
 }})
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
